# Staging on OVH

Use one task branch from the latest `origin/main`. Follow the
[team release guide](independent-releases.en.md) or [инструкция на русском](independent-releases.md).
A merge commit into `staging` keeps the task's identity. Preserve the task branch through acceptance.
The shared test site is [staging.anidachi.app](https://staging.anidachi.app).
The old Vercel Previews and Supabase staging project are retired for this workflow.

## What happens after merge

1. **CI** checks the combined tree. [Package staging Web](../.github/workflows/staging-web.yml)
   builds the tracked source for this protected push. The staging-only adapter runs on an exported copy.
   A change to a patched file requires reviewing and updating that adapter. Run
   `python3 -IB scripts/ovh-staging/build.py --check` with Python 3.11+ and a committed tree.
   The artifact contains the image and its manifest. It expires in one day.
2. The OVH staging host reads successful builds for the current staging revision. It checks
   the repository, run attempt, artifact digest, image, destination and migration ledger.
   The host supplies the trusted runtime settings. GitHub receives no SSH key, database password
   or recovery credentials. The host's GitHub token needs only Actions read and mandatory Metadata
   for this repository. Renew it before expiry. A failed download leaves the running site in place.
3. The host checks a recent encrypted recovery point, keeps the previous compatible image
   and checks the replacement. A rollback keeps the current data and the separate staging CRM.
   The target Worker stays in Cloudflare. Never point a staging build at production.
4. [Accept a staged feature](../.github/workflows/stage-release.yml) checks the topic in isolation
   and tests the shared deployment. It compares both headers on `/robots.txt` before and after smoke.
   `X-AniDachi-Staging-Commit` identifies the running tree. `X-AniDachi-Staging-Release` matches
   the final 64 characters of the artifact name for that attempt. Multiple merges can share
   the newest successful build if it still contains the entire task. A superseded build alone
   cannot pass. The author verifies the changed pages and integrations on that same revision.
5. **Build Extension** produces the staging ZIP when required. The staging fallback version
   includes the run number. Preserve the test ID and profile when exercising an upgrade.
   Record the ZIP hash and manifest version. Keep the Store channel separate.
6. A green acceptance can create a separate release PR for the task. Publishing to `main`
   and distributing the Store extension require their own decisions.

## When a check stops

- Give the owner the PR, workflow URL, staging SHA, artifact name and the failing step.
  Keep credentials and personal data out of issues, screenshots and logs.
- A SQL change needs review **before merging**. Test a new additive migration on an empty database
  and over the previous schema with test data. Coordinate the backup, application and ledger
  verification with the OVH owner. The agent cannot run SQL from a Web artifact. A different
  ledger blocks delivery. Leave the former Supabase staging workflow disabled.
- If a release breaks the site, the owner pauses automatic delivery, restores the last compatible
  image, checks both headers, sign-in and data reads, and fixes the topic through a new staging PR.
  Do not restore an older database over newer writes. Correct a schema change with a forward migration.
- Retry a failed check against the current staging tip. A new build attempt needs a new receipt.
  A changed topic must pass another staging PR. Never grant a release status manually.
