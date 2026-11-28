# Maintainer notes

This repository is a plugin root (Claude Code, Codex, Agent Plugins) and a plain skills source (skills CLI). Keep it that way:

- **One source per skill.** Each skill lives only in `skills/<name>/`. Every route (plugins, `npx skills`, editions) reads those folders. Do not copy skills elsewhere in the repo.
- **package.json is the only metadata and version source.** `plugin.json`, `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` are generated. After changing name, version, description, author, homepage, repository or license in `package.json`, run `npm run gen:manifests` and commit the results. Never edit those three files by hand.
- **Before committing, run** `npm test` and `npm run validate`. `validate` checks the exact eleven-skill inventory, name and description rules, that every link in a `SKILL.md` resolves to a file inside the same skill folder, no symlinks or stray files (such as `.DS_Store`) under `skills/`, the invocation policy, and that the manifests match `package.json`. `node scripts/gen-manifests.mjs --check` checks only the manifests.
- **Native check:** `claude plugin validate . --strict` must pass.
- **Adding or renaming a skill** means updating `EXPECTED_SKILLS` in `scripts/lib/skills.mjs`, the table in `README.md`, and the tests.

Do not add:
- a root `CLAUDE.md`, because `claude plugin validate --strict` rejects it at a plugin root;
- a `skills` key in any manifest. Claude adds it to the default scan, but Cursor uses it instead of the default scan, so the two would disagree;
- hooks, MCP servers, agents or commands;
- `disable-model-invocation` or `allow_implicit_invocation: false`, because they change the agreed invocation policy;
- any step that edits a user's global instructions.
