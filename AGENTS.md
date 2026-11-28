# Maintainer notes

This repository is a plugin root (Claude Code, Codex) and a plain skills source (skills CLI). Keep it that way:

- **One source per skill.** Each skill lives only in `skills/<name>/`. Every route (plugins, `npx skills`) reads those folders. Do not copy skills elsewhere in the repo.
- **package.json is the version source.** `npm run version` copies its version into `.claude-plugin/plugin.json`; `npm run check-plugin-version` checks that the two match.
- **Before committing, run** `npm run check-frontmatter` (CI runs it too).
- **Native check:** `claude plugin validate . --strict` must pass.
- **Releases** go through Changesets: add a changeset with each user-visible change (`npx changeset`), never edit the version by hand, never tag by hand. The Release workflow opens a "chore: version skills" pull request; merging it tags the release.
- **Adding or renaming a skill** means updating the table in `README.md`, then running `bash scripts/link-skills.sh` to link it locally.

Do not add:
- a root `CLAUDE.md`, because `claude plugin validate --strict` rejects it at a plugin root;
- a `skills` key in any manifest. Claude adds it to the default scan, but Cursor uses it instead of the default scan, so the two would disagree;
- hooks, MCP servers, agents or commands;
- `disable-model-invocation` or `allow_implicit_invocation: false`, because they change the agreed invocation policy;
- any step that edits a user's global instructions.
