`CLAUDE.md` is a symlink to this file, so Claude Code and Codex read the same rules. Edit `AGENTS.md`; keep `CLAUDE.md` a symlink, because a regular `CLAUDE.md` at the plugin root fails strict validation ([ADR 0001](./.agents/adr/0001-the-reference-repository-is-the-structural-default.md)).

When a structural choice is unclear, do what [mattpocock/skills](https://github.com/mattpocock/skills) (the **Reference repository**) does. Copy its structure and patterns, never its skill content. ADR 0001 records why, and every place this repo departs from it.

Skills are organized into group folders under `skills/`:

- `problem-solving/`: the six-step method (s1 to s6) and s2-grill-me
- `engineering/`: code work
- `misc/`: kept around but rarely used, not promoted
- `in-progress/`: public on purpose, feedback wanted, not shipped in the plugin
- `deprecated/`: no longer used

Create `misc/`, `in-progress/` or `deprecated/` only when the first skill moves into it. A skill's helper files stay beside its `SKILL.md`.

`problem-solving/` and `engineering/` are the **promoted** groups: the plugin ships exactly their skills. Each promoted skill is linked from the `## Reference` section of the top-level `README.md` and from its group `README.md` (one-line description, grouped into **User-invoked** and **Model-invoked**), listed in `.claude-plugin/plugin.json`'s `skills` array, and has a docs page at `docs/<group>/<skill-name>.md`. Skills in `misc/`, `in-progress/` and `deprecated/` appear in none of these (a promoted skill removed outright keeps its page, opening with a `> **Archived.**` notice). `npm run check-sync` enforces this, the invocation pairing below, and the `CLAUDE.md` symlink.

When you add, rename, or change the behaviour of a promoted skill, create or re-sync its docs page following [.agents/writing-docs.md](./.agents/writing-docs.md).

Every `SKILL.md` is either user-invoked (reachable only by the human) or model-invoked (model- or user-reachable). See [.agents/invocation.md](./.agents/invocation.md).

Install commands are copied verbatim from [.agents/install-block.md](./.agents/install-block.md). `.claude-plugin/marketplace.json` is the repo's own marketplace, and every plugin route installs from it. Run `claude plugin validate . --strict` after touching either manifest.

To (re)link every skill outside `deprecated/` and `misc/` into the local harness skill directories (`~/.claude/skills`, `~/.agents/skills`), run `scripts/link-skills.sh`. Each entry is a symlink into this repo, so a `git pull` keeps installed skills current; re-run the script after adding, removing, or renaming a skill.

No em-dashes in new prose (`SKILL.md` files, docs, `README.md`, ADRs, changesets, code comments). Where a sentence reaches for one, rewrite it with a comma, colon, period, parentheses, or a conjunction, whichever the sentence actually wants; never do a blind character substitution.

Every skill that dispatches a subagent says to start it with a fresh context window. Some harnesses (Codex, for one) fork the parent conversation by default, and a fork inherits the parent's context, which is what the subagent was meant to escape.

ADRs live in `.agents/adr/`, numbered in order. Record a new decision there; never start a second ADR folder. A **Verification record** names its install source, and only a **Managed install** from the GitHub marketplace counts as evidence of what users receive: a local-folder install copies uncommitted files.

Public, MIT. Never commit employer or client identifiers, internal hosts, ticket keys, or third-party transcripts. Private skills live outside this repo.

## Agent skills

### Issue tracker

GitHub Issues in `evanscastonguay/skills`. See `docs/agents/issue-tracker.md`.

### Triage labels

Canonical names, unchanged. See `docs/agents/triage-labels.md`.
