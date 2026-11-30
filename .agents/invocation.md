# Who can start a skill

Each skill declares who may start it, once per place an agent looks, the same way in all of them:

| | User-invoked | Model-invoked |
| --- | --- | --- |
| Who can start it | Only the person, by typing its name (`/name` in Claude Code, `$name` in Codex, `@name` in ChatGPT) | The person, or the agent when a task fits |
| `SKILL.md` frontmatter (Claude Code, Cursor, Copilot, Qwen) | `disable-model-invocation: true` | no such key |
| `agents/openai.yaml` (Codex) | `policy.allow_implicit_invocation: false` | no `policy` block |
| `description` (every agent, including those that read neither flag) | One plain summary line for a person scanning the list, ending "Load only when the user names <name>; never pick it from the task alone." | Say when to use it ("Use when the user wants…") |

Every skill here is user-invoked. Each step changes the course of the work (an interview, a plan file, a branch), so it runs only when asked. Make a skill model-invoked only if the agent starting it unprompted would help more than surprise.

The description clause is the only signal for agents such as OpenCode, Goose, Gemini CLI and ChatGPT, which ignore both flags. In OpenCode an instruction-only description stopped every unprompted load on a plain task, though not every load when the prompt itself invited skills ([experiments](./research/local-install-experiments.md), E3); the shipped wording, which keeps the summary line, is untested. So the README also tells people to turn automatic use off where the agent allows it.

`agents/openai.yaml` sits beside every `SKILL.md`, user-invoked or not. Besides the policy, it carries the Codex picker's `interface.display_name` and `interface.short_description`.

## Skills that mention other skills

A user-invoked skill cannot be started by another skill, in any harness. So a step never calls another step. When one step needs another first, tell the person: "if there is no plan yet, ask the user to run `s5-plan`".

Inside a shipped skill, name a sibling by its bare name (`s2-clarify`), never with a `/`, `$` or `@`: the same file runs in agents that start skills each their own way, and `npm run check` fails on a slash.

A shipped skill never depends on a skill outside this repository. If a step needs a discipline (testing, reviewing, interviewing), the step spells it out itself.

Lists meant for a person to choose from (READMEs, docs pages) may show Claude Code's `/name` form, as long as they say it is Claude Code's.
