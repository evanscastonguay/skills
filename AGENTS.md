# Maintainer notes

This repository is a plugin root (Claude Code, Codex) and a plain skills source (skills CLI). Keep it that way:

- **One source per skill.** Each skill lives only in `skills/<group>/<name>/` (groups: `problem-solving`, `engineering`, `productivity`). Every route (plugins, `npx skills`) reads those folders. Do not copy skills elsewhere in the repo.
- **package.json is the version source.** `npm run version` copies its version into `.claude-plugin/plugin.json`; `npm run check-plugin-version` checks that the two match.
- **Before committing, run** `npm run check-frontmatter` (CI runs it too).
- **Invocation.** User-invoked skills (s1 to s6, s2-grill-me, handoff) set `disable-model-invocation: true` and carry `policy.allow_implicit_invocation: false` in `agents/openai.yaml`. Model-invoked skills (tdd, fog, ubiquitous-language) carry `agents/openai.yaml` with `interface` only. Every skill has an `agents/openai.yaml`.
- **Native check:** `claude plugin validate . --strict` must pass.
- **Releases** go through Changesets: add a changeset with each user-visible change (`npx changeset`), never edit the version by hand, never tag by hand. The Release workflow opens a "chore: version skills" pull request; merging it tags the release.
- **Adding or renaming a skill** means updating the table in `README.md`, the group's `README.md` (under User-invoked or Model-invoked) and the `skills` array in `.claude-plugin/plugin.json`, then running `bash scripts/link-skills.sh` to link it locally.

Do not add:
- a root `CLAUDE.md`, because `claude plugin validate --strict` rejects it at a plugin root;
- hooks, MCP servers, agents or commands;
- any step that edits a user's global instructions.
