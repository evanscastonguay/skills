# The Reference repository is the structural default, never a content source

This repository follows the **Reference repository**, [mattpocock/skills](https://github.com/mattpocock/skills) (examined at version 1.3.2), for structure, conventions, distribution and lifecycle. When a structural choice is unclear, its decision is the default, so a new question needs no new debate: look up what it does and copy the pattern.

It never supplies skill content. No skill, wording or workflow is imported from it, and nothing here depends on its plugin. The one skill it inspired that remains, s2-grill-me, is this collection's own copy, credited in [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md); the copies of tdd, handoff and ubiquitous-language were removed by [ADR 0003](./0003-narrow-to-the-problem-solving-method.md). Its plugin may be used as a tool when working on this repository. Its public-contributor files (scope bar, contributing guide, out-of-scope records, issue templates, label automation) and its router skill are not copied.

Where this repository departs from the Reference repository, the departure is forced by a verified finding and recorded below. Checking an inherited claim is how a departure gets earned: a claim that fails verification is dropped, and one that holds is recorded here while the Reference repository's choice is kept as far as the finding allows.

## Findings

### A root `CLAUDE.md` fails strict validation (true)

The earlier maintainer notes said a root `CLAUDE.md` makes `claude plugin validate --strict` fail. Verified on Claude Code 2.1.332, 2026-11-28:

- A regular file `CLAUDE.md` at the plugin root gives the warning "CLAUDE.md at the plugin root is not loaded as project context", and `--strict` turns it into a failure (exit 1). The Reference repository's own checkout fails the same way on this version.
- A `CLAUDE.md` that is a symlink is not flagged: `--strict` passes (exit 0).
- `AGENTS.md` is not flagged.

The Reference repository keeps the rules in `CLAUDE.md` with `AGENTS.md` as a symlink to it, so Claude Code and Codex read one file. This repository keeps both names and flips the direction: the rules live in `AGENTS.md`, and `CLAUDE.md` is a symlink to it. Both agents still read the same text, and strict validation passes. If a later Claude Code version flags symlinks too, revisit this record.

### An explicit `skills` list breaks Cursor (does not apply)

The earlier maintainer notes said a `skills` key in a manifest makes Cursor and Claude Code disagree, because Claude adds it to the default scan while Cursor uses it instead. The claim cited no source and no Cursor plugin install was ever tested.

Cursor's [plugins reference](https://cursor.com/docs/reference/plugins) (read 2026-11-28) confirms the replace half: a manifest `skills` field replaces folder discovery. But Cursor reads `.cursor-plugin/plugin.json` or a root Agent Plugins `plugin.json`, and does not mention `.claude-plugin/plugin.json`. The root `plugin.json` was removed with the custom build, so the `skills` array now lives only where Cursor does not look. And a list that names every skill gives the same set whether it replaces or adds. The Reference repository's choice, an explicit list of every promoted skill in `.claude-plugin/plugin.json`, stands.

Cursor's docs describe default discovery as subfolders of `skills/` holding a `SKILL.md`, without saying it recurses, so a Cursor plugin might miss the grouped `skills/<group>/<name>/` layout. Cursor plugin installs stay unsupported; Cursor uses the skills CLI, which copies skill folders flat. No Cursor client was run for this record.

## Other departures

These need no verified finding, because they follow from what this repository is rather than from a disputed claim.

- **No `scripts/list-skills.sh`.** The Reference repository ships it, but none of its rules or workflows call it, and `find skills -name SKILL.md` does the same job. It returns when a rule or workflow here needs it.
- **A `docs/agents/issue-tracker.md` page.** The Reference repository documents only its triage labels. This repository keeps a tracker page because the Reference repository's issue skills (`to-tickets`, `triage`, `wayfinder`) need it when its plugin is used on this repository, and it records that issues stay free of private identifiers.
- **A sync check in CI (`scripts/check-sync.mjs`).** The Reference repository states its README, manifest, docs-page and invocation rules in its `CLAUDE.md` only: at commit `bbadaa6` (version 1.3.2, read 2026-11-28), its `check.yml` workflow runs only the frontmatter check, and its other scripts sync the plugin version or link skills locally, so none of them compares the promoted skills against the README, manifest, docs pages or invocation settings. Here those rules were also prose only and nothing enforced them, as the retro on #7 found. A script now checks them beside the frontmatter check, so a skill added without its README entry, docs page or Codex policy fails in CI rather than at install.
- **A Talks section in `README.md`.** The Reference repository has none. The six-step method is taught in talks and training guides, and the README points to the repository that holds them.
