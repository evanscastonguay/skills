`CLAUDE.md` is a symlink to this file, so Claude Code and Codex read the same rules. Edit `AGENTS.md`; keep `CLAUDE.md` a symlink, because a regular `CLAUDE.md` at the plugin root fails strict validation ([ADR 0001](./.agents/adr/0001-the-reference-repository-is-the-structural-default.md)).

When a structural choice is unclear, do what [mattpocock/skills](https://github.com/mattpocock/skills) (the **Reference repository**) does. Copy its structure and patterns, never its skill content. ADR 0001 records why, and every place this repo departs from it.

Skills are organized into group folders under `skills/`:

- `problem-solving/`: the six-step method (s1 to s6) and s2-grill-me
- `misc/`: kept around but rarely used, not promoted
- `in-progress/`: public on purpose, feedback wanted, not shipped in the plugin
- `deprecated/`: no longer used

Create `misc/`, `in-progress/` or `deprecated/` only when the first skill moves into it. A skill's helper files stay beside its `SKILL.md`.

`problem-solving/` is the only **promoted** group: the plugin ships exactly its skills.

Each group folder, including `misc/` and `in-progress/`, has a `README.md` that lists every skill in the group with a one-line description, the skill name linked to its `SKILL.md`. Each skill entry in the top-level `README.md` also links the skill name to its `SKILL.md`. The promoted groups' `README.md`s and the top-level `README.md` group entries into **User-invoked** and **Model-invoked**; non-promoted group `README.md`s use a flat list.

Promoted skills have a human-facing docs page at `docs/<group>/<skill-name>.md`. When you add, rename, or change the behaviour of a promoted skill, create or re-sync its docs page following [.agents/writing-docs.md](./.agents/writing-docs.md). Skills in `misc/`, `in-progress/` and `deprecated/` get **no** docs page.

`npm run check-sync` enforces the rules below, and none of the rules above:

- Promoted set: every promoted skill, and no other, is in the `## Reference` section of the top-level `README.md`, its group `README.md`, `.claude-plugin/plugin.json`'s `skills` array, and `docs/<group>/`. A page whose skill was removed outright stays if it opens, after its H1, with a `> **Archived.**` notice.
- Non-promoted skills (`misc/`, `in-progress/`, `deprecated/`) are linked nowhere in the top-level `README.md` and are not in `plugin.json`.
- Invocation pairing: every skill has `agents/openai.yaml`, and its invocation is declared the same way in both files (see below).
- `CLAUDE.md` is a symlink to `AGENTS.md`.

Every `SKILL.md` is either user-invoked (`disable-model-invocation: true` plus `policy.allow_implicit_invocation: false` in `agents/openai.yaml`, reachable only by the human) or model-invoked (model- or user-reachable). See [.agents/invocation.md](./.agents/invocation.md).

Install commands are copied verbatim from [.agents/install-block.md](./.agents/install-block.md). `.claude-plugin/marketplace.json` is the repo's own marketplace, and every plugin route installs from it. Run `claude plugin validate . --strict` after touching either manifest.

To (re)link every skill outside `deprecated/` and `misc/` into the local harness skill directories (`~/.claude/skills`, `~/.agents/skills`), run `scripts/link-skills.sh`. Each entry is a symlink into this repo, so a `git pull` keeps installed skills current; re-run the script after adding, removing, or renaming a skill.

No em-dashes in new prose (`SKILL.md` files, docs, `README.md`, ADRs, changesets, code comments). Where a sentence reaches for one, rewrite it with a comma, colon, period, parentheses, or a conjunction, whichever the sentence actually wants; never do a blind character substitution.

Every skill that dispatches a subagent says to start it with a fresh context window. Some harnesses (Codex, for one) fork the parent conversation by default, and a fork inherits the parent's context, which is what the subagent was meant to escape.

ADRs live in `.agents/adr/`, numbered in order. Record a new decision there; never start a second ADR folder. A **Verification record** names its install source, and only a **Managed install** from the GitHub marketplace counts as evidence of what users receive: a local-folder install copies uncommitted files.

This repo ships only the problem-solving method ([ADR 0003](./.agents/adr/0003-narrow-to-the-problem-solving-method.md)). A general-purpose skill does not belong here: use the Reference repository's plugin as a tool while working on this repo, and keep private skills outside it.

Public, MIT. Never commit employer or client identifiers, internal hosts, ticket keys, or third-party transcripts.

## Agent skills

These pages configure the Reference repository's plugin (its issue and triage skills) for work on this repo. They were written by its `setup-matt-pocock-skills`.

### Issue tracker

GitHub Issues in `evanscastonguay/skills`. See `docs/agents/issue-tracker.md`.

### Triage labels

Canonical names, unchanged. See `docs/agents/triage-labels.md`.
