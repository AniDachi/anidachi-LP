"""Release the independently accepted topic from a protected main merge."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess as sp
import sys
import tempfile

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "ovh-staging"))
import build as common

check, git, digest = common.check, common.git, common.digest
SITE = "https://www.anidachi.app"
WORKER = "anidachi-api-production.vladislav-gul7.workers.dev"
WORKFLOW = ".github/workflows/production-web.yml"
STAGED = ".github/workflows/stage-release.yml"
PREFIX = "https://github.com/" + common.REPO + "/actions/runs/"
SHA = "[a-f0-9]{40}"
HASH = "[a-f0-9]{64}"


def api(path):
    return json.loads(sp.check_output(["gh", "api", "repos/" + common.REPO + "/" + path], timeout=30))


def authorized(env, sha, parents, tree, topic_tree, lookup):
    check(env.get("GITHUB_REPOSITORY") == common.REPO and env.get("GITHUB_REPOSITORY_ID") == "1021053009"
          and env.get("GITHUB_REF") == "refs/heads/main" and env.get("GITHUB_SHA") == sha
          and env.get("GITHUB_EVENT_NAME") == "push" and env.get("GITHUB_REF_PROTECTED") == "true"
          and re.fullmatch(SHA, sha) and len(parents) == 2 and all(re.fullmatch(SHA, p) for p in parents)
          and env.get("BEFORE") == parents[0] and tree == topic_tree and re.fullmatch(SHA, tree),
          "Expected a protected merge with the exact accepted tree")
    run = env["GITHUB_RUN_ID"] + "-" + env["GITHUB_RUN_ATTEMPT"]
    check(re.fullmatch(r"[1-9][0-9]{0,18}-[1-9][0-9]{0,5}", run), "Invalid run")
    topic = parents[1]
    check(lookup("git/ref/heads/main")["object"]["sha"] == sha, "Newer main")
    deployments = lookup(f"deployments?sha={topic}&environment=staging-acceptance&per_page=100")
    latest = next((d for d in deployments if d["sha"] == topic and d["environment"] == "staging-acceptance"
                   and d["creator"]["login"] == "github-actions[bot]" and d["task"] == "deploy"), None)
    check(latest and type(latest["id"]) is int, "Missing staging acceptance")
    proof = latest["payload"]
    url = proof["run"]
    check(re.fullmatch(re.escape(PREFIX) + "[1-9][0-9]+", url) and re.fullmatch(HASH, proof["ovh_receipt"])
          and re.fullmatch(SHA, proof["staging_merge"]) and re.fullmatch(SHA, proof["accepted_staging"]),
          "Incomplete staging proof")
    status = lookup(f'deployments/{latest["id"]}/statuses?per_page=1')
    check(status and status[0]["state"] == "success" and status[0]["log_url"] == url
          and status[0]["creator"]["login"] == "github-actions[bot]", "Staging was not accepted")
    accepted = lookup("actions/runs/" + url.split("/")[-1])
    check(accepted["path"] == STAGED and accepted["event"] == "push" and accepted["head_branch"] == "staging"
          and accepted["head_sha"] == proof["staging_merge"] and accepted["conclusion"] == "success"
          and accepted["status"] == "completed" and accepted["repository"]["full_name"] == common.REPO
          and accepted["head_repository"]["full_name"] == common.REPO, "Different staging run")
    check(lookup("git/commits/" + proof["staging_merge"])["parents"][1]["sha"] == topic,
          "Accepted a different topic")
    return dict(commit=sha, parent=parents[0], topic=topic, staging=proof["accepted_staging"],
                accepted=proof["ovh_receipt"], run=run)


def prepare(root, sha):
    site = root / "site"
    common.unpack(sha, [common.DB], root / "sql")
    common.unpack(sha, common.SOURCE, site)
    patch = HERE / "production.patch"
    # Zero-context patches are safe here only after verifying every complete preimage.
    parts = patch.read_text().split("diff --git ")
    check(parts[0] == "" and len(parts) > 1, "Missing production adapter")
    seen = set()
    for part in parts[1:]:
        m = re.match(r"a/(apps/web/[a-zA-Z0-9./_-]+) b/\1\n(?:new file mode 100644\n)?"
                     r"index ([a-f0-9]{40})\.\.([a-f0-9]{40})(?: 100644)?\n", part)
        check(m and ".." not in Path(m[1]).parts and m[1] not in seen, "Unexpected adapter path")
        seen.add(m[1])
        target = site / m[1]
        actual = git("hash-object", str(target)) if target.is_file() else "0" * 40
        check(actual == m[2], "Review changes to " + m[1] + " for the production adapter")
    sp.run(["git", "apply", "--unidiff-zero", "--whitespace=error-all", str(patch)], cwd=site, check=True)
    shutil.copyfile(HERE / "service_token.cjs", site / "service_token.cjs")
    return common.migrations(root / "sql" / common.DB)


def binding():
    names = ["Dockerfile", "production.patch", "service_token.cjs", "package.py"]
    inputs = [HERE / n for n in names] + [HERE.parent/"ovh-staging"/n for n in ("build.py", "fonts.py")]
    inputs.append(HERE.parents[1] / WORKFLOW)
    return hashlib.sha256("".join(digest(p) for p in inputs).encode()).hexdigest()


def package(root, identity, schema):
    key = os.environ.pop("OVH_PUBLIC_AMPLITUDE", "")
    check(re.fullmatch("[a-fA-F0-9]{32}", key), "Missing public analytics setting")
    public = hashlib.sha256(key.encode()).hexdigest()
    sha, run = identity["commit"], identity["run"]
    site = root / "site"
    common.unpack(sha, common.BASE, root / "deps")
    deps, recipe = (HERE / "Dockerfile").read_text().split("COPY . .\n")
    tag = "anidachi-production-deps:" + sha[:12]
    docker = ["docker", "build", "--pull=false", "--platform", "linux/amd64"]
    sp.run([*docker, "-t", tag, "-f", "-", str(root / "deps")], input=deps.encode(), check=True)
    sp.run([sys.executable, "-IB", common.HERE / "fonts.py", site / "fonts"], check=True)
    image = "anidachi-production-web:run-" + run
    labels = dict(target="ovh-production", origin=SITE, crm="socket-v2", main=sha, run=run,
                  schema=schema, adapter=binding(), public=public)
    args = [a for k, v in labels.items() for a in ("--label", "app.anidachi." + k + "=" + v)]
    (site / ".public-amplitude").write_text(key)
    sp.run([*docker, "--network=none", *args, "-t", image, "-f", "-", str(site)],
           input=(f"FROM {tag} AS build\nCOPY . .\n" + recipe).encode(), check=True)
    folder = Path("delivery")
    folder.mkdir()
    archive = folder / "web.tar.gz"
    with archive.open("xb") as f:
        sp.run(["bash", "-euo", "pipefail", "-c", 'docker image save "$1" | gzip -1n', "save", image],
               stdout=f, check=True)
    cid = sp.check_output(["docker", "image", "inspect", "--format", "{{.Id}}", image], text=True).strip()
    check(re.fullmatch("sha256:" + HASH, cid), "Invalid image ID")
    manifest = dict(identity, version=1, target=labels["target"], origin=SITE, worker=WORKER,
                    image=image, image_id=cid, schema=schema, public=public, adapter=labels["adapter"],
                    archive=digest(archive), crm=labels["crm"])
    path = folder / "release.json"
    path.write_text(json.dumps(manifest, sort_keys=True, separators=(",", ":")) + "\n")
    with open(os.environ["GITHUB_OUTPUT"], "a") as output:
        print("receipt=" + digest(path), file=output)
    print("Production Web", sha, "schema", schema, "receipt", digest(path))


def main():
    sha = git("rev-parse", "HEAD")
    if sys.argv[1:] == ["--check"]:
        with tempfile.TemporaryDirectory() as d:
            print("Production schema", prepare(Path(d), sha), "adapter", binding())
        return
    check(not sys.argv[1:] and not git("status", "--porcelain", "--untracked-files=no"), "Unexpected input")
    parents = git("show", "-s", "--format=%P", sha).split()
    approved = authorized(os.environ, sha, parents, git("rev-parse", "HEAD^{tree}"),
                          git("rev-parse", "HEAD^2^{tree}"), api)
    os.environ.pop("GH_TOKEN", None)
    with tempfile.TemporaryDirectory() as d:
        root = Path(d)
        package(root, approved, prepare(root, sha))


if __name__ == "__main__":
    main()
