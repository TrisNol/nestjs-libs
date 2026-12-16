# Migration to modulith-driven releases with Nx 24

## Outcome

- Independently version releaseable domains, libraries, and applications, while
  deploying the frontend, backend, database, and Redis as one Compose stack.
- Use conventional commits for component versions and changelogs. A dependency
  change must also version each affected application; an unrelated application
  must not be bumped.
- Produce component tags and one separate deployment tag for each stack release.
  Build and deploy only after the deployment tag is pushed; do not publish npm
  packages as part of this workflow.

## Reassessment

- Assume the Nx 24 upgrade and its required compatibility updates are complete.
  The capabilities below were checked against Nx 24.1.1; verify them against
  the installed Nx 24 version when implementing.
- Nx 24 supports independent versions, per-project tags and changelogs,
  conventional commits, and dependent updates. `version.updateDependents` is
  `always` by default, including across release groups and project filters.
- A commit's affected projects are determined from changed files and the project
  graph, not by scope alone. With the default `useCommitScope: true`, an
  unscoped or matching-scoped commit can apply its full bump; another scope
  normally produces a patch for affected projects. Turning it off applies the
  full bump based on affected files instead. Test the chosen policy carefully
  for shared files, multiple projects, and transitive dependents.
- Independent releases have project tags, not a single Nx workspace version.
  The deployment tag and deployment record therefore need separate orchestration.
- Nx has Docker release integration, but its documented end-to-end Docker flow
  builds and pushes images during release. Keep image build and deployment in
  the tag-triggered pipeline rather than adopting that flow by default.

## Implementation

### 1. Establish a baseline

1. Record the project graph and lint, test, and build results for the upgraded
   workspace.
2. Confirm that the graph identifies domain entry-point imports and
   all direct and transitive app dependencies. Do not start release automation
   until the graph and existing builds are reliable.

### 2. Configure independent component releases

1. Select the releaseable Nx projects explicitly; exclude e2e and tooling
   projects unless they need releases. Assign unique package names, initial
   versions, and a `package.json` to each selected project. Keep the existing
   source-based domain entry points and mark internal packages private as
   appropriate; package metadata alone must not change runtime resolution.
2. Configure `release.projectsRelationship: "independent"`,
   `release.version.conventionalCommits: true`,
   `release.version.updateDependents: "always"`,
   `release.changelog.projectChangelogs: true`, and an Nx 24
   `release.releaseTag.pattern`, for example `component/{projectName}/{version}`.
   Remove the existing `preVersionCommand` build. Use a single release group
   initially; introduce additional groups only if their policies differ.
3. Define commit scopes using Nx project names, including the actual names
   `orders-domain` and `customers-domain`. Decide how unscoped commits,
   multi-project changes, non-releaseable projects, shared workspace files,
   breaking changes, and dependency-only bumps should behave. Enforce the
   selected convention in CI and validate it with real commit histories.
4. Validate that Nx's graph-based affectedness and dependent updates produce
   the intended patch for dependency-only app changes, including imports through
   TypeScript path aliases. If they do not, address graph or versioning
   integration explicitly rather than assuming `package.json` alone is enough.

### 3. Create release metadata

1. Establish initial versions and tags; rehearse the first release with
   `bun nx release --first-release --skip-publish --dry-run`. Rehearse a
   subsequent release without `--first-release` against those baseline tags.
2. Run Nx Release with `--skip-publish` to update manifests and project
   changelogs and create the release commit and component tags. Ensure no build
   or package publish is performed in this phase.
3. Add a separate, unique `deployment/<release-id>` tag to the same release
   commit. Serialize release runs and define collision, no-change, partial
   failure, and retry handling; never silently move an existing release tag.
   If custom orchestration is necessary, Nx's `nx/release` programmatic API
   exposes version and changelog phases without invoking publishing.
4. Push the release commit and component tags before pushing the deployment tag
   separately. GitHub does not generate tag push events when more than three
   tags are pushed at once. For a tag pushed by a workflow, use appropriately
   scoped GitHub App credentials or a PAT: a push made with `GITHUB_TOKEN` does
   not trigger another push workflow.

### 4. Build and deploy the stack

1. Trigger the deployment pipeline only on `deployment/**`, check out the exact
   tagged commit, and verify the release commit and component versions. Build
   and push frontend and backend images from that commit.
2. Produce an immutable deployment record after image publication, keyed by the
   deployment tag and commit, containing all component versions and exact image
   digests. It cannot be part of the already-tagged commit because the digests
   do not exist yet. Persist it as a durable release artifact before deployment.
3. Deploy Compose using digest-pinned images and defined database and Redis
   persistence, health checks, and migration ordering. Record deployment success
   only after health checks pass.
4. Define safe retries, concurrent deployment prevention, rollback to a prior
   deployment record, and database migration/backup compatibility. A failed
   build or deployment must be visible and must not be reported as successful.

## Acceptance checks

- First and subsequent release dry runs produce the expected versions,
  changelogs, and component tags without building or publishing packages.
- A domain feature, fix, and breaking change each produce the agreed bump;
  dependency-only direct and transitive app bumps are patches, while unrelated
  apps remain unchanged. Test scoped, unscoped, multi-project, shared-file, and
  filtered-release cases.
- The deployment tag points to the release commit, triggers exactly one pipeline
  after a multi-component release, and component tags alone do not deploy.
- The persisted deployment record identifies the tagged commit, every selected
  component version, and both actual image digests. Compose uses those digests.
- Exercise no-change releases, tag collisions, retries, deployment failure,
  health checks, persistent data, and rollback before production.

## References

- [Nx independent releases](https://nx.dev/docs/guides/nx-release/release-projects-independently)
- [Nx conventional commits](https://nx.dev/docs/guides/nx-release/automatically-version-with-conventional-commits)
- [Nx dependent updates](https://nx.dev/docs/guides/nx-release/update-dependents)
- [Nx release in CI](https://nx.dev/docs/guides/nx-release/publish-in-ci-cd)
- [Nx Docker releases](https://nx.dev/docs/kb/release-docker-images)
- [GitHub workflow triggering](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)
