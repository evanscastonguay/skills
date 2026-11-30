# Publishing to the plugin directory and skill indexes

How the plugin gets found by people who do not already know this repository. Being in our own **Marketplace** makes it installable; being in the **Plugin directory** or a **Skill index** makes it findable. Every submission is public and made from the maintainer's own accounts, so an agent prepares and the maintainer submits.

Requirements below were read on 2026-11-30. Re-read the source before relying on one that matters, and update this file when it changes.

## Plugin directory (Anthropic)

- **Route**: manual submission at <https://claude.ai/directory/manage>, then Submit new, then Plugin bundle. Listed plugins appear on claude.ai and claude.com/marketplace and reach Claude Code as `<name>@synced`. The `claude-plugins-official` marketplace takes no submissions; it is partner-only. Sources: [submit](https://claude.com/docs/plugins/submit), [publish](https://code.claude.com/docs/en/plugins/publish.md).
- **Account**: a paid Claude plan, the GitHub account connected on claude.ai, and push access to this repo. Source: [directory publish](https://claude.com/docs/directory/publish.md).
- **Gates that block submission**: a README of at least 40 words outside code blocks; a LICENSE file or `license` field; a lowercase kebab-case name of at most 64 characters that is not taken. Source: [pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist.md).
- **Contents**: no OS metadata files, symlinks or submodules in the plugin; files under 256 KiB; no dependencies installed from a lockfile (a policy hold). `npm run check` enforces all but the size limit ([ADR 0003](./adr/0003-ship-the-plugin-from-a-subfolder-named-problem-solving.md)).
- **Icon**: square PNG or JPEG, 512 to 2048 px, under 2 MB. It becomes the listing icon only the first time the plugin is saved or submitted in the portal; changing it later does not change the listing. Never open the submission form before the icon is final and released.
- **Review**: a security scan and a human review before the first version goes live. Placement and the "Anthropic verified" mark are Anthropic's call; no published ranking formula.
- **Local subset**: `claude plugin validate plugins/problem-solving --profile directory --strict`. It runs README, license, icon and system-file checks, not the safety scan or the policy review. CI runs it on every push.

## Skill indexes

- **skills.sh**: automatic, from anonymous install telemetry of `npx skills add`; ranked by installs. No form. Installs with `DISABLE_TELEMETRY` or `DO_NOT_TRACK` set do not count. An entry can lag the repo (in 0.4.0 it still listed removed skills); a fresh `npx skills@latest add evanscastonguay/skills` with telemetry on is the only known refresh. Sources: [FAQ](https://www.skills.sh/docs/faq), [telemetry.ts](https://raw.githubusercontent.com/vercel-labs/skills/main/src/telemetry.ts).
- **claudemarketplaces.com**: crawls, and also takes free submissions at <https://claudemarketplaces.com/submit> (GitHub sign-in). Ranks by skills.sh installs and GitHub stars with editor review. Paid tiers are out of scope.
- **awesome-claude-code**: only through its [recommend-resource issue form](https://github.com/hesreallyhim/awesome-claude-code/issues/new?template=recommend-resource.yml), written and submitted by a human, never by an agent. The repo must be at least 14 days old with ongoing commits, or have 100 stars: eligible from 2026-12-12. Source: [CONTRIBUTING](https://raw.githubusercontent.com/hesreallyhim/awesome-claude-code/main/CONTRIBUTING.md).
- **Codex directory** (OpenAI): ZIP upload at <https://platform.openai.com/plugins>, needing a verified OpenAI organization. Deferred. Source: [submission](https://developers.openai.com/plugins/deploy/submission).

## Listing text

Use the same words everywhere, so a search hits the same phrases.

- **Name**: `problem-solving`. If the directory reports it taken, use `six-step-problem-solving` everywhere (plugin manifest, marketplace entry, package name, install block, README, ADR 0003), release, then submit.
- **One line** (also the GitHub description, which CI compares with the plugin manifest): the `description` in `plugins/problem-solving/.claude-plugin/plugin.json`.
- **Category**: productivity.
- **Keywords / topics**: problem-solving, planning, interview, requirements, implementation, skills; on GitHub also claude-code, claude-code-plugin, agent-skills, codex.

## Order

1. Merge the release PR, so the version is tagged with the final name and icon.
2. Plugin directory: submit at <https://claude.ai/directory/manage>.
3. skills.sh: run `npx skills@latest add evanscastonguay/skills` with telemetry on, then check <https://skills.sh/evanscastonguay/skills> lists exactly the current skills.
4. claudemarketplaces.com: submit at <https://claudemarketplaces.com/submit>.
5. From 2026-12-12: the maintainer writes and submits the awesome-claude-code form.
