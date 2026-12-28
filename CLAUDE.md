# Deckbound: notes for Claude sessions

## Testing and deploying (lean-test-runs)

CI is the one place the full test suite always runs, and it gates every deploy. Don't repeat it locally by default.

**Before pushing, by default:**
- `npm run lint --silent`
- `npm run build -w shared`, then the server and client typechecks (`npx tsc -b server`, `npx tsc --noEmit -p client`)
- the unit tests and e2e specs the work added or changed, e.g. `npx vitest run client/src/deck/dealPins.test.ts` and `npx playwright test e2e/deal-pins.spec.ts --trace off --reporter=line` (after `npm run build`)

**"With local tests"** in the request: also run the full suites before pushing:
- `npm test --silent`
- `npm run build && npm run test:e2e:shards` (3 parallel shards, about 4 minutes; failures are listed per shard)

**After pushing to `main`:** watch the CI and Deploy workflows until both finish. If CI fails, production is not updated: reproduce the failing test locally (`npx playwright test <file> -g "<name>" --trace on`), push a fix, and watch again. Failed CI e2e tests upload a trace and screenshot in the `test-results-shard-N` artifact.

**What CI skips:** pushes to branches other than `main`, and pushes whose files are all under `openspec/**` or `docs/**`, or are `*.md`. Those don't deploy either. To test a branch or a skipped commit, start CI by hand: `gh api -X POST repos/dcvezzani/deckbound/actions/workflows/ci.yml/dispatches -f ref=<branch>`.
