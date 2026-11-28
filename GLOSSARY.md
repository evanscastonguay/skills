# Personal Conversation Skills

A personal collection of reusable conversation methods for coding agents and chat assistants.

## Language

**Conversation skill**:
A reusable set of instructions for guiding an assistant through a particular kind of conversation or task, in a coding agent or a browser chat.
_Avoid_: Coding-only skill

**Skill collection**:
The full set of personal **Conversation skills**, including the six-step method and supporting skills.
_Avoid_: Six-step method when referring to the entire collection

**Six-step method**:
The ordered explore, clarify, define, compare solutions, plan, and implement sequence within the **Skill collection**.
_Avoid_: The entire skill collection

**Edition**:
A generated delivery form of the **Skill collection** or of one **Conversation skill**, built from `skills/`. There are three: a **Chat edition**, an **Upload bundle**, and a **Plugin ZIP**.
_Avoid_: Version, release (an edition has a version; it is not one)

**Chat edition**:
One skill as a single pasteable Markdown file, with a capability frame and a license footer, for chats with no skill or plugin support.
_Avoid_: Prompt, export

**Upload bundle**:
One skill as a ZIP with `<name>/SKILL.md` at the top, its helper files and notices, for a client's skill upload. Also called a skill ZIP.
_Avoid_: Plugin ZIP

**Plugin ZIP**:
The whole plugin (manifests and every skill) as one ZIP, for a client's plugin upload or a session-only trial.
_Avoid_: Skill ZIP, upload bundle

**Snapshot install**:
A copy of one version that never updates itself, such as an uploaded **Upload bundle** or **Plugin ZIP**, or a pasted **Chat edition**. The user replaces or removes it by hand.
_Avoid_: Subscription

**Managed install**:
An install that a client owns and can update from its source, such as a Claude Code or Codex plugin installed from a marketplace.
_Avoid_: Snapshot install
