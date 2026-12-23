import importlib.util
from pathlib import Path
from unittest import TestCase, main, mock

spec = importlib.util.spec_from_file_location("staging_release", Path(__file__).with_name("staging-release.py"))
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)


class StagingAcceptance(TestCase):
    def test_migration_runner_and_tls_changes_require_a_live_database_run(self):
        for path in ("scripts/deploy_db_migrations.py", ".github/supabase-db-ca.crt"):
            with self.subTest(path=path):
                self.assertTrue(gate.profile({path})["db"])

    def test_seo_is_independent_from_prime_checks(self):
        self.assertFalse(any(gate.profile({"apps/web/app/robots.ts"}).values()))
        prime = gate.profile({"apps/extension/entrypoints/primevideo.content.ts", "packages/protocol/src/prime.ts",
                              "apps/web/supabase/migrations/20261116_prime.sql"})
        self.assertTrue(all(prime.values()))

    def test_a_feature_workflow_cannot_enter_the_publisher(self):
        with mock.patch.dict(gate.os.environ, {"GITHUB_REF": "refs/heads/topic", "GITHUB_REPOSITORY": gate.REPO}):
            with self.assertRaisesRegex(ValueError, "protected staging"):
                gate.feature_at("a" * 40)

    def test_unmerged_or_different_topic_cannot_receive_a_receipt(self):
        staged, topic = "a" * 40, "b" * 40
        pr = {"merged_at": None, "merge_commit_sha": staged, "base": {"ref": "staging", "repo": {"full_name": gate.REPO}},
              "head": {"ref": "codex/seo", "sha": "c" * 40, "repo": {"full_name": gate.REPO}}}
        with mock.patch.dict(gate.os.environ, {"GITHUB_REF": "refs/heads/staging", "GITHUB_REPOSITORY": gate.REPO}), \
             mock.patch.object(gate, "run", return_value="first " + topic), mock.patch.object(gate, "api", return_value=[pr]):
            with self.assertRaisesRegex(ValueError, "merged staging PR"):
                gate.feature_at(staged)
            pr["merged_at"] = "2026-11-01"
            with self.assertRaisesRegex(ValueError, "does not match"):
                gate.feature_at(staged)

    def test_wrong_branch_skipped_build_and_missing_zip_are_never_green(self):
        for branch, state, conclusion in [("main", "completed", "success"), ("staging", "completed", "skipped"),
                                          ("staging", "in_progress", None), ("staging", "completed", "success")]:
            with self.subTest(branch=branch, conclusion=conclusion):
                build = {"head_branch": branch, "event": "push", "run_number": 1, "run_attempt": 1, "id": 1,
                         "status": state, "conclusion": conclusion, "html_url": "run"}
                with mock.patch.object(gate, "api", side_effect=[{"workflow_runs": [build]}, {"artifacts": []}]):
                    if branch == "staging" and state == "completed":
                        with self.assertRaises(ValueError):
                            gate.successful_run("build-extension.yml", "abc", False, set())
                    else:
                        self.assertFalse(gate.successful_run("build-extension.yml", "abc", False, set()))

    def test_missing_deployment_revision_cannot_pass(self):
        with mock.patch.object(gate, "run", return_value="HTTP/2 200\nx-anidachi-staging-commit: " + "a" * 40):
            self.assertIsNone(gate.stage_header())

    def test_a_reverted_topic_is_rejected_even_when_its_commit_is_an_ancestor(self):
        with mock.patch.object(gate.subprocess, "run", return_value=mock.Mock(returncode=0, stdout="would-reintroduce-topic\n")), \
             mock.patch.object(gate, "run", return_value="actual-staging"):
            with self.assertRaisesRegex(ValueError, "complete topic"):
                gate.require_topic_content("main", "staged", "topic")

    def test_cancelled_superseded_stage_waits_for_fresh_verification(self):
        old = {"head_branch": "staging", "event": "push", "run_number": 1, "run_attempt": 1,
               "status": "completed", "conclusion": "cancelled", "html_url": "run"}
        with mock.patch.object(gate, "api", return_value={"workflow_runs": [old]}), \
             mock.patch.object(gate, "branch_tip", return_value="new-stage"):
            self.assertFalse(gate.successful_run("ci.yml", "old-stage", False, set()))

    def test_a_stalled_smoke_run_is_retried_not_fatal(self):
        stalled = gate.subprocess.TimeoutExpired(["node", "smoke.mjs"], gate.SMOKE_TIMEOUT_SECONDS)
        with mock.patch.object(gate, "run", side_effect=stalled):
            self.assertFalse(gate.smoke("node", "smoke.mjs", env={}))
        with mock.patch.object(gate, "run", return_value=""):
            self.assertTrue(gate.smoke("node", "smoke.mjs", env={}))

    def test_a_failing_smoke_run_still_fails_the_job(self):
        failed = gate.subprocess.CalledProcessError(1, ["node", "smoke.mjs"])
        with mock.patch.object(gate, "run", side_effect=failed):
            with self.assertRaises(gate.subprocess.CalledProcessError):
                gate.smoke("node", "smoke.mjs", env={})


if __name__ == "__main__":
    main()
