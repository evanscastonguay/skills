`CLAUDE.md` is a symlink to this file, so Claude Code and Codex read the same rules. Edit `AGENTS.md`; keep `CLAUDE.md` a symlink, because a regular `CLAUDE.md` at the plugin root fails `claude plugin validate --strict` ([ADR 0001](./.agents/adr/0001-a-self-contained-problem-solving-collection.md)).

This repo ships one thing: the six-step problem-solving method. Every shipped skill is self-contained: it names no other collection and works without any other skill installed. A general-purpose skill does not belong here.

Skills are organized into group folders under `skills/`:

- `problem-solving/`: the six steps (s1 to s6) and their step variants, such as s2-grill-me
- `misc/`: kept around but rarely used, not promoted
- `in-progress/`: public on purpose, feedback wanted, not shipped in the plugin
- `deprecated/`: no longer used

Create `misc/`, `in-progress/` or `deprecated/` only when the first skill moves into it. A skill's helper files stay beside its `SKILL.md`. `problem-solving/` is the only **promoted** group: the plugin ships exactly its skills.

Each group folder has a `README.md` listing every skill in the group with a one-line description, the name linked to its `SKILL.md`. The top-level `README.md` lists the promoted skills in its `## Reference` section the same way. Promoted listings are split into **User-invoked** and **Model-invoked**; other group `README.md`s use a flat list.

Promoted skills have a human-facing docs page at `docs/<group>/<skill-name>.md`. When you add, rename, or change the behaviour of a promoted skill, create or re-sync its page following [.agents/writing-docs.md](./.agents/writing-docs.md). When you remove a skill, delete its page; Git history keeps it.

Every `SKILL.md` is either user-invoked (`disable-model-invocation: true` plus `policy.allow_implicit_invocation: false` in `agents/openai.yaml`, reachable only by the human) or model-invoked (model- or user-reachable). See [.agents/invocation.md](./.agents/invocation.md).

`npm run check` enforces these rules, and CI runs it with `npm test` on every push and PR:

- Every `SKILL.md` has valid YAML frontmatter with a `name` and a `description`.
- Every promoted skill, and no other, is in the top-level `README.md` `## Reference` section, its group `README.md`, `.claude-plugin/plugin.json`'s `skills` array and `docs/<group>/`.
- Non-promoted skills are linked nowhere in the top-level `README.md` and are not in `plugin.json`.
- Every skill has `agents/openai.yaml`, and declares its invocation the same way there and in `SKILL.md`.
- `CLAUDE.md` is a symlink to `AGENTS.md`, and `plugin.json`'s version equals `package.json`'s.

Install commands are copied verbatim from [.agents/install-block.md](./.agents/install-block.md). `.claude-plugin/marketplace.json` is the repo's own marketplace, and every plugin route installs from it. Run `claude plugin validate . --strict` after touching either manifest.

Every user-visible change carries a changeset (`npx changeset`). The Release workflow turns pending changesets into a "chore: version skills" PR; merging it tags the release.

To (re)link every skill outside `deprecated/` and `misc/` into the local skill folders (`~/.claude/skills`, `~/.agents/skills`), run `scripts/link-skills.sh`. Each entry is a symlink into this repo, so a `git pull` keeps them current; re-run it after adding, removing, or renaming a skill.

No em-dashes in new prose (`SKILL.md` files, docs, `README.md`, ADRs, changesets, code comments). Where a sentence reaches for one, rewrite it with a comma, colon, period, parentheses, or a conjunction; never do a blind character substitution.

Every skill that dispatches a subagent says to start it with a fresh context window, because some harnesses fork the parent conversation by default and the fork inherits the context the subagent was meant to escape.

ADRs live in `.agents/adr/`, numbered in order. A **Verification record** names the client, version and install source it was checked on; only an install from the GitHub marketplace shows what users receive, because a local-folder install copies uncommitted files.

Public, MIT. Never commit employer or client identifiers, internal hosts, ticket keys, or third-party transcripts. Issues live in GitHub Issues on `evanscastonguay/skills`.
