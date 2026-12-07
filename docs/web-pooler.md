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
login can call seven functions for any supplied ID, so its credential is
sensitive even though it cannot read tables directly. The three private
projections return selected identity, profile and watch settings fields.
Existing history access, personal history, Free20 context and trial rate
checks keep their SQL implementations, including locks and possible writes.
Both history fences still run. Other requests, including settings creation,
sign-in writes, payment processing and room recovery, keep using HTTP.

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
