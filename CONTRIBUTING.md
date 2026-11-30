# Contributing

This repository is one person's six-step problem-solving method, packaged as the `problem-solving` plugin. Reports from real sessions are what improve it most.

## Where each request goes

| You have | Go to |
| --- | --- |
| A step that did the wrong thing | [Bug issue](https://github.com/evanscastonguay/skills/issues/new?template=bug.yml) |
| A change to an existing step | [Idea issue](https://github.com/evanscastonguay/skills/issues/new?template=idea.yml) |
| An install or update problem | [Bug issue](https://github.com/evanscastonguay/skills/issues/new?template=bug.yml), with your agent and its version |

## The bar for a change

A change stays open when it clears both parts:

1. **Observed failure.** It describes a real session: what you typed, what the step did, what you expected. "It would be better if" without a session behind it does not clear this part.
2. **Fits the collection.** The collection is the six steps and their step variants, each standing alone beside other skill collections ([AGENTS.md](./AGENTS.md), [ADR 0002](./.agents/adr/0002-coexist-with-other-skill-collections.md)). A general-purpose skill, an issue-tracker workflow, or a tweak for one person's setup belongs in your own `CLAUDE.md` / `AGENTS.md`, or in an editable copy from `npx skills@latest add`.

## Issues written with an agent

You post the issue, so you own it:

- One problem per issue.
- Short: if it does not fit on one screen, cut it.
- Steps to reproduce come before any analysis.
- Describe the problem, not a rewritten `SKILL.md`; the fix is designed here.

## Pull requests

Open an issue first, and wait for it to be accepted. A PR then follows the rules in [AGENTS.md](./AGENTS.md), passes `npm run check` and `npm test`, and carries a changeset (`npx changeset`) if a user would notice it.
