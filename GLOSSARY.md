# Problem-solving skills

A self-contained collection of skills that walk a coding agent through the six-step problem-solving method.

## Language

**Six-step method**:
The ordered explore, clarify, define, compare solutions, plan and implement sequence, one skill per step. It applies to research, writing, strategy and decisions as well as code.
_Avoid_: Workflow, pipeline

**Chain step**:
One of the six skills `s1-explore` to `s6-implement`, each the main skill for its step.
_Avoid_: Stage, phase (a phase is part of a plan written by `s5-plan`)

**Step variant**:
A skill that performs one step of the **Six-step method** in a different way than the step's **Chain step**, suited to a different kind of problem, such as `s2-grill-me` for step 2.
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
