## MODIFIED Requirements

### Requirement: Continuous integration
Every CI run SHALL run lint, the full build, the unit and integration tests, and the end-to-end browser tests. Any failing step SHALL mark the run as failed and SHALL prevent that commit from deploying automatically.

#### Scenario: Failing test blocks deploy
- **WHEN** a commit pushed to `main` fails one end-to-end test
- **THEN** the CI run fails and production is not updated to that commit

#### Scenario: Pull request checks
- **WHEN** a pull request that changes code is opened against `main`
- **THEN** the same checks run and their result is shown on the pull request

## ADDED Requirements

### Requirement: When CI runs
CI SHALL run for every push to `main` and every pull request, except one whose changed files are all OpenSpec files (`openspec/**`), docs (`docs/**`) or Markdown files (`*.md`). Pushes to other branches SHALL NOT run CI automatically. CI SHALL be startable by hand on any branch, tag or commit, and SHALL then run every check.

#### Scenario: Spec-only push
- **WHEN** a push to `main` changes only files under `openspec/`
- **THEN** CI does not run and production is not redeployed

#### Scenario: Mixed push
- **WHEN** a push to `main` changes `client/src` files and OpenSpec files
- **THEN** every CI check runs

#### Scenario: Branch push
- **WHEN** a session pushes a commit to a `claude/…` branch
- **THEN** CI does not run for that push, and runs in full when the commit reaches `main`

#### Scenario: Manual run
- **WHEN** CI is started by hand on a branch
- **THEN** every check runs on that branch's latest commit, whatever files it changed

### Requirement: Fast, debuggable end-to-end runs in CI
CI SHALL split the end-to-end tests across 3 shards that run at the same time, each with its own server and data. The run SHALL fail if any shard fails. For each failed end-to-end test, CI SHALL keep a trace and a screenshot and upload them with the test results.

#### Scenario: Shards
- **WHEN** CI runs
- **THEN** the end-to-end tests run as 3 parallel jobs and together run every test once

#### Scenario: Failure evidence
- **WHEN** one end-to-end test fails in CI
- **THEN** the uploaded test results for its shard include that test's trace and screenshot

### Requirement: Local test runs in Claude sessions are opt-in
Before pushing, a Claude session SHALL by default run lint, the typechecks, and the tests it wrote or changed, and SHALL rely on CI for the full suites. When the request asks for local tests, the session SHALL also run the full unit suite and the full end-to-end suite locally before pushing. After pushing to `main`, the session SHALL watch CI and the deploy until they finish, and SHALL fix a failure before reporting the work as done.

#### Scenario: Default apply
- **WHEN** Dave asks a session to apply a change and deploy
- **THEN** the session runs lint, the typechecks and the new or changed tests, pushes to `main`, and watches CI and the deploy

#### Scenario: Opt in
- **WHEN** Dave asks a session to apply a change "with local tests"
- **THEN** the session also runs the full unit and end-to-end suites before pushing

#### Scenario: CI catches a regression
- **WHEN** CI fails on an end-to-end test the session did not run
- **THEN** production is not updated, and the session reproduces the test locally, pushes a fix and watches CI again
