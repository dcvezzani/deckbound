# deployment Specification

## Purpose
Defines how Deckbound is built, verified and released to production, and how production behaves: CI checks, automatic and manual deploys, rollback, deploy observability, data durability, idle cost behavior, backups and secret handling.

## Requirements

### Requirement: Continuous integration
Every CI run SHALL run lint, the full build, the unit and integration tests, and the end-to-end browser tests. Any failing step SHALL mark the run as failed and SHALL prevent that commit from deploying automatically.

#### Scenario: Failing test blocks deploy
- **WHEN** a commit pushed to `main` fails one end-to-end test
- **THEN** the CI run fails and production is not updated to that commit

#### Scenario: Pull request checks
- **WHEN** a pull request that changes code is opened against `main`
- **THEN** the same checks run and their result is shown on the pull request

### Requirement: Automatic deploy from main
When CI passes for a commit on `main`, production SHALL be updated to that commit. Only one deploy SHALL run at a time; a newer deploy SHALL wait for the running one to finish.

#### Scenario: Green commit on main
- **WHEN** CI succeeds for the latest commit on `main`
- **THEN** that commit is deployed to production without manual steps

### Requirement: Manual deploy and rollback
An authorized person or a Claude session SHALL be able to deploy any branch, tag or commit to production by triggering a deploy workflow with that ref (default `main`), without shell access to the host.

#### Scenario: Roll back
- **WHEN** a deploy introduces a problem and the deploy workflow is triggered with the previous good commit
- **THEN** production runs the previous commit, and all data is intact

### Requirement: Deploys are observable
Each deploy SHALL report success or failure together with the deployed commit. Production SHALL expose the running version (commit) in its health endpoint, and a deploy SHALL count as successful only when the health endpoint reports the deployed commit.

#### Scenario: Smoke check
- **WHEN** a deploy finishes
- **THEN** the workflow requests the production health endpoint and fails unless it responds with `ok` and the deployed commit

### Requirement: Data survives deploys, restarts and idle stops
Decks, artwork, tables (including hands), chat history and player identities SHALL persist across deploys, restarts and idle stops of production.

#### Scenario: Deploy mid-game
- **WHEN** a new version is deployed while a table is in progress
- **THEN** players reconnect to the same table with the same cards once the new version is running

### Requirement: Idle cost minimization
Production SHALL stop its compute when no players are connected, and SHALL start automatically on the next request. Players SHALL wait at most a few seconds on that first request, and clients SHALL then behave as for any reconnect.

#### Scenario: First visit after idle
- **WHEN** a player opens the site after it has been idle for hours
- **THEN** the app loads after a short start-up delay and all data is present

### Requirement: Backups
The production data volume SHALL be snapshotted at least daily, with at least 5 days of snapshots retained. A documented procedure SHALL restore production from a chosen snapshot.

#### Scenario: Restore
- **WHEN** an operator follows the restore procedure with yesterday's snapshot
- **THEN** production runs with the data as of that snapshot

### Requirement: Deploy credentials stay out of the repository and sessions
The production deploy credential SHALL be stored only as a CI secret. It SHALL NOT appear in the repository, logs or Claude sessions. Claude sessions SHALL deploy by triggering the CI deploy workflow.

#### Scenario: Claude deploys
- **WHEN** a Claude session is asked to deploy
- **THEN** it triggers the deploy workflow through the GitHub integration and reports the result, without holding the host's credentials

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
