# Problem-solving skills

A self-contained collection of skills that walk a coding agent through the six-step problem-solving method.

## Language

**Six-step method**:
The ordered explore, clarify, define, compare solutions, plan and implement sequence, one skill per step. It applies to research, writing, strategy and decisions as well as code.
_Avoid_: Workflow, pipeline, problem resolution

**Source**:
The spec, ticket, plan or other material the person supplies to a step, as a file, a link or text pasted into the chat. A step reads it when there is one and never requires it.
_Avoid_: Input document, artifact

**Plan file**:
The one file the method writes. `s5-plan` creates it with the problem statement, success criteria, chosen solution and phases; `s6-implement` records progress in it.
_Avoid_: Spec, save point

**Chain step**:
One of the six skills `s1-explore` to `s6-implement`, each the main skill for its step.
_Avoid_: Stage, phase (a phase is part of a plan written by `s5-plan`)

**Step variant**:
A skill that performs one step of the **Six-step method** in a different way than the step's **Chain step**, suited to a different kind of problem, such as `s2-interview` for step 2.
_Avoid_: Extra step, seventh step

**User-invoked skill**:
A skill that runs only when the person types its name; the agent never starts it on its own. Every skill here is one.
_Avoid_: Manual skill, command

**Model-invoked skill**:
A skill the agent may start on its own when the task fits, as well as when the person types its name.
_Avoid_: Automatic skill, auto skill

**Verification record**:
A written claim that something was checked against a real client, kept in an ADR, docs page, issue or PR. It names the client, its version and the install it was checked on.
_Avoid_: Test result, proof

**Marketplace**:
This repository's own catalog of its plugin, which a person adds by name to their agent before installing. Being in it makes the plugin installable, not findable.
_Avoid_: Store, plugin directory

**Plugin directory**:
A vendor's curated catalog of plugins, searchable from inside its agents. A plugin enters it only by submission and review. Two matter here: the **Anthropic directory** (Claude Code and the Claude apps) and the **OpenAI directory** (ChatGPT and Codex share one).
_Avoid_: Marketplace, store

**Skill index**:
A third-party site or list that people search to find skills, such as skills.sh or a community list. Each has its own way of adding a collection.
_Avoid_: Marketplace, registry
