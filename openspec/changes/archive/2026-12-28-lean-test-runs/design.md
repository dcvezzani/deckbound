## Context

`.github/workflows/ci.yml` runs on every `push` and `pull_request`: one job does `npm ci`, lint, build, unit tests (~36 s), installs Chromium (~19 s) and runs e2e (~8 min 45 s). Two more jobs build and smoke-test the image and lint the workflows and `fly.toml`. `deploy.yml` runs on `workflow_run` of CI, completed on `main`, with conclusion success and event push. Sessions push both their `claude/…` branch and `main`, so the same commit runs CI twice. The Claude session also runs lint, unit and full e2e before pushing.

`playwright.config.ts`: `workers: 1`, `fullyParallel: false`, one `webServer` (`e2e/start-server.mjs`, honouring `E2E_PORT` and `E2E_DATA_DIR`), `trace: 'off'`. `e2e/restart.spec.ts` starts its own server on port 3300 with `.e2e-data-restart`. `e2e/deckbound-table.spec.ts` holds about 61 of the ~125 tests.

## Decisions

- **Triggers:** `push: branches: [main]`, `pull_request`, and `workflow_dispatch`. Both `push` and `pull_request` get the same `paths-ignore: ['openspec/**', 'docs/**', '**/*.md']`. GitHub skips a run only when every changed file matches, so code-plus-spec pushes run in full. `workflow_dispatch` has no path filter. Concurrency stays as is: cancel superseded runs except on `main`.
- **Deploy unchanged:** a skipped CI run produces no `workflow_run` event, so spec-only pushes don't deploy. A manual CI run on `main` has event `workflow_dispatch`, so it won't auto-deploy, which is acceptable because manual deploys use the Deploy workflow.
- **Job split:** `check` (npm ci, lint, build, unit tests), `e2e` (matrix `shard: [1, 2, 3]`, `fail-fast: false`: npm ci, build, Chromium install, `npx playwright test --shard=${{ matrix.shard }}/3`), `image` and `config` as now. All jobs run at once. `e2e` does not wait for `check`, to keep wall time low. Each shard uploads `test-results/` as `test-results-shard-N` on failure.
- **Splitting by test:** set `fullyParallel: true` so shards balance by test, not by file. `workers` stays 1, so tests in a shard still run one at a time against one server. First verify that no test depends on another test in the same file having run before it: run the suite with `--shard` locally and with a shuffled order (`fullyParallel` plus `--repeat-each=1` per shard). If a file needs its tests in order, mark it `test.describe.configure({ mode: 'serial' })`. That keeps it on one shard, and if it is `deckbound-table.spec.ts`, split the file into a few files instead.
- **Failure evidence:** in `playwright.config.ts`, `trace: process.env.CI ? 'retain-on-failure' : 'off'` and `screenshot: process.env.CI ? 'only-on-failure' : 'off'`. Runs in the session keep `--trace off` as today.
- **Local sharded runner:** `scripts/e2e-shards.mjs [n=3]` spawns `n` `npx playwright test --shard=i/n` processes with `E2E_PORT=3100+i`, `E2E_DATA_DIR=.e2e-data-<i>` and `--output=test-results/shard-<i>`, prefixes each output line with its shard, and exits non-zero if any fails. Add `"test:e2e:shards": "node scripts/e2e-shards.mjs"` and `.e2e-data-*` to `.gitignore`. Only the restart test uses port 3300, and it lands in a single shard.
- **CLAUDE.md:** short. Covers the default pre-push checks (lint, `npm run build -w shared` then the server and client typechecks, the specs and unit tests the work touched), the "with local tests" opt-in (`npm test`, `npm run test:e2e:shards`), watching CI and the deploy after pushing to `main`, and fixing forward on a red CI. It also notes that spec- and docs-only commits don't run CI or deploy.

## Risks / Trade-offs

- A regression in an untouched area is found in CI, after the push → `main` is red until the fix. Production never gets it. That costs one CI round trip (~5 min).
- CI no longer runs on session branches → the branch shows no status. The commit is tested on `main`, or by hand.
- Each shard repeats npm ci, build and the Chromium install (~45 s) → about 1.5 extra runner-minutes per run, in exchange for ~5 minutes less wall time.
- If a branch-protection rule ever requires CI on pull requests, a spec-only PR would wait forever for a skipped check → no such rule exists today. If one is added, switch to a job-level path check instead of `paths-ignore`.
- `fullyParallel` could expose hidden ordering dependencies → verified before relying on it (see Decisions).

## As built

- `ci.yml`: `push` on `main` and `pull_request`, both with `paths-ignore: ['openspec/**', 'docs/**', '**/*.md']`, plus `workflow_dispatch`. Jobs: `check` (lint, build, unit), `e2e` (matrix shard 1–3, `fail-fast: false`, `npx playwright test --shard=N/3`, artifact `test-results-shard-N` on failure), `image`, `config`.
- `playwright.config.ts`: `fullyParallel: true`, `workers: 1`; `trace: 'retain-on-failure'` and `screenshot: 'only-on-failure'` when `CI` is set; `testIgnore` for the service-worker specs when `E2E_SKIP_SW` is set.
- Ordering check: a local 3-shard run with `fullyParallel` (shards split mid-file, including `deckbound-table.spec.ts`) passed all 127 tests, so no files needed `serial` mode or splitting.
- Found during apply: `app-update.spec.ts` and `backfill.spec.ts` rewrite `client/dist/sw.js`, which every local server shares. `scripts/e2e-shards.mjs` therefore runs the shards with `E2E_SKIP_SW=1` (ports 3101+, `.e2e-data-<i>`, `test-results/shard-<i>`) and then those two specs on their own (port 3100). In CI each shard has its own checkout, so they run in their normal shard. Local run: 40/40/40 tests per shard plus 7, in 4 min 5 s (about 10 min serially).
- `npm run test:e2e:shards`; `.e2e-data-*` ignored; `CLAUDE.md` records the testing routine.
