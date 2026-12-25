# Production Web on OVH

Follow the [English](independent-releases.en.md) or [Russian](independent-releases.md) release guide. One topic starts from current main. Merge it into staging, test it, then release the same topic from its own PR into main. Use **Create a merge commit** both times. Never release shared staging wholesale. After any new commit, including an update from main, stage the topic again.

## Ordinary Web changes

1. Before staging, run `pnpm dev:check --base origin/main` and the tests it recommends. With Python 3.11 or later run `python3 -IB scripts/ovh-staging/build.py --check` and `python3 -IB scripts/ovh-production/package.py --check`. The checks use committed sources. If an adapter stops on a changed file, review its complete input, tests and affected gateway. Coordinate approval of the new adapter digest with the owner.
2. Verify the [shared site and receipt](ovh-staging-delivery.md) and wait for **Accept a staged feature**. Check your actual feature. The author decides when to merge the resulting release PR. For example, a title change can ship while the other developer's playback fix stays on staging.
3. A protected main merge triggers **CI** and [Package production Web](../.github/workflows/production-web.yml). The merge tree must match the independently accepted topic. Packaging verifies the staging deployment and run. The one-day artifact contains a Linux Web image and a receipt. It contains no migration scripts to execute on the host. Its only external build setting is the public browser analytics identifier.
4. The host downloads the current successful main build after CI. It checks the source, exact attempt, archive digest, target, adapter, public input, migration ledger and verified backup. It can replace Web while keeping the database, storage, Worker and tunnel. A failed replacement restores the last compatible Web and pauses further delivery.
5. Wait for [Confirm production Web](../.github/workflows/production-receipt.yml) on the current release. Check the page or feature. To check the running version yourself, use the command below. Match `X-AniDachi-Production-Commit` with the full main merge SHA and `X-AniDachi-Production-Release` with the last 64 characters of the artifact name. A superseded run makes no claim about the running site.

```sh
curl -fsS -D - -o /dev/null "https://www.anidachi.app/robots.txt?check=$(date +%s)" | grep -i '^x-anidachi-production-'
```

## When a release needs the owner

- **SQL** requires an additive change with a new filename, forward recovery plan and compatibility with the current and previous Web. Review the diff and test both a clean install and an upgrade with synthetic data. Before the staging merge, agree on the target ledger, backup and application order with the owner. Repeat on production under separate approval, after staging acceptance and before activating dependent Web. The owner verifies the target, fresh encrypted copy, current ledger and reviewed SQL, applies the approved change, checks the resulting ledger and updates the host approval. A different ledger stops Web. Both legacy Supabase workflows stay disabled.
- **Worker** changes use the existing staging automatic path and a separate authorized production dispatch with the exact verified main SHA. Chrome Store publication and enabling another language wave are independent decisions.
- **Failure**. Give the owner the workflow URL, SHA and failing step. If the package expired, rerun the package for the current main commit and check the new receipt. Never give a developer SSH, database or recovery credentials for a Web change. Follow the [rollback procedure](release-and-rollback-runbook.md#web-rollback). Keep all new writes on OVH.
