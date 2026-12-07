# Staging PostgreSQL pooler

Only the staging Preview branch and its exact Supabase project can opt in.
The web server uses Supavisor transaction mode on port 6543 with hostname
verification and the same public trust roots as the migration runner.
Update the bundled CA JSON when rotating the migration CA. The parity test
checks both files. Production and ordinary previews retain the HTTP default.

The server still authenticates the caller and selects the owner. The database
login can call seven functions for any supplied ID, so its credential is
sensitive even though it cannot read tables directly. The three private
projections return selected identity, profile and watch settings fields.
Existing history access, personal history, Free20 context and trial rate
checks keep their SQL implementations, including locks and possible writes.
Both history fences still run. Other requests, including settings creation,
sign-in writes, payment processing and room recovery, keep using HTTP.

## Enable

1. Apply the migration through the staging workflow. It creates a NOLOGIN
   role without a password. Verify the grants with the transactional SQL test.
2. Provision a fresh high-entropy password via a protected channel, enable
   LOGIN for that role and store only the matching branch-scoped sensitive
   Vercel variable from the [matrix](environment-and-secrets-matrix.md).
   Keep credentials out of SQL history, source, shell arguments and reports.
3. Test TLS, denied table access and the functions with an isolated fixture.
   Set the staging flag and redeploy that revision. A flag change only affects
   new deployments. Never copy these credentials to other environments.
4. Verify the staging gate and noindex. Compare authenticated responses for
   two owners, missing context, valid context and history. Check database
   statement counts under the restricted role, HTTP requests, connection logs,
   latency, errors and Vercel memory duration. Each warm process shares at
   most three clients. The role caps Postgres sessions at eight. Supavisor
   client limits are separate. Idle clients close after five seconds.
   Compare representative traffic before estimating savings.

## Roll back

Return the staging alias to the verified HTTP deployment or set the flag to
zero and redeploy staging. Check account and history responses again.
Never retry an uncertain write on another transport. If retiring or rotating
access, drain old deployments and revoke login or rotate the password,
accounting for already open sessions. Re-provision the password after a
restore. No data conversion or reversal is needed.
