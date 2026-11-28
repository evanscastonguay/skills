# Releasing

`package.json` holds the only version. [Changesets](https://github.com/changesets/changesets) bumps it, and `.github/workflows/release.yml` publishes it. Nobody tags or uploads by hand.

## Flow

1. **Changeset.** With a change that users should see, run `npx changeset`, choose patch, minor or major, and write one line for the changelog. Commit the file in `.changeset/` with the change.
2. **Version Packages PR.** On every push to `main` the Release workflow runs [changesets/action](https://github.com/changesets/action) (pinned to v1.9.0). While changesets are pending, it opens or updates a pull request named "Version Packages". That PR runs `npm run version:packages`, which:
   - consumes the changesets;
   - bumps `package.json` and `package-lock.json`;
   - writes the new `CHANGELOG.md` section;
   - regenerates the three manifests.
3. **Merge.** Merging that PR leaves no pending changesets, so the action runs `node scripts/release.mjs` in the same job. The script:
   1. builds `dist/` and checks it (`npm run check:dist`);
   2. pushes tag `v<version>` at the merged commit if it is missing;
   3. creates a draft release with the `CHANGELOG.md` section as notes if the release is missing;
   4. uploads every missing or different asset with `--clobber`;
   5. publishes the draft.

The release assets are the 23 editions from `dist/` plus a `SHA256SUMS` that lists them by file name. GitHub stores assets flat, so the release `SHA256SUMS` lists file names without the `skills/` and `chat/` folders; check downloads with `shasum -a 256 -c SHA256SUMS`.

`release.mjs` is idempotent:
- On a complete release it does nothing and exits 0. That is also what happens on a push to `main` that carries no version bump. If the tag points at an earlier commit, the script checks only that the release is complete; it never replaces assets with a build of a different commit.
- Any `git` or `gh` failure, such as authentication or permissions, exits non-zero and fails the job. Nothing is skipped silently.
- The script never prints `New tag:`. changesets/action reads that line as an npm publish, so printing it would trigger the action's own tags and releases. The workflow also sets `createGithubReleases: false`.

Tags and releases created with `GITHUB_TOKEN` do not start other workflows. That is why the build, tag, release and upload all run in this one job, not in a tag-triggered workflow.

## Retry

If a run fails partway, for example during an upload, open Actions, select Release, choose "Run workflow" (`workflow_dispatch`), and pick `main`. The script picks up where it stopped: it fills in missing assets and publishes the draft.

If `main` has moved past the release commit and the release is still incomplete, the script stops and says so. In that case, run the workflow from the tag `v<version>` instead of `main`.

A published release that GitHub marks immutable cannot take new assets. In that case, the script fails and names the missing ones. Release a new patch version instead.

## Repository settings (one-time)

In Settings → Actions → General → Workflow permissions:

- **Read and write permissions.** Alternatively, keep the default read access: the workflow requests `contents: write` and `pull-requests: write` for its own job.
- **Allow GitHub Actions to create and approve pull requests.** Without this, the action cannot open the Version Packages PR.

## Checks on the Version Packages PR

The Version Packages PR is opened with `GITHUB_TOKEN`. A pull request created that way does not run `check.yml` like a normal PR. GitHub creates the run in an approval-required state, and someone with write access must click "Approve workflows to run" ([GitHub docs](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)). Other ways to get checks:
- close and reopen the PR yourself;
- push a commit to its branch yourself.

The Release workflow runs the tests, validation and manifest check again before it publishes, so an unchecked Version Packages PR cannot release a broken build.

## Locally

`npm run build && npm run check:dist` builds and inspects the same `dist/` without publishing. Do not run `scripts/release.mjs` locally: it pushes tags and creates releases.
