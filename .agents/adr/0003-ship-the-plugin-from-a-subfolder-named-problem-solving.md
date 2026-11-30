# Ship the plugin from a subfolder named problem-solving

To be listed in Anthropic's **Plugin directory**, the plugin must not carry the repository's dev tooling. With the plugin at the repository root, the root `package.json` and `package-lock.json` would ship inside it, and the directory review holds any plugin whose dependencies install from a lockfile, since Claude Code would install those packages for every user. So from 0.5.0 the shipped files (`.claude-plugin/plugin.json` and `skills/`) live in `plugins/problem-solving/`, the repository-level `.claude-plugin/marketplace.json` points at that folder, and the tooling (package files, changesets, checks, the `CLAUDE.md` symlink) stays at the root, outside the plugin.

In the same release the plugin is renamed from `evanscastonguay-skills` to `problem-solving`, so a person searching a **Plugin directory** or **Skill index** sees what it does. Directory names must be unique; if `problem-solving` is taken at submission, the fallback is `six-step-problem-solving`. The **Marketplace** keeps its name, `evanscastonguay`. The rename breaks existing installs, which is accepted while the collection is pre-1.0 and has few users; the changeset tells them how to reinstall.

## Considered options

- **Move the dev tooling into a subfolder instead.** Rejected: Changesets expects the versioned package at the root.
- **Delete only the lockfile.** Rejected: it breaks `npm ci` in CI, and whether `package.json` alone also triggers the hold is unverified.
- **Keep the name `evanscastonguay-skills`.** Rejected: an owner's name tells a searcher nothing, and renaming after the first listing would also orphan the listing.
