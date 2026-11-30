# Publishing to plugin directories and skill indexes

How the plugin gets found by people who do not already know this repository. Being in our own **Marketplace** makes it installable; being in a **Plugin directory** or a **Skill index** makes it findable. Every submission is public and made from the maintainer's own accounts, so an agent prepares and the maintainer submits.

Requirements below were read on 2026-11-30. Re-read the source before relying on one that matters, and update this file when it changes. How each agent and chat app installs is in [research/coding-agents.md](./research/coding-agents.md) and [research/web-chats.md](./research/web-chats.md).

## Anthropic directory

- **Route**: manual submission at <https://claude.ai/directory/manage>, then Submit new, then Plugin bundle, repo `evanscastonguay/skills`, path `plugins/problem-solving`. Listed plugins appear on claude.ai and claude.com/marketplace and reach Claude Code as `<name>@synced`. The `claude-plugins-official` marketplace takes no submissions; it is partner-only. Sources: [submit](https://claude.com/docs/plugins/submit), [publish](https://code.claude.com/docs/en/plugins/publish.md).
- **Account**: a paid Claude plan, the GitHub account connected on claude.ai, and push access to this repo. Source: [directory publish](https://claude.com/docs/directory/publish.md).
- **Gates that block submission**: a README of at least 40 words outside code blocks; a LICENSE file or `license` field; a lowercase kebab-case name of at most 64 characters that is not taken. Source: [pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist.md). A name made of generic words may be held for review as "may be confused with an existing listing" ([web chats](./research/web-chats.md)).
- **Contents**: no OS metadata files, symlinks or submodules in the plugin; files under 256 KiB; no dependencies installed from a lockfile (a policy hold). `npm run check` enforces all but the size limit ([ADR 0003](./adr/0003-ship-the-plugin-from-a-subfolder-named-problem-solving.md)).
- **Icon**: square PNG or JPEG, 512 to 2048 px, under 2 MB. It becomes the listing icon only the first time the plugin is saved or submitted in the portal; changing it later does not change the listing. Never open the submission form before the icon is final and released.
- **Review**: a security scan and a human review before the first version goes live. Placement and the "Anthropic verified" mark are Anthropic's call; no published ranking formula.
- **Local subset**: `claude plugin validate plugins/problem-solving --profile directory --strict`. It runs README, license, icon and system-file checks, not the safety scan or the policy review. CI runs it on every push. The portal also has a "Validate only" option that runs the full checks without submitting.

## OpenAI directory

One directory for ChatGPT (web, desktop, mobile) and Codex ([ADR 0004](./adr/0004-one-plugin-folder-installable-everywhere.md), [research](./research/chatgpt.md)).

- **Route**: upload `problem-solving-<version>.zip` from the GitHub release at <https://platform.openai.com/plugins>, choose Skills only, review the converted manifest, fix every scan finding, submit for review. Sources: [submission](https://developers.openai.com/plugins/deploy/submission), [Submit your Claude Code plugin](https://developers.openai.com/plugins/guides/submit-claude-plugin).
- **Account**: Apps Management write access in the OpenAI platform organization, and individual or business identity verification.
- **Listing**: read from `extensions["com.openai"].interface` in `plugins/problem-solving/plugin.json`: display name and short description at most 30 characters, long description at most 4,000, up to 3 starter prompts of 128 characters, logo at least 48 px square. `npm run check` enforces these limits.
- **Privacy and support**: a skills-only plugin needs no listing URLs per the submission page, but the [guidelines](https://developers.openai.com/plugins/plugin-guidelines) ask for both; the listing gives [PRIVACY.md](../PRIVACY.md) and GitHub Issues.
- **Updates**: every change to skills or listing needs a new zip and a new review.
- **Open**: whether the scan flags `disable-model-invocation` as a Claude-only setting, and whether ChatGPT honours `allow_implicit_invocation: false`. Settled by the account tests ([account-tests.md](./account-tests.md)).

## Other plugin catalogs

- **Cursor marketplace**: submit at <https://cursor.com/marketplace/publish> (manual review, open-source plugins). Installs come from `.cursor-plugin/marketplace.json`.
- **awesome-copilot**: GitHub's community list, by pull request to [github/awesome-copilot](https://github.com/github/awesome-copilot).
- **Devin marketplace**: by pull request to [CognitionAI/devin-marketplace](https://github.com/CognitionAI/devin-marketplace).

## Skill indexes

- **skills.sh**: automatic, from anonymous install telemetry of `npx skills add`; ranked by installs. No form. Installs with `DISABLE_TELEMETRY` or `DO_NOT_TRACK` set do not count. An entry can lag the repo (in 0.4.0 it still listed removed skills); a fresh `npx skills@latest add evanscastonguay/skills` with telemetry on is the only known refresh. Sources: [FAQ](https://www.skills.sh/docs/faq), [telemetry.ts](https://raw.githubusercontent.com/vercel-labs/skills/main/src/telemetry.ts).
- **claudemarketplaces.com**: crawls, and also takes free submissions at <https://claudemarketplaces.com/submit> (GitHub sign-in). Ranks by skills.sh installs and GitHub stars with editor review. Paid tiers are out of scope.
- **awesome-claude-code**: only through its [recommend-resource issue form](https://github.com/hesreallyhim/awesome-claude-code/issues/new?template=recommend-resource.yml), written and submitted by a human, never by an agent. The repo must be at least 14 days old with ongoing commits, or have 100 stars: eligible from 2026-12-12. Source: [CONTRIBUTING](https://raw.githubusercontent.com/hesreallyhim/awesome-claude-code/main/CONTRIBUTING.md).

## Listing text

Use the same words everywhere, so a search hits the same phrases.

- **Name**: `problem-solving`. If a directory reports it taken, use `six-step-problem-solving` everywhere (both plugin manifests, both marketplace entries, package name, install block, README, ADR 0003), release, then submit.
- **One line** (also the GitHub description, which CI compares with the plugin manifest): the `description` in `plugins/problem-solving/.claude-plugin/plugin.json`.
- **Display name and short description** (OpenAI, 30 characters each): `Problem Solving`, `Six steps from problem to fix`.
- **Long description, capabilities and starter prompts**: the OpenAI listing in `plugins/problem-solving/plugin.json`; reuse its long description wherever a form asks for one.
- **Category**: productivity.
- **Keywords / topics**: problem-solving, planning, interview, requirements, implementation, skills; on GitHub also claude-code, claude-code-plugin, agent-skills, codex.

## Order

1. Run the account tests ([account-tests.md](./account-tests.md)) on the released version and record the results as **Verification records**; fix anything they find first.
2. Anthropic directory: "Validate only" in the portal, then submit.
3. OpenAI directory: upload the release zip, then submit.
4. Cursor marketplace, then the awesome-copilot and Devin marketplace pull requests.
5. skills.sh: run `npx skills@latest add evanscastonguay/skills` with telemetry on, then check <https://skills.sh/evanscastonguay/skills> lists exactly the current skills.
6. claudemarketplaces.com: submit at <https://claudemarketplaces.com/submit>.
7. From 2026-12-12: the maintainer writes and submits the awesome-claude-code form.
