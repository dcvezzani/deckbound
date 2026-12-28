## Why

Every apply runs the full test suite twice: once in the Claude session before the push (about 10 minutes of e2e) and again in CI (about 11 minutes). The same commit also runs CI twice when a session pushes both its `claude/…` branch and `main`. Commits that only touch OpenSpec files or docs run the whole suite and redeploy unchanged code. CI already gates every deploy, so the extra runs add time, not safety. The e2e suite also runs on one worker, which makes each CI run take about 9 minutes.

## What Changes

- **CI is the one place the full suite always runs.** It runs on pushes to `main` and on pull requests. Pushes to other branches no longer start CI.
- **Spec- and docs-only commits skip CI**, and so skip the deploy: pushes whose files are all under `openspec/**`, `docs/**` or are `*.md` files.
- **CI can be started by hand** (`workflow_dispatch`) on any branch or commit, including a skipped one.
- **e2e runs in 3 shards in CI**, each on its own runner with its own server and data, so the e2e wall time drops from about 9 minutes to about 3–4.
- **CI keeps a trace and a screenshot for each failed e2e test** and uploads them with the test results. Local runs stay trace-free.
- **Local runs are opt-in.** By default a Claude session runs lint, the typechecks and the tests it wrote or touched. When the request says "with local tests", it also runs the full unit suite and the full e2e suite, sharded locally, before pushing. A new `CLAUDE.md` records this.

## Capabilities

### New Capabilities

### Modified Capabilities
- `deployment`: CI runs on `main` and pull requests, skips spec- and docs-only pushes, can be started by hand, shards e2e and keeps failure traces; Claude sessions' local test runs are opt-in.

## Impact

- `.github/workflows/ci.yml`: triggers, path filter, `workflow_dispatch`, a sharded e2e job split from the lint/build/unit job, per-shard artifacts.
- `playwright.config.ts`: `fullyParallel: true` (if the suite allows it) and CI-only `trace`/`screenshot` on failure.
- A local sharded e2e runner, `scripts/e2e-shards.mjs`, and an npm script for it.
- New `CLAUDE.md` with the testing routine.
- `.github/workflows/deploy.yml` is unchanged: it still waits for the CI workflow to succeed on `main`.
