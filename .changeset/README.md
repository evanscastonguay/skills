# Changesets

Each change that users should see gets a changeset: run `npx changeset`, pick patch, minor or major, and write one line for the changelog. Commit the generated file with the change.

On `main`, the Release workflow turns pending changesets into a "Version Packages" pull request. Merging it releases the new version. See [docs/releasing.md](../docs/releasing.md).
