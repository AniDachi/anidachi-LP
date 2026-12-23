"""Promote one verified topic. Only the publish job receives write permissions."""
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path
from urllib.parse import quote

REPO = "AniDachi/anidachi-LP"
STAGE = "https://staging.anidachi.app"
RUN = f"https://github.com/{REPO}/actions/runs/{os.getenv('GITHUB_RUN_ID', '')}"


def run(*args, **kwargs):
    return subprocess.check_output(args, text=True, **kwargs).strip()


def api(path, *args):
    return json.loads(run("gh", "api", f"repos/{REPO}/{path}", *args) or "null")


def paths_between(left, right):
    raw = subprocess.check_output(["git", "diff", "--no-renames", "--name-only", "-z", left, right])
    return {os.fsdecode(name) for name in raw.split(b"\0") if name}


def ancestor(old, new):
    result = subprocess.run(["git", "merge-base", "--is-ancestor", old, new])
    if result.returncode > 1:
        raise RuntimeError("Could not verify Git ancestry")
    return result.returncode == 0


def require_topic_content(main, staged, topic):
    # Reapplying the independent topic from its production base must add
    # nothing to what actually ran on staging, even after a revert or another PR.
    checked = subprocess.run(["git", "merge-tree", "--write-tree", "--merge-base=" + main, staged, topic],
                             capture_output=True, text=True)
    if checked.returncode or checked.stdout.strip() != run("git", "rev-parse", staged + "^{tree}"):
        raise ValueError("Staging does not contain the complete topic changes; reconcile and stage again")


def profile(paths):
    shared = any(p.startswith("packages/") or p in {"pnpm-lock.yaml", "package.json", "pnpm-workspace.yaml"} for p in paths)
    worker = shared or any(p.startswith(("apps/api/", "scripts/worker-deploy-gate", ".github/workflows/deploy-api")) for p in paths)
    extension = shared or any(p.startswith(("apps/extension/", "scripts/validate-extension", "scripts/build-extension", ".github/workflows/build-extension")) for p in paths)
    return {"worker": worker, "extension": extension,
            "media": worker or any(p.startswith(("tests/e2e/", "apps/extension/src/p2p", "apps/extension/src/room-client", "scripts/room-signaling-harness", ".github/workflows/e2e-")) for p in paths),
            "db": any(p.startswith(("apps/web/supabase/", ".github/workflows/db-")) or
                      p in {"scripts/deploy_db_migrations.py", ".github/supabase-db-ca.crt"} for p in paths)}


def feature_at(staged):
    if os.environ.get("GITHUB_REPOSITORY") != REPO or os.environ.get("GITHUB_REF") != "refs/heads/staging":
        raise ValueError("Only the protected staging branch can accept a topic")
    parents = run("git", "show", "-s", "--format=%P", staged).split()
    prs = api(f"commits/{staged}/pulls?per_page=100")
    matched = [p for p in prs if p["merged_at"] and p["merge_commit_sha"] == staged
               and p["base"]["ref"] == "staging" and p["base"]["repo"]["full_name"] == REPO]
    if len(matched) != 1 or len(parents) != 2:
        raise ValueError("Expected one merged staging PR with its original second parent")
    pr = matched[0]
    branch, topic = pr["head"]["ref"], parents[1]
    if not pr["head"]["repo"] or pr["head"]["repo"]["full_name"] != REPO or pr["head"]["sha"] != topic:
        raise ValueError("Staged PR head does not match this repository and merge")
    if branch == "main":
        return None
    if branch == "staging" or branch.startswith("backup/"):
        raise ValueError("Shared branches cannot be released as a feature")
    main = api("git/ref/heads/main")["object"]["sha"]
    if not ancestor(main, topic):
        raise ValueError("Update the feature with current main, then stage that revision")
    staging_history = run("git", "rev-list", "--first-parent", parents[0], "^" + main).split()
    feature_history = set(run("git", "rev-list", topic, "^" + main).split())
    if not feature_history or feature_history.intersection(staging_history):
        raise ValueError("The feature must be independent of unreleased staging merges")
    paths = paths_between(main, topic)
    if not paths:
        raise ValueError("The feature has no independent changes")
    require_topic_content(main, staged, topic)
    return pr["number"], branch, topic, paths


def branch_tip(branch):
    return api("branches/" + quote(branch, safe=""))["commit"]["sha"]


def output(**values):
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as stream:
        for key, value in values.items():
            print(f"{key}={str(value).lower() if isinstance(value, bool) else value}", file=stream)


def select():
    item = feature_at(os.environ["GITHUB_SHA"])
    if item is None:
        output(release=False)
        return
    number, _, sha, paths = item
    output(release=True, topic=sha, number=number, **profile(paths))


def stage_header():
    # The reverse proxy sets the release ID only for an admitted database and image.
    # During an orderly restart we may see a 502 before the new gate is ready.
    try:
        raw = run("curl", "-q", "--silent", "--show-error", "--fail", "--max-time", "15",
                  "--dump-header", "-", "--output", "/dev/null", f"{STAGE}/robots.txt?release={time.time_ns()}",
                  env={"PATH": os.environ["PATH"]})
    except subprocess.CalledProcessError:
        return None
    headers = raw.replace("\r\n", "\n").split("\n\n")[-1]
    if not re.match(r"^HTTP/\S+ 200(?:\s|$)", headers):
        return None
    def values(field):
        return [line.partition(":")[2].strip() for line in headers.splitlines()
                if line.partition(":")[0].lower() == field]
    sha = values("x-anidachi-staging-commit")
    receipt = values("x-anidachi-staging-release")
    if (len(sha) != 1 or len(receipt) != 1 or not re.fullmatch("[a-f0-9]{40}", sha[0])
            or not re.fullmatch("[a-f0-9]{64}", receipt[0])
            or "noindex" not in ",".join(values("x-robots-tag")).lower()
            or "no-store" not in ",".join(values("cache-control")).lower()):
        return None
    return sha[0], receipt[0]


def web_release(sha):
    """Require this push, its latest attempt and its unexpired immutable artifact."""
    runs = api(f"actions/runs?head_sha={sha}&event=push&per_page=100")["workflow_runs"]
    builds = [r for r in runs if r["path"] == ".github/workflows/staging-web.yml"
              and r["head_sha"] == sha and r["event"] == "push" and r["head_branch"] == "staging"
              and r["repository"]["full_name"] == REPO and r["head_repository"]["full_name"] == REPO]
    if not builds:
        return None
    job = max(builds, key=lambda r: (r["run_number"], r["run_attempt"]))
    if job["status"] != "completed":
        return None
    if job["conclusion"] != "success":
        if job["conclusion"] == "cancelled" and branch_tip("staging") != sha:
            return None
        raise ValueError("The staging Web package did not succeed")
    files = api(f"actions/runs/{job['id']}/artifacts?per_page=100")["artifacts"]
    prefix = f"ovh-staging-{job['id']}-{job['run_attempt']}-"
    current = [a for a in files if a["name"].startswith(prefix)]
    if len(current) != 1 or current[0]["expired"] or not re.fullmatch(
            r"sha256:[a-f0-9]{64}", current[0].get("digest") or ""):
        raise ValueError("Expected one current staging Web artifact with a digest")
    release = current[0]["name"][len(prefix):]
    if not re.fullmatch("[a-f0-9]{64}", release):
        raise ValueError("Malformed staging Web release ID")
    return sha, release


def successful_run(workflow, sha, dispatch, requested):
    runs = api(f"actions/workflows/{workflow}/runs?head_sha={sha}&per_page=100")["workflow_runs"]
    allowed = [r for r in runs if r["head_branch"] == "staging" and r["event"] in {"push", "workflow_dispatch"}]
    if allowed:
        latest = max(allowed, key=lambda r: (r["run_number"], r["run_attempt"]))
        if latest["status"] != "completed":
            return False
        if latest["conclusion"] != "success":
            if latest["conclusion"] == "cancelled" and branch_tip("staging") != sha:
                return False
            raise ValueError(f"{workflow} {latest['html_url']}: {latest['conclusion']}")
        if workflow == "build-extension.yml":
            artifacts = api(f"actions/runs/{latest['id']}/artifacts")["artifacts"]
            if not any(a["name"] == "anidachi-extension-staging" and not a["expired"] for a in artifacts):
                raise ValueError("The checked staging extension ZIP is missing")
        return True
    key = workflow, sha
    if dispatch and key not in requested and branch_tip("staging") == sha:
        api(f"actions/workflows/{workflow}/dispatches", "--method", "POST", "-f", "ref=staging")
        requested.add(key)
    return False


# A stalled smoke run is retried on the next pass instead of holding the job (35-minute cap).
SMOKE_TIMEOUT_SECONDS = 300


def smoke(*args, env):
    """Run one staging smoke script. False means it timed out and the caller should try again."""
    try:
        run(*args, env=env, timeout=SMOKE_TIMEOUT_SECONDS)
    except subprocess.TimeoutExpired:
        print(f"{args[-1]} did not finish within {SMOKE_TIMEOUT_SECONDS} s; retrying.", flush=True)
        return False
    return True


def verify_live():
    staged = os.environ["GITHUB_SHA"]
    _, branch, topic, paths = feature_at(staged)
    required = profile(paths)
    main = branch_tip("main")
    if not os.environ.get("STAGING_ACCESS_CODE"):
        raise ValueError("The staging smoke needs its environment credential")
    requested = set()
    for _ in range(100):
        if branch_tip(branch) != topic:
            raise ValueError("A newer topic revision needs staging acceptance")
        current = branch_tip("staging")
        run("git", "fetch", "--quiet", "origin", current)
        if not ancestor(staged, current):
            raise ValueError("The original staging merge is no longer on the shared branch")
        require_topic_content(main, current, topic)
        workflows = [("ci.yml", False)]
        # All releases require the running OVH database to match the migration manifest.
        if required["worker"]:
            workflows.append(("deploy-api.yml", True))
        if required["extension"]:
            workflows.append(("build-extension.yml", True))
        checks = [successful_run(w, current, dispatch, requested) for w, dispatch in workflows]
        expected = web_release(current) if all(checks) else None
        if expected and stage_header() == expected:
            # Only trusted staged code runs here, and subprocesses do not receive a GitHub write token.
            smoke_env = {"PATH": os.environ["PATH"], "STAGING_WEB_HTTP_BASE": STAGE,
                         "STAGING_ACCESS_CODE": os.environ["STAGING_ACCESS_CODE"]}
            if not smoke("node", "scripts/smoke-staging-web.mjs", env=smoke_env):
                continue
            if required["worker"] and not smoke("node", "scripts/smoke-worker.mjs", env={"PATH": os.environ["PATH"]}):
                continue
            if (stage_header() == expected and branch_tip("staging") == current
                    and branch_tip(branch) == topic and branch_tip("main") == main):
                print(f"Topic {topic}, merged at {staged}, tested on staging {current}, OVH receipt {expected[1]}.")
                output(accepted=current, receipt=expected[1])
                return
        time.sleep(15)
    raise TimeoutError("No successful live staging acceptance for this revision")


def publish():
    staged = os.environ["GITHUB_SHA"]
    number, branch, topic, _ = feature_at(staged)
    accepted = os.environ["ACCEPTED_SHA"]
    release = os.environ["ACCEPTED_RECEIPT"]
    if (not re.fullmatch("[a-f0-9]{40}", accepted) or not re.fullmatch("[a-f0-9]{64}", release)
            or branch_tip(branch) != topic or branch_tip("staging") != accepted
            or stage_header() != (accepted, release)):
        raise ValueError("The tested revision is no longer the topic head")
    body = ("The required **tested-on-staging** and **isolated-release-ci** checks below link to "
            "the live staging and standalone CI evidence for the current commit. "
            "The author decides when to merge. New revisions require fresh staging acceptance.")
    open_prs = api("pulls?state=open&base=main&head=" + quote(REPO.split("/")[0] + ":" + branch, safe=""))
    if not open_prs:
        pr = api("pulls", "--method", "POST", "-f", "base=main", "-f", "head=" + branch,
                 "-f", f"title=Release {branch}", "-f", "body=" + body)
    else:
        pr = open_prs[0]
        # Migrate only our original generated description. Human-authored text
        # stays untouched, and the new description is accurate on every revision.
        if (pr["user"]["login"] == "github-actions[bot]" and
                re.fullmatch(r"Staging PR #\d+ tested this branch at `[a-f0-9]{40}`. The accepted shared staging build was `[a-f0-9]{40}`.\n\n"
                             r"\[Checks and live smoke\]\(https://github\.com/AniDachi/anidachi-LP/actions/runs/\d+\)\. The author decides when to merge\.",
                             pr.get("body") or "")):
            pr = api(f"pulls/{pr['number']}", "--method", "PATCH", "-f", "body=" + body)
    if pr["head"]["sha"] != topic or pr["base"]["ref"] != "main":
        raise ValueError("Release PR moved during acceptance")
    # Record the tested topic on GitHub's deployment timeline. Other topics can
    # keep their own successful deployment in this same staging environment.
    receipt = {"ref": topic, "task": "deploy", "environment": "staging-acceptance",
               "description": f"Accepted staging PR #{number} at {accepted[:12]}",
               "auto_merge": False, "required_contexts": [], "production_environment": False,
               "payload": {"staging_merge": staged, "accepted_staging": accepted, "ovh_receipt": release, "run": RUN}}
    prior = api(f"deployments?sha={topic}&environment=staging-acceptance&per_page=100")
    deployment = next((d for d in prior if d.get("task") == "deploy" and d.get("payload") == receipt["payload"]), None)
    if not deployment:
        deployment = json.loads(run("gh", "api", f"repos/{REPO}/deployments", "--method", "POST",
                                    "--input", "-", input=json.dumps(receipt)))
    if deployment["sha"] != topic:
        raise ValueError("Deployment does not identify the tested topic")
    api(f"deployments/{deployment['id']}/statuses", "--method", "POST", "-f", "state=success",
        "-f", "environment_url=" + STAGE, "-f", "log_url=" + RUN, "-F", "auto_inactive=false")
    for context in ("isolated-release-ci", "tested-on-staging"):
        api("statuses/" + topic, "--method", "POST", "-f", "state=success", "-f", "context=" + context,
            "-f", "description=" + f"PR #{number}, staging {accepted[:12]}, topic {topic[:12]}", "-f", "target_url=" + RUN)
    print(pr["html_url"], RUN)


if __name__ == "__main__":
    {"select": select, "live": verify_live, "publish": publish}[sys.argv[1]]()
