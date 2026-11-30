# Who can start a skill

Each skill declares who may start it, and declares it twice, once per harness, the same way in both:

| | User-invoked | Model-invoked |
| --- | --- | --- |
| Who can start it | Only the person, by typing `/<name>` | The person, or the agent when a task fits |
| `SKILL.md` frontmatter (Claude Code) | `disable-model-invocation: true` | no such key |
| `agents/openai.yaml` (Codex) | `policy.allow_implicit_invocation: false` | no `policy` block |
| `description` is written for | A person scanning the slash-command list: one plain summary line | The agent deciding whether to start it: say when to use it ("Use when the user wants…") |

Every skill here is user-invoked. Each step changes the course of the work (an interview, a plan file, a branch), so it runs only when asked. Make a skill model-invoked only if the agent starting it unprompted would help more than surprise.

`agents/openai.yaml` sits beside every `SKILL.md`, user-invoked or not. Besides the policy, it carries the Codex picker's `interface.display_name` and `interface.short_description`.

## Skills that mention other skills

A user-invoked skill cannot be started by another skill, in either harness. So a step never calls another step. When one step needs another first, tell the person: "if there is no plan yet, ask the user to run `/s5-plan`".

A shipped skill never depends on a skill outside this repository. If a step needs a discipline (testing, reviewing, interviewing), the step spells it out itself.

Lists meant for a person to choose from (group `README.md`s, docs pages) name skills as `/name` labels; they start nothing.
