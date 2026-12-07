# PostgreSQL pooler

The server checks the Vercel environment, Git branch and Supabase URL before
opening a connection. Each combination has a fixed endpoint and its own password.

| Deployment | Branch | Supabase project | Pooler region |
| --- | --- | --- | --- |
| Preview | `staging` | `cyppqpprkygjloyfvvvj` | Singapore |
| Production | `main` | `bynsjjxzatxndzjkogim` | Western US |

Leave the switch unset for all other previews. If enabled with a mismatched
target, the server rejects the configuration before sending account data.
The web server uses Supavisor transaction mode on port 6543 with hostname
verification and the same public trust roots as the migration runner.
Update the bundled CA JSON when rotating the migration CA. The parity test
checks both files. HTTP remains the default until explicitly enabled.

The server still authenticates the caller and selects the owner. The database
login can call restricted functions for supplied IDs, so its credential is
sensitive even though it cannot read tables directly. The three private
projections return selected identity, profile and watch settings fields.
Existing history access, personal history, Free20 context and trial rate
checks keep their SQL implementations, including locks and possible writes.
Both history fences still run. Sign-in writes, payment processing and room
recovery keep using HTTP.

## History and inbox reads

Apply `20261207100000_web_pool_reads.sql` and verify it before deploying the
new callers wherever the pool is already enabled. This order also applies to a
future release to main. Older deployments can continue using the original RPCs.

- Existing settings need one read. On a missing row the server still uses
  conflict-safe HTTP creation and reads back the winner. A failed read stops
  the request. No settings or authorization decisions are cached.
- The private context wrapper runs the original authority. Only the expected
  missing-proof exception becomes a challenge result after subtransaction
  rollback. The server returns the same challenge to the client. Invalid proof,
  contention and unexpected failures retain their existing handling.
- History pages, filters and both inbox versions call the same underlying
  functions through fixed private entry points. Inbox reconciliation may write.
  Never replay it after a timeout. Marking items seen still uses HTTP.
- Session and participant queries bind batches of up to 100 IDs. Each requires
  the owner's participation, projects only the requested fields and preserves
  order and exact totals. Account display names still use the HTTP batch reads.

Run the rollback-only pool SQL tests and compare both transports on isolated
accounts. Cover paid and free access, missing and valid context, history
pagination, owner mismatch, and both inbox versions. Check the pool role's
statement counts alongside gateway and Postgres logs. Use complete billing
days with comparable traffic to estimate ingestion savings.

## Enable

1. Apply the migration through the matching branch workflow. It creates a NOLOGIN
   role without a password. Verify the grants and retain the working HTTP deployment for rollback.
2. Provision a fresh high-entropy password via a protected channel, enable
   LOGIN for that role and store it in the matching sensitive
   Vercel variable from the [matrix](environment-and-secrets-matrix.md).
   Keep credentials out of SQL history, source, shell arguments and reports.
3. Test TLS, denied table access and the functions with an isolated fixture.
   Set the switch for that environment and redeploy the verified revision. A flag change only affects
   new deployments. Never copy these credentials to other environments.
4. On staging verify the gate and noindex. Compare authenticated responses for
   two owners, missing context, valid context and history. Check database
   statement counts under the restricted role, HTTP requests, connection logs,
   latency, errors and Vercel memory duration. Each warm process shares at
   most three clients. The role caps Postgres sessions at eight. Supavisor
   client limits are separate. Idle clients close after five seconds.
   Compare representative traffic before estimating savings.

## Roll back

Restore the verified HTTP deployment for the affected environment or set its
flag to zero and redeploy that environment. Check account and history responses again.
Never retry an uncertain write on another transport. If retiring or rotating
access, drain old deployments and revoke login or rotate the password,
accounting for already open sessions. Re-provision the password after a
restore. No data conversion or reversal is needed.
