# Release And Rollback Runbook

This runbook is for staging and production incidents caused by a release,
dashboard setting, or extension artifact.

## First Response

1. Identify environment: local, staging, or production.
2. Identify surface: web, API Worker, extension, OAuth, OVH PostgreSQL, Stripe, or CI.
3. Capture the failing URL, workflow run, commit SHA, extension version, and
   browser profile if relevant.
4. Avoid making multiple unrelated fixes at once.

## Web Rollback

1. Check the running commit and receipt against the [production release](ovh-production-delivery.md) or [staging release](ovh-staging-delivery.md). Identify the affected environment.
2. Ask the owner to pause that environment's delivery. Use only the previous compatible Web image with the current database, CRM and credentials. Recheck the receipt, affected route and data reads. Check the staging gate on staging.
3. Keep automatic delivery paused until the fix goes through staging. Do not repoint DNS, relaunch Vercel, reopen the former Supabase writer or restore stale data. If the schema cannot serve the old client, prepare a forward fix.

## Worker Rollback

For Cloudflare Worker regressions:

1. Identify the last known-good `Deploy API` run.
2. For a code rollback, use a [topic PR](independent-releases.md) from the
   latest `origin/main` and repeat staging. Applicable staging changes deploy
   automatically. After verifying the production schema and compatible Web,
   an authorized owner dispatches [Deploy API](../.github/workflows/deploy-api.yml)
   from `main` with its full `production_ready_sha`.
3. For emergency Cloudflare rollback, use Wrangler/dashboard rollback only when
   the Git path is too slow.
4. Verify:
   - Worker root responds;
   - `pnpm smoke:worker:staging` for staging;
   - room WebSocket connection for room changes.

`Deploy API` must only deploy from `staging` or `main`.

## Extension Rollback

For extension regressions:

1. Identify affected channel and exact artifact: unpacked staging tester build
   or the published Store version.
2. Locate the previous known-good ZIP by SHA-256, manifest version and diagnostic build ID.
3. Reload the previous unpacked artifact for current staging testers. If a
   Store release is affected, use its approved recovery procedure separately.
4. Verify manifest channel:
   - staging name: `AniDachi Staging`;
   - production name: `__MSG_extensionName__` with the approved localized name;
   - web/API/WS bases match the channel.
5. Use a clean Chrome profile to retest sign-in and room creation.

Do not rebuild an old release from a dirty working tree. Use the exact commit or
stored artifact.

## OAuth / Env Rollback

For login or redirect failures:

1. Check whether Google/Discord redirect allowlists changed.
2. Check the target OVH runtime settings with the owner.
3. Check GitHub Actions env/secret scope if build/deploy changed behavior.
4. Restore the last known-good dashboard value.
5. Reload only the affected service if its settings changed.
6. Verify login from website and extension.

For room-end synchronization failures, verify the complete server-only bridge
before changing code:

1. Web has `ANIDACHI_API_INTERNAL_BASE_URL` for the matching Worker.
2. Worker has `ANIDACHI_WEB_INTERNAL_BASE_URL` for the matching Web deployment.
3. Web and Worker have the same environment-specific
   `ANIDACHI_INTERNAL_API_SECRET`.
4. Have the owner reload Web after changing its runtime settings.
5. End a real staging room and verify both Worker acknowledgement and the
   persisted PostgreSQL `ended` state.

## PostgreSQL recovery on OVH

For schema/data issues:

1. Stop dependent deploys if possible.
2. Identify the migration and affected tables/RPCs.
3. Prefer a forward fix migration over destructive rollback.
4. Never expose service-role keys to client code while debugging.
5. Verify with read-only queries first, then repair.

### Watch History v2 bounded-read prerequisite

`20260816090000_watch_history_v2_bounded_read.sql` is compatible with the old
web runtime, but it is not dormant: its triggers maintain the derived
`watch_history_title_summaries` and
`watch_history_user_session_summaries` projections on v2 progress and
session/participant writes/deletes.

The migration uses an explicit transaction and acquires a write-conflicting
lock on `user_watch_settings` before session, participant, and progress sources, matching
the writer RPC lock order. If the ten-second lock timeout fires, the migration
rolls back completely: do not repair migration history or partially apply SQL;
let in-flight playback writes drain and have the owner review the OVH migration again.

If only the web consumer is bad, redeploy the prior web commit first. The
projection/RPC can remain installed while the previous web runtime ignores it.

If the migration itself must be removed, prepare and review a new forward
migration; do not edit migration history or run destructive SQL manually. The
forward migration must, in this order:

1. confirm the bounded-read web consumer is absent or already rolled back;
2. drop `sync_watch_history_session_summaries_v2` from
   `public.watch_sessions`, drop `sync_watch_history_user_session_summary_v2`
   from `public.watch_session_participants`, then drop
   `sync_watch_history_title_summary_v2` and
   `sync_watch_history_title_summary_delete_v2` from
   `public.watch_episode_progress`;
3. drop `public.list_watch_history_v2_page(uuid,bigint,integer,timestamptz,text)`;
4. drop the four trigger functions and
   `public.refresh_watch_history_title_summary_v2(uuid,bigint,text,text)`;
5. drop `public.watch_history_user_session_summaries`, then
   `public.watch_history_title_summaries`; their supporting indexes drop with
   the tables;
6. leave `public.watch_episode_progress`, sessions, participants, receipts,
   deletions, settings, generations, and every legacy table unchanged;
7. run migration-history, pgTAP, schema-lint, and old-web read/write smoke checks.

For a migration-only incident before the consumer deploy, no web rollback is
needed; apply the reviewed forward cleanup and verify old-runtime writes. After
the consumer deploy, web rollback comes first and database cleanup is optional.
Do not create the cleanup migration speculatively during a healthy release.

### Watch History v3 coordinated transition

Schema-3 canonical catalog/progress was activated on staging on 2026-09-05 through
ordered PRs #265 then #264; see `docs/watch-history-v3-staging-verification.md`.
Main/production was not promoted. The reviewed migration intentionally clears test history, advances history generation,
and makes old SQL writers terminal. Therefore the old Web deployment alone is not a
valid rollback after the migration is applied.

Before a separately authorized transition, record the exact environment, reviewed
history-relation counts, inbound foreign keys/triggers, migration list, deployed
Web/extension versions, preservation checks, and backup/rollback anchor. Quiesce
only history writes; do not stop room/media behavior. Apply the exact reviewed
migration, activate the matching v3 Web runtime, verify v3 reads/writes and
unrelated product state, and only then update explicitly approved tester folders to
the matching extension hash. Schema-2 requests and old cached outbox work must fail
terminally and create no settings, sessions, participants, or progress.

If activation fails, keep the short history-only upgrade state while preparing a
reviewed forward fix and matching runtime. A restore requires separate approval and
must be scoped so newer account, room, subscription, social, invite, Recent People,
and settings data is not lost. Never reset the whole remote database or promise
recovery of intentionally discarded test progress. The detailed local evidence and
remaining acceptance boundary are in `docs/watch-history-v3-local-verification.md`.

## Incident Note Template

```md
## Incident

- Date/time:
- Environment:
- Surface:
- Symptom:
- First bad commit/deploy:
- Last known-good commit/deploy:

## Mitigation

- Action taken:
- Verification:
- Remaining risk:

## Follow-up

- Root cause:
- Permanent fix PR:
- Docs/tests updated:
```
