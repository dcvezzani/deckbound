## 1. CI workflow

- [x] 1.1 Triggers: `push` on `main`, `pull_request`, `workflow_dispatch`; `paths-ignore` for `openspec/**`, `docs/**`, `**/*.md` on push and pull_request
- [x] 1.2 Split the test job into `check` (npm ci, lint, build, unit tests) and a 3-shard `e2e` matrix (`fail-fast: false`), with per-shard `test-results-shard-N` artifacts on failure
- [x] 1.3 actionlint passes locally

## 2. Playwright

- [x] 2.1 Check that no tests rely on order within a file (shuffled, sharded local runs); mark or split any that do
- [x] 2.2 `fullyParallel: true`; CI-only `trace: 'retain-on-failure'` and `screenshot: 'only-on-failure'`
- [x] 2.3 `scripts/e2e-shards.mjs` and `npm run test:e2e:shards` (ports 3101+, `.e2e-data-<i>`, per-shard output, non-zero on any failure); `.e2e-data-*` in `.gitignore`

## 3. Docs

- [x] 3.1 `CLAUDE.md`: default pre-push checks, the "with local tests" opt-in, watching CI and the deploy, fixing forward; spec-only commits skip CI and deploy

## 4. Verify

- [x] 4.1 Run lint and the full local suites once, sharded (this change alters the test setup itself)
- [ ] 4.2 After the push to `main`: CI shows `check`, 3 `e2e` shards, `image` and `config`, all green; the deploy succeeds
- [ ] 4.3 Push a spec-only commit (archiving this change) and confirm CI and the deploy don't run
