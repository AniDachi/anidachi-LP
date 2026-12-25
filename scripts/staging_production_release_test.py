"""The production package is built only for the precise accepted staging topic."""
import importlib.util
from pathlib import Path
import tempfile
import unittest

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("production_package", HERE/"ovh-production/package.py")
web = importlib.util.module_from_spec(spec)
spec.loader.exec_module(web)
MAIN, PARENT, TOPIC, STAGE, TREE = (c * 40 for c in "abcde")


class Release(unittest.TestCase):
    def setUp(self):
        self.env = dict(GITHUB_REPOSITORY=web.common.REPO, GITHUB_REPOSITORY_ID="1021053009",
                        GITHUB_REF="refs/heads/main", GITHUB_SHA=MAIN, BEFORE=PARENT,
                        GITHUB_EVENT_NAME="push", GITHUB_REF_PROTECTED="true",
                        GITHUB_RUN_ID="101", GITHUB_RUN_ATTEMPT="2")
        bot = dict(login="github-actions[bot]")
        self.url = web.PREFIX + "400"
        self.proof = dict(run=self.url, accepted_staging=STAGE, staging_merge=STAGE, ovh_receipt="1"*64)
        self.accepted = dict(id=2, creator=bot, sha=TOPIC, environment="staging-acceptance",
                             task="deploy", payload=self.proof)
        repo = dict(full_name=web.common.REPO)
        self.run = dict(path=web.STAGED, event="push", head_branch="staging", head_sha=STAGE,
                        status="completed", conclusion="success", repository=repo, head_repository=repo)
        self.status = dict(state="success", creator=bot, log_url=self.url)
        self.api = {"git/ref/heads/main": {"object": {"sha": MAIN}},
                    f"deployments?sha={TOPIC}&environment=staging-acceptance&per_page=100": [self.accepted],
                    "deployments/2/statuses?per_page=1": [self.status], "actions/runs/400": self.run,
                    "git/commits/" + STAGE: {"parents": [{"sha": PARENT}, {"sha": TOPIC}]}}

    def authorize(self, parents=(PARENT, TOPIC), tree=TREE):
        return web.authorized(self.env, MAIN, parents, tree, TREE, self.api.__getitem__)

    def test_only_protected_main_and_accepted_tree(self):
        result = self.authorize()
        self.assertEqual(result["run"], "101-2")
        self.assertEqual(result["accepted"], self.proof["ovh_receipt"])
        for key, value in {"GITHUB_REPOSITORY": "foreign/project", "GITHUB_REPOSITORY_ID": "8",
                           "GITHUB_SHA": TOPIC, "GITHUB_REF_PROTECTED": "false", "GITHUB_RUN_ID": "0",
                           "GITHUB_REF": "refs/heads/staging", "GITHUB_EVENT_NAME": "workflow_dispatch",
                           "BEFORE": TOPIC, "GITHUB_RUN_ATTEMPT": "../../"}.items():
            old, self.env[key] = self.env[key], value
            with self.subTest(key=key), self.assertRaises(ValueError):
                self.authorize()
            self.env[key] = old
        with self.assertRaises(ValueError):
            self.authorize(tree=STAGE)
        with self.assertRaises(ValueError):
            self.authorize(parents=[PARENT])

    def test_wrong_receipt_failed_run_or_different_merge_stops_release(self):
        for record, field, wrong in [
            (self.accepted, "creator", dict(login="other")), (self.accepted, "sha", MAIN),
            (self.proof, "ovh_receipt", "missing"), (self.proof, "run", "https://example.com/400"),
            (self.status, "state", "inactive"), (self.status, "log_url", "other"),
            (self.run, "conclusion", "failure"), (self.run, "head_branch", "main"),
            (self.run, "head_repository", dict(full_name="other/repo")), (self.run, "head_sha", MAIN),
            (self.api["git/ref/heads/main"]["object"], "sha", TOPIC),
            (self.api["git/commits/" + STAGE]["parents"][1], "sha", PARENT)
        ]:
            old, record[field] = record[field], wrong
            with self.subTest(field=field), self.assertRaises(ValueError):
                self.authorize()
            record[field] = old

    def test_production_adapter_applies_before_merge_and_does_not_include_credentials(self):
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            schema = web.prepare(base, web.git("rev-parse", "HEAD"))
            self.assertEqual(schema, web.common.migrations(base/"sql"/web.common.DB))
            self.assertFalse((base/"site/.public-amplitude").exists())
            self.assertTrue((base/"site/service_token.cjs").is_file())
            self.assertIn("ovh-production", (base/"site/apps/web/lib/ovh-production.ts").read_text())
            self.assertRegex(web.binding(), r"^[a-f0-9]{64}$")

    def test_production_packaging_has_no_runtime_credentials(self):
        package = (HERE.parent/web.WORKFLOW).read_text()
        self.assertNotIn("secrets.", package)
        self.assertIn("branches: [main]", package)
        self.assertIn("github.ref_protected", package)
        self.assertNotIn("workflow_dispatch", package)
