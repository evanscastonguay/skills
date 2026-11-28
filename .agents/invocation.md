# Model-invoked vs user-invoked

Every `SKILL.md` in this repo is a skill. The one axis that splits them is **invocation**, who can reach it:

- **User-invoked**: reachable **only by the human typing its name**. Set `disable-model-invocation: true` in the frontmatter (Claude Code) and `policy.allow_implicit_invocation: false` in `agents/openai.yaml` (Codex). The `description` is **human-facing**: a one-line summary read by a person browsing slash commands. Strip trigger lists ("Use when the user says…").
- **Model-invoked**: reachable by **model or user**. The default: omit `disable-model-invocation` and the `policy` block from `agents/openai.yaml`. The `description` is **model-facing** and keeps rich trigger phrasing ("Use when the user wants…, mentions…, asks for…") so auto-invocation fires. The test for whether a skill should stay model-invoked: _could the model usefully reach for this autonomously?_

Each harness keeps a user-invoked skill out of the model's reach in its own way, so only the human can fire it: no other skill can. A user-invoked skill may invoke model-invoked skills, but never another user-invoked one.

Every skill also carries an `agents/openai.yaml` beside its `SKILL.md`. It holds Codex UI metadata: `interface.display_name` and `interface.short_description` for the skill picker, and, for user-invoked skills, the `policy.allow_implicit_invocation: false` that pairs with `disable-model-invocation`. Keep the two in sync: a skill is user-invoked in both harnesses or neither.

Group `README.md`s and the top-level `README.md` list entries under **User-invoked** and **Model-invoked**.

## Dependencies between them

Write a dependency as an explicit instruction to **call the Skill tool** with the named skill (`Call the Skill tool with "tdd"`). Avoid deep `../other-skill/FILE.md` cross-references and bare `/skill` mentions left for the model to interpret. Naming the tool is what gets it fired: most harnesses expose skill invocation as a tool the model calls. Dropping the leading `/` keeps the instruction harness-neutral. Shared reference material lives inside the skill that owns it; other skills reach it by calling the Skill tool with that skill.

This covers **operative** instructions: a skill's own steps telling the agent to run another skill now. Prose that only names skills for a human to pick from (group `README.md`s, docs pages) invokes nothing, so it keeps `/skill`-style names as plain labels.

The Skill tool takes one skill per call. A step that needs two skills is two calls: say so (`Call the Skill tool twice, for "tdd" and "ubiquitous-language"`).

The convention holds only when the named skill is **model-invoked**. A user-invoked skill is out of reach of every other skill, including through the Skill tool. When a step's precondition is a user-invoked skill (for example `s5-plan` before `s6-implement`), phrase it as an instruction for the human: "tell the user to run `/s5-plan`", never as a Skill tool call.

## Passive vs active domain work

Merely _reading_ `GLOSSARY.md` for vocabulary is a one-line prose pointer, not the `ubiquitous-language` skill. Only the active work of extracting terms, flagging ambiguities and proposing canonical names is `ubiquitous-language`.
