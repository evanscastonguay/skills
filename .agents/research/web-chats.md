# Agent Skills in web, desktop and mobile chat apps: how users install problem-solving

Verified on 2026-11-30 from official docs, help centers, official blogs and official GitHub. Blogs and search summaries were used only to find primary pages; where a claim rests on a secondary source it says so. Nothing here was tested with a real account. ChatGPT is covered in [../chatgpt-skills.md](../chatgpt-skills.md); this pass found nothing new for it (see the ChatGPT section).

## Summary table

"Invocation control" asks whether a person can stop the app from picking the skill on its own, which is what s1 to s6 need. "Share link" means an official link that installs or opens the item for someone else.

| App | Supports skills | How a user installs a third-party collection | Packaging needed | Plans | Invocation control | Share link | Sources |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Claude (claude.ai web, desktop, mobile chat, Cowork) | Yes, SKILL.md natively, and Claude plugins | Customize > Plugins > Add > Add marketplace `evanscastonguay/skills`, or Discover (directory), or Upload plugin (.zip), or Customize > Skills upload of one skill | The plugin folder as is (marketplace or directory); a plugin .zip; or one skill per .zip with `<name>/SKILL.md` inside and spec-only frontmatter | Skills: Pro, Max, Ultra, Team, Enterprise (docs) but Help Center also lists Free; directory: Pro and up | `/` menu to pick a skill. `disable-model-invocation` is not a spec field; a single-skill upload containing it fails with a hard error. Effect in a plugin on claude.ai is undocumented | No public one. Team and Enterprise "Copy link" works only for people it is shared with | [Plugins](https://claude.com/docs/plugins/overview.md), [Create custom skills](https://claude.com/docs/skills/how-to.md), [Claude Code skills](https://code.claude.com/docs/en/skills) |
| Microsoft 365 Copilot Chat | Yes (GA) | Agents > More agents > Add drop-down > Upload skill, one skill at a time | `SKILL.md` alone, or a .zip with `SKILL.md` at the root and no enclosing folder | Microsoft Copilot (Premium) only, not Copilot Chat (Basic) | Explicit selection or automatic; per-skill user toggle for automatic use | None documented for personal skills | [Build skills for Copilot Chat](https://learn.microsoft.com/en-us/plugins/build-copilot-chat-skills), [Support article](https://support.microsoft.com/en-us/microsoft-365-copilot/create-edit-skills-copilot) |
| Microsoft Copilot Cowork | Yes; also imports Claude plugin packages | Plugins > Add > Upload a skill file or a plugin .zip; a Claude plugin package is converted automatically | `.md`, or `.zip`/`.skill` with `SKILL.md` at root (1 MB / 10 MB / 50 MB / 100 files), or a Claude plugin .zip | Microsoft 365 Copilot license per user | Plugin skills activate automatically; no manual invocation documented | Share to specific people in the org | [Customize Cowork](https://learn.microsoft.com/en-us/copilot/cowork/cowork-customize), [Use plugins](https://learn.microsoft.com/en-us/copilot/cowork/cowork-plugins) |
| Microsoft 365 Copilot Agent Builder (declarative agents) | Yes, skills attached to an agent | Configure > Skills > Add, upload a .zip | .zip with `SKILL.md` at root, instructions under 20,000 characters, up to 8 skills per agent, 50 MB | Microsoft 365 subscription with Copilot Chat | Agent decides | Agent sharing | [Agent Builder skills](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/agent-builder-add-skills) |
| Google Gemini app | Yes (replacing Gems) | Customize > Skills > Create > Upload, on web or Mac only | `SKILL.md`, or a folder or .zip with `SKILL.md` in its main folder; folder name must match skill name; one skill per upload | Personal Google Accounts 18+, no subscription; work and school accounts later | `/` (moving to `@`); automatic use stops only by deactivating the skill | Share skill (Viewer or Editor) by person, web only | [Create and manage skills](https://support.google.com/gemini/answer/17094296?hl=en), [Transfer skills](https://support.google.com/gemini/answer/18977944), [Gems to skills](https://support.google.com/gemini/answer/18560919?hl=en) |
| Gemini Enterprise | Yes | Upload Markdown or ZIP in the web app | One `SKILL.md` at archive root or in one wrapper folder; 100 MB, 100 files | Standard, Plus, Pay-as-you-go create; Frontline uses only | `@` or `/`; toggle off to stop automatic use | Share by email | [Gemini Enterprise skills](https://docs.cloud.google.com/gemini/enterprise/docs/skills) |
| Gemini in Chrome | Yes, instructions and reference files only | chrome://skills > Create > Upload file | `SKILL.md`, folder or zip; only `name`, `description`, `metadata` kept | Rolling out from Chrome 157 | `/` or `+`; automatic | None | [Chrome blog](https://developer.chrome.com/blog/skills-in-gemini-in-chrome) |
| Perplexity Computer | Yes | Plugins page > upload | `.md` or `.zip` with `SKILL.md` at root; 20 MB, 100 files | Plans that include Computer; orgs need admin permission | Automatic only per the article; enable/disable toggle | None | [Computer Skills](https://www.perplexity.ai/help-center/en/articles/13914413-how-to-use-computer-skills) |
| Manus | Yes | Skills > + Add > Import from GitHub (public repo), Upload, or Add from official | `SKILL.md` at repo root for GitHub import; `.skill`, `.zip` or folder upload | Team plan for Team Skill Library; others not stated | `/` menu; automatic control not documented | No link; Team library | [Manus Help](https://help.manus.im/en/articles/14753565-how-to-share-and-use-skills-in-manus), [Manus docs](https://manus.im/docs/features/skills) |
| Notion AI (Notion Agent) | Yes | Library > Skills > More ways to add a skill > Upload skill | `.md` or `.zip` | Not stated | `/skillname`; per-skill "Use automatically: Disabled" | Skills are pages, shared like pages | [Notion Help](https://www.notion.com/help/create-and-manage-skills) |
| Kimi | Yes | Share a GitHub skill URL in chat to install; Kimi Work desktop uploads .zip/.md | GitHub URL or .zip/.md | Not stated | `/`; automatic | GitHub URL | [Kimi Skills](https://www.kimi.ai/features/skills) |
| Mistral Le Chat (Vibe Work) | Partial: SKILL.md skills, created in an editor | Work tab > Context > Skills > New Skill (paste SKILL.md) | Copy-paste; no file upload documented | Not stated | `/{skill-name}`; admins can force-enable | Workspace skills | [Vibe Work skills](https://docs.mistral.ai/vibe/work/skills), [Quickstart](https://docs.mistral.ai/getting-started/quickstarts/vibe-work/create-first-skill) |
| Grok (grok.com, iOS, Android) | Yes, format details not documented | "Describe it in conversation, upload a file, or write one from scratch" | Not documented officially | Not stated officially | Not documented | Not documented | [xAI post](https://grok.com/news/grok-skills) |
| ChatGPT | Yes | See chatgpt-skills.md | Plugin ZIP or per-skill upload | Conflicting | `@`; flag documented for Codex only | Workspace publish | [../chatgpt-skills.md](../chatgpt-skills.md) |
| Slack (Slackbot skills) | No, a different format (canvas or Markdown via API) | n/a | n/a | n/a | n/a | n/a | [Slack Help](https://slack.com/help/articles/51448833927187-Browse-share-and-create-Slackbot-skills), [Slack dev docs](https://docs.slack.dev/ai/slackbot-skills/) |
| DeepSeek chat, Qwen Chat, Poe, Meta AI | No official support found | n/a | n/a | n/a | n/a | n/a | see "Not supported" below |

## 1. Claude apps (primary)

### Surfaces and what loads

- One install serves every app. Plugins are added at [Customize > Plugins](https://claude.ai/customize/plugins) in claude.ai or the desktop app, saved to the account and "also available in Cowork and Claude Code without installing it again" ([Plugins](https://claude.com/docs/plugins/overview.md)).
- After install: "Chat on the web, desktop, and mobile: its skills, commands, and connectors are available in your conversations"; Cowork loads skills, commands, agents and connectors at the next task; Claude Code downloads it as a synced plugin ([Plugins](https://claude.com/docs/plugins/overview.md)).
- Skills load in Chat, Cowork and Claude Code; agents and hooks are ignored in Chat; a top-level `bin/` makes claude.ai and Cowork refuse the plugin ([Platform support](https://claude.com/docs/plugins/platform-support.md)). Our plugin has only skills, so it loads everywhere.
- Skills need **Code execution and file creation** on, under Settings > Capabilities, or for Team and Enterprise under Organization settings > Capabilities ([Skills overview](https://claude.com/docs/skills/overview.md), [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude)).
- Mobile: the docs say installed skills are available in mobile chat, but every install path names claude.ai or the desktop app ([Plugins](https://claude.com/docs/plugins/overview.md)). Installing from mobile is not documented.

### Ways a user installs problem-solving

1. **Add our marketplace.** Customize > Plugins > Add > Add marketplace, enter `https://github.com/evanscastonguay/skills` or `evanscastonguay/skills`. GitHub, GitHub Enterprise and public GitLab and Bitbucket repos work; "Check for updates" or "Sync automatically" keeps it current ([Plugins](https://claude.com/docs/plugins/overview.md), [Cowork install](https://claude.com/docs/cowork/guide/plugins)). Limits: 25 marketplaces per user per org, 200 MB and 5,000 files per plugin ([Platform support](https://claude.com/docs/plugins/platform-support.md)). This repo's `.claude-plugin/marketplace.json` already points at `./plugins/problem-solving`.
2. **Install from the directory.** Customize > Plugins > Discover lists Anthropic's directory "on Pro, Max, Ultra, Team, and Enterprise plans"; Team and Enterprise Owners can remove the directory as a source ([Plugins](https://claude.com/docs/plugins/overview.md), [Admin](https://claude.com/docs/plugins/admin.md)). Requires that the publisher submits (below).
3. **Upload the plugin.** Add > Upload plugin takes a `.zip` or `.plugin`; "Zip either the plugin folder itself or its contents; both work as long as the archive holds one `.claude-plugin/plugin.json`" ([Plugins](https://claude.com/docs/plugins/overview.md)). Error text if nested too deep: `plugin.json must be at .claude-plugin/plugin.json at the zip root (or inside a single top-level directory)` ([Plugin structure](https://claude.com/docs/plugins/build.md)). Max 200 MB ([Platform support](https://claude.com/docs/plugins/platform-support.md)). No automatic updates from a file upload are documented.
4. **Upload one skill.** Customize > Skills, upload a ZIP. "The ZIP must contain the skill directory itself as its top level ... a `SKILL.md` sitting at the root of the ZIP isn't recognized as a skill", and the directory name must match `name` ([Create custom skills](https://claude.com/docs/skills/how-to.md)). Seven uploads, no updates.

### Frontmatter and `disable-model-invocation`

- Claude Code docs: "Outside Claude Code, you can use only the fields in the Agent Skills spec". For "claude.ai skill uploads, the Skills API, and packaging with `package_skill.py`" the allowed fields are `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`, and "If you include any field the spec doesn't allow, packaging or upload fails with a hard error", for example `Unexpected key(s) in SKILL.md frontmatter` ([Claude Code skills](https://code.claude.com/docs/en/skills)). **So our current SKILL.md files, which carry `disable-model-invocation: true`, cannot be uploaded as single skills to claude.ai.**
- The same table says plugin skills accept "Every field" in Claude Code, but no page says whether a plugin added on claude.ai (marketplace, directory or upload) rejects, ignores or honors `disable-model-invocation` in Chat or Cowork. Test required (below).
- The Claude Code docs describe synced skills' frontmatter handling only for `allowed-tools` and display text ([Claude Code skills](https://code.claude.com/docs/en/skills)).

### Explicit invocation

- Chat on claude.ai and desktop: "Type `/` in the message box. The menu lists your skills with the name of the plugin each one came from", narrow with `plugin-name:skill-name` ([Plugins](https://claude.com/docs/plugins/overview.md)). Cowork runs commands with `/plugin-name:command` and otherwise loads matching skills ([Plugins](https://claude.com/docs/plugins/overview.md)).
- A skill that is turned off is not used; plugin skills turn on and off with the plugin ([Skills overview](https://claude.com/docs/skills/overview.md)). There is no documented per-skill "manual only" switch in claude.ai.

### Plans

- Skills: the docs say "Pro, Max, Ultra, Team, and Enterprise" ([Skills overview](https://claude.com/docs/skills/overview.md)); the Help Center says Free, Pro, Max, Ultra, Team and Enterprise ([Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude)). Conflict, see open questions.
- Directory browsing: Pro and up ([Plugins](https://claude.com/docs/plugins/overview.md)). Submitting: any paid plan; "Free accounts can't submit" ([Publish](https://claude.com/docs/directory/publish.md)).
- Whether Free users can add a marketplace or upload a plugin is not stated.

### Organization provisioning (Team, Enterprise)

- Owners use Organization settings > Plugins & skills with tabs Inventory, Marketplaces, Organization skills, Requests, Policy. Add > Upload a skill, Upload a plugin, Sync from GitHub or GitLab, or Add marketplace. Each plugin is set to Not available, Available to install, Installed by default or Required ([Admin](https://claude.com/docs/plugins/admin.md)).
- Sync runs on Re-sync or, with Sync automatically on (needs a webhook), on a push to the default branch ([Admin](https://claude.com/docs/plugins/admin.md)).
- Owner-provisioned skills are enabled by default for everyone, and users can turn them off ([Provision skills](https://support.claude.com/en/articles/13119606-provision-and-manage-skills-for-your-organization)).
- Owners can turn off "User-created skills", which also removes the member options to add a marketplace or upload ([Admin](https://claude.com/docs/plugins/admin.md)).

### Sharing

- Team and Enterprise members can Share a plugin or skill they created or uploaded with named org members; "Copy link ... Only people you've shared the plugin with can open it". People outside the org get the plugin file and use Upload plugin ([Share](https://claude.com/docs/plugins/share.md), [Create custom skills](https://claude.com/docs/skills/how-to.md)). Share does not appear on a plugin added from a marketplace.
- No documented URL that opens the Add marketplace or install dialog for a third party. Claude Marketplace at claude.com/marketplace is a browse site whose "Add to Claude" sends people into Claude (secondary source); listing URL formats were not found in primary docs.

### Directory submission (for reference)

- Submit at [claude.ai/directory/manage](https://claude.ai/directory/manage): Submit new > Plugin bundle, Repository `evanscastonguay/skills`, Plugin path `plugins/problem-solving`; updates arrive by merging to the tracked branch ([Submit](https://claude.com/docs/plugins/submit.md), [Publish](https://claude.com/docs/directory/publish.md)). "Skills aren't a submission type on their own" ([Publish](https://claude.com/docs/directory/publish.md)).
- Checks that matter here: README of 40+ words and a license (we have both); no symlinks or `.DS_Store`; repo under 50 MiB archived; PNG is accepted ([Pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist.md)). A `name` made only of generic words is "Held for a reviewer" with "Name may be confused with an existing listing" (same page). `problem-solving` may hit that hold.
- The listing serves chat, Cowork and Claude Code at once ([Publish](https://claude.com/docs/directory/publish.md)).

## 2. Other chat apps

### Microsoft 365 Copilot (Chat, Cowork, Agent Builder, Copilot Studio)

- **Copilot Chat.** Skills are generally available; "Users can select an installed skill explicitly or let Copilot select it automatically ... Users control automatic invocation for each skill." Only for Microsoft Copilot (Premium). Upload: Agents > More agents > drop-down beside Add > Upload skill. Accepts `SKILL.md` alone or "a ZIP with `SKILL.md` at its root ... Don't include an extra enclosing directory above `SKILL.md`" ([Build skills for Copilot Chat](https://learn.microsoft.com/en-us/plugins/build-copilot-chat-skills)). The support article adds the "Let Copilot use this skill automatically" toggle ([Support](https://support.microsoft.com/en-us/microsoft-365-copilot/create-edit-skills-copilot)). Not supported in tenants with Information Barriers. `.yaml` files are allowed resources (same page).
- **Cowork.** Plugins > Add > Upload accepts `.md`, or `.zip`/`.skill` with `SKILL.md` at root (1 MB per `.md`, 10 MB compressed, 50 MB uncompressed, 100 files). "If your file is a Claude or other compatible plugin package, Cowork automatically converts it into a publishable package" ([Customize Cowork](https://learn.microsoft.com/en-us/copilot/cowork/cowork-customize)). Plugin skills: "You don't need to invoke plugin skills manually" (automatic activation) ([Use plugins](https://learn.microsoft.com/en-us/copilot/cowork/cowork-plugins)). Conversion skips `commands/`, `agents/`, `hooks/`; requires a Microsoft 365 Copilot license; skill folder name must equal `name` ([Build plugins for Cowork](https://learn.microsoft.com/en-us/copilot/cowork/cowork-plugin-development)). Share to "Specific users in your organization" ([Customize Cowork](https://learn.microsoft.com/en-us/copilot/cowork/cowork-customize)). Admins deploy org-wide via Microsoft 365 admin center > Agents > Tools > Registry > Upload, or Microsoft Marketplace ([Build plugins for Cowork](https://learn.microsoft.com/en-us/copilot/cowork/cowork-plugin-development)). Custom skills are not supported in Cowork on mobile (per a search summary of [Use Cowork](https://learn.microsoft.com/en-us/microsoft-365/copilot/cowork/use-cowork); page not fetched).
- **Agent Builder.** .zip with `SKILL.md` at root, instructions under 20,000 characters, max 8 skills per agent, 50 MB; "Don't upload `SKILL.md` by itself" ([Agent Builder](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/agent-builder-add-skills)). Copilot Studio has its own upload page ([Copilot Studio](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/skills-add-existing), not fetched).
- `disable-model-invocation` is not mentioned on any Microsoft page fetched.

### Google Gemini app

- Eligibility: "individuals over 18 signed in to a personal Google Account"; work and school later ([Gems to skills](https://support.google.com/gemini/answer/18560919?hl=en)).
- Upload: gemini.google.com (or Mac app) > Customize > Skills > Create > Upload; "select a SKILL.md file, or select a folder or .zip file that contains a SKILL.md file in its main folder" ([Create and manage skills](https://support.google.com/gemini/answer/17094296?hl=en), wording per search summary of that page). Folder name must match the skill name ([Gems to skills](https://support.google.com/gemini/answer/18560919?hl=en)). Upload only on web and Mac ([same](https://support.google.com/gemini/answer/18560919?hl=en)).
- Importing from Claude or GitHub: one skill per upload, rename `.skill` to `.zip`, `name` kebab-case up to 64 characters, `description` up to 1,024, under 100 MB, 100 files, `SKILL.md` under 10 MB ([Transfer skills](https://support.google.com/gemini/answer/18977944)). "GitHub files" (repo links) are not supported ([Gems to skills](https://support.google.com/gemini/answer/18560919?hl=en)).
- Invocation: `/` "(soon to be `@`)"; automatic use; 100 active skills ([Gems to skills](https://support.google.com/gemini/answer/18560919?hl=en)). To stop automatic use, Deactivate the skill ([Create and manage skills](https://support.google.com/gemini/answer/17094296?hl=en)); whether a deactivated skill can still be called with `/` is not stated.
- Sharing: More > Share skill with Viewer or Editor access, web only; recipients get it inactive and review it first ([Create and manage skills](https://support.google.com/gemini/answer/17094296?hl=en), [Workspace Updates](https://workspaceupdates.googleblog.com/2026/11/share-skills-add-files-from-Drive-Notebook-Photos-to-skills-Gemini-app.html)).

### Gemini Enterprise and Gemini in Chrome

- Gemini Enterprise: upload Markdown or ZIP; one `SKILL.md` at archive root or in a single wrapper folder; 100 MB, 100 files, 10 levels; `@` or `/`; toggle off to stop automatic use; optional fields `license`, `metadata` ([Gemini Enterprise skills](https://docs.cloud.google.com/gemini/enterprise/docs/skills)).
- Chrome: chrome://skills > Create > Upload file (SKILL.md, folder or zip); keeps `name`, `description`, `metadata` and removes other fields; no scripts; 100 active; `/` or `+`; rolling out from Chrome 157 ([Chrome blog](https://developer.chrome.com/blog/skills-in-gemini-in-chrome)).

### Perplexity

- Computer only. Upload `.md` or `.zip` with `SKILL.md` at root, 20 MB, 100 files; name rules match the spec; skills "load automatically"; org members need admin permission; Skills now live on the Plugins page ([Computer Skills](https://www.perplexity.ai/help-center/en/articles/13914413-how-to-use-computer-skills)). No slash invocation or invocation control documented. Comet: no skill upload found.

### Manus

- Skills > + Add > Import from GitHub, paste a public repo URL; the repo must have "SKILL.md file at the root level". Also Upload (`.skill`, `.zip`, folder) and official library. Invoke with `/`. Team plan adds a Team Skill Library ([Manus Help](https://help.manus.im/en/articles/14753565-how-to-share-and-use-skills-in-manus), [Manus docs](https://manus.im/docs/features/skills)). Whether a `tree/main/<path>` URL works for a skill in a subfolder is not documented (a search summary claims it does).

### Notion

- Library > Skills > More ways to add a skill > Upload skill (`.md` or `.zip`). Explicit `/skillname`; per-skill "Use automatically" can be set to Disabled. Web, desktop and mobile. Limits: 200 enabled skills ([Notion Help](https://www.notion.com/help/create-and-manage-skills)). Skills are Notion pages and share like pages (same). Notion can also export skills to local agents ([Notion 3.7](https://www.notion.com/releases/2026-09-15)).

### Kimi

- "Share the URL of an open source skill to install it in Kimi"; Kimi Work desktop uploads `.zip` or `.md`; `/` to pick, or automatic; web, mobile and desktop ([Kimi Skills](https://www.kimi.ai/features/skills)). How a GitHub URL to a multi-skill repo is handled is not documented.

### Mistral Le Chat

- Skills exist in Vibe Work inside Le Chat: Work tab > Context > Skills > New Skill with Title, Description and SKILL.md text; `/{skill-name}`; workspace admins can force-enable ([Vibe Work skills](https://docs.mistral.ai/vibe/work/skills), [Quickstart](https://docs.mistral.ai/getting-started/quickstarts/vibe-work/create-first-skill)). No file or GitHub import documented. Vibe Code CLI reads `disable-model-invocation` and `user-invocable` from `.agents/skills/` ([Vibe CLI skills](https://docs.mistral.ai/vibe/code/cli/skills), per search summary), but that is a CLI.

### Grok

- xAI: skills "live now on Grok 4.3 across grok.com, iOS, and Android"; create by conversation, "upload a file", or from scratch ([xAI post](https://grok.com/news/grok-skills)). File format, plans and invocation are not documented officially. Grok Build (CLI) reads Claude Code marketplaces and plugins ([xAI docs](https://docs.x.ai/build/features/skills-plugins-marketplaces), per search summary), which is a coding tool.

### ChatGPT (additions to chatgpt-skills.md)

- Nothing new found. No OpenAI page says whether ChatGPT honors `policy.allow_implicit_invocation: false`, and the plan conflict between the Help Center and the pricing page remains ([Build skills](https://learn.chatgpt.com/docs/build-skills)).

### Not supported or not found

- **Slack:** Slackbot skills are canvases or Markdown created in Slack or via `slackbot.skills.create`; Slack's dev docs say they "are different from the skills you install in coding agents" ([Slack dev docs](https://docs.slack.dev/ai/slackbot-skills/), [Slack Help](https://slack.com/help/articles/51448833927187-Browse-share-and-create-Slackbot-skills)). A user could paste SKILL.md text into a new Slackbot skill by hand.
- **DeepSeek:** SKILL.md works in DeepSeek Harness, an open-source agent framework ([deepseek-harness docs](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/skills.md)); no skills feature found in the DeepSeek chat app.
- **Qwen:** Qwen Code CLI only ([Qwen Code docs](https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/)); nothing for chat.qwen.ai.
- **Poe, Meta AI, consumer Microsoft Copilot:** no official skills feature found.

## 3. Share by link or one click

- No app documents a public URL that opens an install dialog for a third-party skill or plugin.
- Closest: **Kimi** installs from a pasted GitHub URL ([Kimi Skills](https://www.kimi.ai/features/skills)); **Manus** imports a public GitHub repo URL ([Manus Help](https://help.manus.im/en/articles/14753565-how-to-share-and-use-skills-in-manus)); **Claude** adds a marketplace from `owner/repo` ([Plugins](https://claude.com/docs/plugins/overview.md)). Each still needs the user to paste the URL.
- Link sharing inside one organization or between named people: Claude Team and Enterprise ([Share](https://claude.com/docs/plugins/share.md)), Gemini app ([Create and manage skills](https://support.google.com/gemini/answer/17094296?hl=en)), Microsoft Cowork ([Customize Cowork](https://learn.microsoft.com/en-us/copilot/cowork/cowork-customize)), Notion pages ([Notion Help](https://www.notion.com/help/create-and-manage-skills)).

## Unverified / needs a test with a real account

1. **Claude, plugin with `disable-model-invocation`.** On a Pro account: Customize > Plugins > Add > Add marketplace `evanscastonguay/skills`, install problem-solving. Check (a) the install succeeds, (b) the seven skills appear in Customize > Skills and in the `/` menu, (c) a prompt like "help me plan a refactor" does not auto-load s5-plan, (d) `/` then `problem-solving:s5-plan` runs it. Repeat in Cowork and on the iOS or Android app (is there a `/` menu or only the + menu?).
2. **Claude, single-skill upload.** Upload `s1-explore.zip` (folder-wrapped) as is and confirm the `Unexpected key(s)` error; then upload a copy without `disable-model-invocation` and confirm it works.
3. **Claude, Upload plugin.** Zip `plugins/problem-solving` and upload via Add > Upload plugin; confirm it installs and whether `agents/openai.yaml` inside skill folders causes any warning.
4. **Claude Free plan.** On a Free account: is Customize > Skills upload or Customize > Plugins > Add marketplace available? (Help Center and docs disagree.)
5. **Claude directory validation.** In claude.ai/directory/manage, Submit new > Plugin bundle, repo `evanscastonguay/skills`, path `plugins/problem-solving`, select Validate only (do not submit). Record blocking findings and whether the name triggers "Name may be confused with an existing listing".
6. **Microsoft Copilot Chat and Cowork.** With a Copilot (Premium) or M365 Copilot account, upload a flat `s3-define.zip` and the bare `SKILL.md`; in Cowork also upload the Claude plugin zip and check it converts and whether the skills can be called explicitly or only fire automatically. Check the per-skill automatic toggle default.
7. **Gemini app.** On gemini.google.com with a personal account: upload a folder-wrapped zip and a flat zip of one skill; confirm which works, whether `disable-model-invocation` causes an error, and whether a deactivated skill still runs from `/`.
8. **Perplexity, Notion.** Upload a flat zip with the extra frontmatter key; confirm acceptance. In Notion, set "Use automatically" to Disabled and confirm `/s1-explore` still works.
9. **Manus and Kimi GitHub import.** Paste `https://github.com/evanscastonguay/skills/tree/main/plugins/problem-solving/skills/s1-explore` and the repo root URL; record which imports one, seven or zero skills.
10. **Grok.** On grok.com/skills, try importing a `SKILL.md` and a zip; record accepted formats and plan gating.

## Recommendation for the publisher

Least friction first, by audience:

1. **Claude (main audience): rely on the marketplace now, submit to the directory next.** The repo already works as a marketplace, so a README "Claude app (web, desktop, Cowork)" section should say: Customize > Plugins > Add > Add marketplace > `evanscastonguay/skills` > install problem-solving, turn on Code execution and file creation, then type `/` and pick `problem-solving:s1-explore`. This reaches web, desktop, mobile chat, Cowork and Claude Code from one install and updates by itself. Then run directory Validate (test 5) and submit, so Pro and up users find it under Discover with no URL. Run test 1 before promising "user-invoked only" in the Claude apps.
2. **GitHub Release assets, built by the Release workflow from `plugins/problem-solving`:**
   - `problem-solving-plugin.zip`: the plugin folder. For Claude Upload plugin, Claude Team and Enterprise admins (Upload a plugin), Microsoft Cowork (converts Claude plugins) and ChatGPT workspace upload.
   - Per-skill ZIPs in the shape each app wants, with frontmatter cut to spec fields (`name`, `description`, optionally `metadata`) because claude.ai rejects unknown keys and Chrome strips them: `s1-explore.zip` with `s1-explore/SKILL.md` inside (Claude skill upload, Gemini Enterprise; probably Gemini app) and a flat variant with `SKILL.md` at the root (Microsoft Copilot Chat, Cowork, Agent Builder, Perplexity, Gemini Enterprise). Include `agents/openai.yaml` or not; every host listed tolerates `.yaml`.
   - Since the skills are instruction-only, a bare `SKILL.md` per skill is the simplest asset for Microsoft Copilot Chat, Cowork, Perplexity, Notion, Gemini and Chrome.
   Building these in CI keeps the repo layout untouched; stripping `disable-model-invocation` must happen only in the generated assets.
3. **Make the skills safe when the host ignores invocation flags.** Most chat hosts select skills by description and do not read `disable-model-invocation`. Hosts with a per-skill switch (Microsoft Copilot Chat, Notion, Gemini deactivate, Gemini Enterprise toggle) need a README step: "turn off automatic use for each skill". For hosts without one (Perplexity, Cowork, Manus, Kimi), consider descriptions that say the step runs only when the person asks for it by name. This is a skill content change and needs its own decision and ADR.
4. **README section "Other chat apps"**, one short block each for Microsoft 365 Copilot, Gemini, Perplexity, Notion, Manus and Kimi with the menu path above and which release asset to download. Note that skills refer to each other as `/s2-clarify`, which matches Claude Code but reads as `@` in Gemini (soon) and ChatGPT and as `problem-solving:s2-clarify` in Claude plugins.
5. **Skip** Slack, Mistral (copy-paste only), Grok (undocumented format), DeepSeek, Qwen and Poe chat for now.
