# skills

Evans Castonguay's conversation skills for coding agents and chat assistants: a six-step problem-solving method plus a few supporting skills. Each skill is one folder in a group under [`skills/`](skills/) with a `SKILL.md` and any files it needs. Installing adds skills only; it does not change your global instructions.

## The skills

| Skill | What it does |
| --- | --- |
| `s1-explore` | Step 1: understand a codebase or subject before changing anything. |
| `s2-clarify` | Step 2: ask targeted multiple-choice questions until the request is clear. |
| `s2-grill-me` | Interview you about a plan until every branch of the decision is settled. |
| `s3-define` | Step 3: write the problem statement, constraints and success criteria. |
| `s4-solutions` | Step 4: compare three distinct solutions and recommend the simplest. |
| `s5-plan` | Step 5: write a phased plan with risks, tests and a first action. |
| `s6-implement` | Step 6: small change, test, self-review, PR loop. |
| `tdd` | Test-driven development with a red-green loop. |
| `fog` | Rebuild a plain-language "you are here" page for a long session. |
| `handoff` | Compact the conversation into a handoff document for another agent. |
| `ubiquitous-language` | Extract a domain glossary and flag ambiguous terms. |

## Install

Pick one route per agent. Each is an alternative way to get the same eleven skills; installing through two routes gives you duplicates. Details, scopes and removal are in [docs/install.md](docs/install.md). The commands that install from GitHub (`evanscastonguay/skills`) are verified only after the first release; until then that verification is pending.

- **Claude Code plugin**: `/plugin marketplace add evanscastonguay/skills`, then `/plugin install evanscastonguay-skills@evanscastonguay`. Skills are invoked as `/evanscastonguay-skills:s3-define` and so on.
- **Codex plugin** (CLI and desktop app): `codex plugin marketplace add evanscastonguay/skills`, then `codex plugin add evanscastonguay-skills@evanscastonguay`.
- **Editable skills** (Cursor, Codex, Claude Code and other agents): `npx skills@latest add evanscastonguay/skills -s '*' -a <agent>` (for example `-a cursor`) copies the skill folders into your project, where you can edit them. Cursor and the Codex IDE extension are documented targets but have not been tested with this collection.

Updating and removing, per route: [docs/lifecycle.md](docs/lifecycle.md). If you used the old `release.sh` of agentic-problem-solving, follow [docs/migration.md](docs/migration.md) first so you do not end up with two copies. Release downloads (upload bundles, chat editions, plugin ZIP) are on the [releases page](https://github.com/evanscastonguay/skills/releases) and described in [docs/editions.md](docs/editions.md); the changes in each version are in [CHANGELOG.md](CHANGELOG.md).

[docs/optional-global-rules.md](docs/optional-global-rules.md) has a short always-on rule set you can copy into your own instructions by hand, if you want it.

## License

MIT, see [LICENSE](LICENSE). Some skills are adapted from [mattpocock/skills](https://github.com/mattpocock/skills); see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
