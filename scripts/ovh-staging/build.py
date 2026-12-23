"""Build the staging image from one tracked tree. No deployment or runtime credentials."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess as sp
import sys
import tempfile

HERE = Path(__file__).resolve().parent
REPO = "AniDachi/anidachi-LP"
SITE = "https://staging.anidachi.app"
WORKER = "anidachi-api-staging.vladislav-gul7.workers.dev"
DB = "apps/web/supabase/migrations"
BASE = ["package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml",
        "apps/web/package.json", "packages/protocol/package.json"]
SOURCE = [*BASE, "tsconfig.base.json", "packages/protocol", "apps/extension/src", "apps/api/src",
          *("apps/web/" + x for x in ("app", "components", "lib", "public", "types", "components.json",
                                       "middleware.ts", "next.config.ts", "postcss.config.mjs",
                                       "tsconfig.json", "eslint.config.mjs"))]


def check(condition, message):
    if not condition:
        raise ValueError(message)


def git(*args):
    return sp.check_output(["git", *args], text=True).strip()


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def migrations(directory):
    names, versions = [], set()
    for file in sorted(directory.iterdir()):
        match = re.fullmatch(r"([0-9]{8}(?:[0-9]{6})?)_[a-z0-9_]+\.sql", file.name)
        check(match and file.is_file() and not file.is_symlink() and match[1] not in versions,
              "Unexpected or duplicate migration")
        versions.add(match[1])
        names.append(f"{digest(file)}  {file.name}\n")
    check(names, "Empty database manifest")
    return hashlib.sha256("".join(names).encode()).hexdigest()


def unpack(sha, paths, folder):
    # Reject tracked credentials, links and submodules before extraction.
    files = git("ls-tree", "-r", "-z", sha, "--", *paths).rstrip("\0").split("\0")
    for entry in files:
        info, name = entry.split("\t", 1)
        p = Path(name)
        check(info.startswith(("100644 blob ", "100755 blob ")) and not p.is_absolute()
              and ".." not in p.parts and not any(x.startswith((".env", ".dev.vars")) for x in p.parts)
              and p.suffix.lower() not in (".pem", ".key", ".pfx"), "Unexpected build input")
    folder.mkdir()
    with sp.Popen(["git", "archive", sha, "--", *paths], stdout=sp.PIPE) as source:
        sp.run(["tar", "-xf", "-", "-C", folder], stdin=source.stdout, check=True)
        check(source.wait() == 0, "Could not export tracked source")


def prepare(root, sha):
    # The connected adapter is deliberately absent from local dev and Vercel builds.
    unpack(sha, [DB], root / "sql")
    unpack(sha, SOURCE, root / "site")
    patch = HERE / "staging.patch"
    changes = re.findall(r"^diff --git a/(\S+) b/\S+\n(?:new file mode 100644\n)?index ([0-9a-f]{40})\.\.",
                         patch.read_text(), re.M)
    check(changes and len(changes) == patch.read_text().count("diff --git "), "Unexpected patch format")
    for src, before in changes:
        dest = root / "site" / src
        check(src.startswith("apps/web/") and ".." not in Path(src).parts, "Unexpected adapter path")
        current = git("hash-object", str(dest)) if dest.is_file() else "0" * 40
        check(current == before, f"Review upstream changes to {src} before adapting this release")
    sp.run(["git", "apply", "--whitespace=error-all", str(patch)], cwd=root / "site", check=True)
    return migrations(root / "sql" / DB)


def workflow(env, sha):
    check(env.get("GITHUB_REPOSITORY") == REPO and env.get("GITHUB_REPOSITORY_ID") == "1021053009"
          and env.get("GITHUB_REF") == "refs/heads/staging" and env.get("GITHUB_SHA") == sha
          and env.get("GITHUB_EVENT_NAME") == "push" and env.get("GITHUB_REF_PROTECTED") == "true",
          "Only a protected staging push can create a delivery")
    run = env["GITHUB_RUN_ID"] + "-" + env["GITHUB_RUN_ATTEMPT"]
    check(re.fullmatch(r"[1-9]\d{0,18}-[1-9]\d{0,5}", run), "Invalid build identity")
    return run


def build(root, sha, run):
    schema = prepare(root, sha)
    directory = root / "site"
    unpack(sha, BASE, root / "deps")
    spec = (HERE / "Dockerfile").read_text()
    deps, app = spec.split("COPY . .\n")
    deps_tag = "anidachi-staging-deps:" + sha[:12]
    docker = ["docker", "build", "--platform", "linux/amd64", "--pull=false"]
    sp.run([*docker, "--build-arg", "SITE_URL=" + SITE, "-t", deps_tag, "-f", "-", str(root / "deps")], input=deps.encode(), check=True)
    sp.run([sys.executable, "-IB", HERE / "fonts.py", directory / "fonts"], check=True)
    media = f"FROM {deps_tag} AS build\nARG OVH_SITE_COMMIT\nENV NEXT_FONT_GOOGLE_MOCKED_RESPONSES=/app/fonts/responses.json\n"
    image = "anidachi-staging-web:run-" + run
    sp.run([*docker, "--network=none", "--label", "org.opencontainers.image.revision=" + sha,
            "--label", "app.anidachi.target=ovh-staging-connected", "--label", "app.anidachi.crm=socket-v2",
            "--label", "app.anidachi.origin=" + SITE, "--label", "app.anidachi.run=" + run,
            "--build-arg", "OVH_SITE_COMMIT=" + sha, "-t", image, "-f", "-", str(directory)],
           input=(media + "COPY . .\n" + app).encode(), check=True)
    return image, schema


def main():
    sha = git("rev-parse", "HEAD")
    check(re.fullmatch("[a-f0-9]{40}", sha), "Expected complete Git SHA")
    if sys.argv[1:] == ["--check"]:
        with tempfile.TemporaryDirectory() as work:
            print("Prepared connected staging sources. Migration manifest", prepare(Path(work), sha))
        return
    check(not sys.argv[1:], "Use --check for local verification")
    run = workflow(os.environ, sha)
    check(not git("status", "--porcelain", "--untracked-files=no"), "Build tree changed")
    with tempfile.TemporaryDirectory() as work:
        image, schema = build(Path(work), sha, run)
    out = Path("delivery")
    out.mkdir()
    archive = out / "web.tar.gz"
    with archive.open("xb") as stream:
        sp.run(["bash", "-euo", "pipefail", "-c", 'docker image save "$1" | gzip -1n', "pack", image],
               stdout=stream, check=True)
    identity = sp.check_output(["docker", "image", "inspect", "--format", "{{.Id}}", image], text=True).strip()
    check(re.fullmatch(r"sha256:[a-f0-9]{64}", identity), "Invalid Web image")
    data = dict(version=1, target="ovh-staging", commit=sha, run=run, schema=schema,
                origin=SITE, worker=WORKER, image_id=identity, parent=git("rev-parse", "HEAD^1"),
                adapter=digest(HERE / "staging.patch"), crm="socket-v2", image=image, archive=digest(archive))
    manifest = out / "release.json"
    manifest.write_text(json.dumps(data, sort_keys=True, separators=(",", ":")) + "\n")
    print("Built", image, sha, "database", schema, "receipt", digest(manifest))
    with open(os.environ["GITHUB_OUTPUT"], "a") as stream:
        print("receipt=" + digest(manifest), file=stream)


if __name__ == "__main__":
    main()
