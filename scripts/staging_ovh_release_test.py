"""Regression checks for the staging-only image and live acceptance."""
import hashlib
import importlib.util
from pathlib import Path
import tempfile
from unittest import TestCase, mock


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).parent / path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


gate = module("gate", "staging-release.py")
build = module("packaging_ovh", "ovh-staging/build.py")
SHA, RECEIPT = "a" * 40, "b" * 64
HEADERS = (f"HTTP/2 200\r\nX-AniDachi-Staging-Commit: {SHA}\r\n"
           f"X-AniDachi-Staging-Release: {RECEIPT}\r\n"
           "X-Robots-Tag: noindex, nofollow\r\nCache-Control: private, no-store")


class Packaging(TestCase):
    def test_staging_adapter_applies_to_the_checked_out_commit(self):
        # Catch drift in patched sources before merging, without a Docker build or secrets.
        with tempfile.TemporaryDirectory() as directory:
            build.prepare(Path(directory), build.git("rev-parse", "HEAD"))

    def test_only_a_protected_push_of_this_repository_is_a_release(self):
        env = dict(GITHUB_REPOSITORY=gate.REPO, GITHUB_REPOSITORY_ID="1021053009",
                   GITHUB_REF="refs/heads/staging", GITHUB_SHA=SHA, GITHUB_EVENT_NAME="push",
                   GITHUB_REF_PROTECTED="true", GITHUB_RUN_ID="303", GITHUB_RUN_ATTEMPT="2")
        self.assertEqual(build.workflow(env, SHA), "303-2")
        for key, value in dict(GITHUB_REPOSITORY="other/repo", GITHUB_REPOSITORY_ID="1",
                               GITHUB_REF="refs/heads/main", GITHUB_SHA="b" * 40,
                               GITHUB_EVENT_NAME="pull_request", GITHUB_REF_PROTECTED="false",
                               GITHUB_RUN_ID="../", GITHUB_RUN_ATTEMPT="0").items():
            with self.subTest(key=key), self.assertRaises(ValueError):
                build.workflow({**env, key: value}, SHA)

    def test_legacy_and_timestamped_migrations_cover_content_and_name(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            new = folder / "20260201130405_next.sql"
            old = folder / "20260201_old.sql"
            for path in (new, old):
                path.write_bytes(b"SELECT 1;\n")
            sql = hashlib.sha256(new.read_bytes()).hexdigest()
            expected = hashlib.sha256(f"{sql}  {new.name}\n{sql}  {old.name}\n".encode()).hexdigest()
            self.assertEqual(build.migrations(folder), expected)
            old.write_bytes(b"SELECT 2;\n")
            self.assertNotEqual(build.migrations(folder), expected)
            for bad in ("20260201_duplicate.sql", "123_oops.sql", "unexpected"):
                extra = folder / bad
                extra.touch()
                with self.subTest(name=bad), self.assertRaises(ValueError):
                    build.migrations(folder)
                extra.unlink()


class LiveRelease(TestCase):
    def test_one_exact_protected_receipt_required(self):
        with mock.patch.object(gate, "run", return_value=HEADERS) as curl:
            self.assertEqual(gate.stage_header(), (SHA, RECEIPT))
            self.assertNotIn("GH_TOKEN", curl.call_args.kwargs["env"])
        for headers in (HEADERS.replace("200", "302"), HEADERS.replace("noindex", "index"),
                        HEADERS.replace("no-store", "public"), HEADERS.replace(RECEIPT, "?"),
                        HEADERS + f"\r\nX-Anidachi-staging-release: {RECEIPT}",
                        HEADERS.replace(SHA, "abcd"), HEADERS + "\r\n\r\nHTTP/2 200"):
            with self.subTest(value=headers), mock.patch.object(gate, "run", return_value=headers):
                self.assertIsNone(gate.stage_header())
        with mock.patch.object(gate, "run", side_effect=gate.subprocess.CalledProcessError(22, "curl")):
            self.assertIsNone(gate.stage_header())

    def test_current_successful_attempt_only(self):
        repo = dict(full_name=gate.REPO)
        run = dict(path=".github/workflows/staging-web.yml", head_sha=SHA, head_branch="staging",
                   event="push", repository=repo, head_repository=repo, id=32, run_number=3,
                   run_attempt=2, status="completed", conclusion="success")
        artifact = dict(name="ovh-staging-32-2-" + RECEIPT, expired=False, digest="sha256:" + "1" * 64)
        old = {**artifact, "name": "ovh-staging-32-1-" + RECEIPT}
        runs = {"workflow_runs": [run]}
        with mock.patch.object(gate, "api", side_effect=[runs, {"artifacts": [old, artifact]}]):
            self.assertEqual(gate.web_release(SHA), (SHA, RECEIPT))
        for files in ([old], [artifact, artifact], [{**artifact, "expired": True}],
                      [{**artifact, "digest": None}], [{**artifact, "name": artifact["name"] + "0"}]):
            with self.subTest(files=files), mock.patch.object(gate, "api", side_effect=[
                    runs, {"artifacts": files}]), self.assertRaises(ValueError):
                gate.web_release(SHA)
        for change in (dict(head_branch="main"), dict(event="pull_request"), dict(head_sha="c" * 40),
                       dict(head_repository=dict(full_name="other/repo")), dict(status="in_progress")):
            with self.subTest(change=change), mock.patch.object(gate, "api", return_value={
                    "workflow_runs": [{**run, **change}]}):
                self.assertIsNone(gate.web_release(SHA))
        with mock.patch.object(gate, "api", return_value={"workflow_runs": [{**run, "conclusion": "failure"}]}):
            with self.assertRaises(ValueError):
                gate.web_release(SHA)

    def test_an_interrupted_deploy_or_rollback_cannot_publish_a_receipt(self):
        expected = (SHA, RECEIPT)
        topic = "c" * 40
        for changed in ((SHA, "e" * 64), ("d" * 40, RECEIPT), None, expected):
            with self.subTest(after=changed), mock.patch.dict(gate.os.environ, {
                    "GITHUB_SHA": SHA, "STAGING_ACCESS_CODE": "fixture", "GH_TOKEN": "for-api"}), \
                    mock.patch.multiple(gate, feature_at=mock.Mock(return_value=(1, "topic", topic, set())),
                                        branch_tip=mock.Mock(side_effect=lambda b: topic if b == "topic" else SHA),
                                        ancestor=mock.Mock(return_value=True), require_topic_content=mock.Mock(),
                                        run=mock.Mock(), successful_run=mock.Mock(return_value=True),
                                        web_release=mock.Mock(return_value=expected),
                                        stage_header=mock.Mock(side_effect=[expected, changed])), \
                    mock.patch.object(gate.time, "sleep", side_effect=TimeoutError), \
                    mock.patch.object(gate, "smoke", return_value=True) as smoke, \
                    mock.patch.object(gate, "output") as output:
                if changed == expected:
                    gate.verify_live()
                    output.assert_called_once_with(accepted=SHA, receipt=RECEIPT)
                else:
                    with self.assertRaises(TimeoutError):
                        gate.verify_live()
                    output.assert_not_called()
                self.assertNotIn("GH_TOKEN", smoke.call_args.kwargs["env"])
