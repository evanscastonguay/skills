# Personal Conversation Skills

A personal collection of reusable conversation methods for coding agents.

## Language

**Conversation skill**:
A reusable set of instructions for guiding an assistant through a particular kind of conversation or task in a coding agent.
_Avoid_: Coding-only skill

**Skill collection**:
The full set of the owner's published **Conversation skills**: the **Six-step method** and its step variants, such as the grilling interview for step 2. It depends on no outside collection.
_Avoid_: Six-step method when referring to the entire collection

**Six-step method**:
The ordered explore, clarify, define, compare solutions, plan, and implement sequence within the **Skill collection**.
_Avoid_: The entire skill collection

**Step variant**:
A skill that performs one step of the **Six-step method** in a different way than the step's main skill, suited to a different kind of problem.
_Avoid_: Extra step, seventh step

**Reference repository**:
Matt Pocock's public skills repository, the model for this repository's structure, conventions and distribution. When a structural choice is unclear, its decision is the default. It is never a source of skill content. Its plugin may be used as a tool when working on this repository; no skill here requires it.
_Avoid_: Upstream, dependency

**User-invoked skill**:
A **Conversation skill** that runs only when the person types its name; the assistant never starts it on its own.
_Avoid_: Manual skill, command

**Model-invoked skill**:
A **Conversation skill** the assistant may start on its own when the task fits, as well as when the person types its name.
_Avoid_: Automatic skill, auto skill

**Managed install**:
An install that a client owns and can update from its source, such as a Claude Code or Codex plugin installed from a marketplace.
_Avoid_: Snapshot install

**Snapshot install**:
A copy of one version that never updates itself, such as a skill folder copied by hand or a v0.1 release download. The user replaces or removes it by hand.
_Avoid_: Subscription

**Verification record**:
A written claim that something was checked against a real client, kept in an ADR, docs page, issue or PR, such as the findings in ADR 0001. It names the install it was checked on.
_Avoid_: Test result, proof
