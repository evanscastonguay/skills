# One plugin folder, installable everywhere

From 0.6.0 the same `plugins/problem-solving/` folder serves every agent and chat app we can reach, with Claude Code first. Research and experiments are in [research/](../research/).

- **Two manifests in one folder.** `.claude-plugin/plugin.json` stays the one Claude Code reads and the one we edit. Beside it, a portable `plugin.json` in the Agent Plugins 1.0 format, which Codex prefers and Cursor, VS Code Copilot, Kiro, Devin and Goose read. `scripts/sync-manifests.mjs` copies the identity fields across; only its `extensions` are written by hand. The OpenAI directory listing lives there, under `extensions["com.openai"].interface`, so it is versioned with the plugin rather than typed into a portal on each upload.
- **Two marketplaces at the root.** `.claude-plugin/marketplace.json` (Claude Code, Codex, Copilot, Droid, Junie, the skills CLI) and `.cursor-plugin/marketplace.json` (the Cursor editor), same entry, checked by `npm run check`.
- **Invocation in words as well as flags.** About half the agents, and ChatGPT, read neither `disable-model-invocation` nor `allow_implicit_invocation`. Each user-invoked description therefore ends "Load only when the user names <name>; never pick it from the task alone." The flags stay for the agents that honour them.
- **Bare sibling names.** Skill text says `s2-clarify`, not `/s2-clarify`: Claude Code starts skills with `/`, Codex with `$`, ChatGPT with `@`. OpenAI's submission guide also asks for provider-neutral wording.
- **Upload zips on every release.** Apps without a marketplace route install by upload, in two layouts: Claude and Gemini want the skill folder inside the zip, Microsoft Copilot and Perplexity want `SKILL.md` at the root. claude.ai rejects any frontmatter key outside the Agent Skills spec, so single-skill zips carry only spec fields. `npm run assets` builds them; the Release workflow attaches them. The plugin zip also drops the `policy` block from each `agents/openai.yaml`: in ChatGPT a plugin's steps are picked by the model after the person mentions the plugin, so `allow_implicit_invocation: false` left them impossible to start (#65). Each description still says to load only when named.
- **Droid keeps its own name.** Droid names a marketplace after the repository, so its install is `problem-solving@skills`. Renaming our marketplace to fit would break every Claude Code install; the README gives Droid its own line.

## Considered options

- **Let OpenAI's portal convert the Claude manifest and type the listing there.** Rejected once the experiments showed the portable manifest is safe: it would keep the listing outside version control and need retyping on each upload.
- **A `.codex-plugin/plugin.json` overlay instead of the portable manifest.** Rejected: it serves only OpenAI, while the portable file also opens Cursor, VS Code, Kiro and Goose.
- **Strip `disable-model-invocation` from the plugin.** Rejected: Claude Code, Cursor, Copilot and Qwen honour it. Only the single-skill zips drop it.
- **Rewrite descriptions as instructions only** ("Load only when..." with no summary). Rejected: it blocked unprompted loads equally in OpenCode but loses the line people read in the `/` menu.

## Verification record: the branch install, 2026-11-30

Installed from the GitHub marketplace at branch `install-everywhere` (commit `daec3be`, version 0.5.0 before the release PR), each in a disposable config.

- **Claude Code 2.1.332** (`claude plugin marketplace add evanscastonguay/skills@install-everywhere`, then install): 7 skills with the new descriptions; the portable `plugin.json` installs alongside without effect. `claude plugin validate plugins/problem-solving --profile directory --strict` and `claude plugin validate . --strict` report nothing.
- **codex-cli 0.163.0** (`--ref install-everywhere`): one `problem-solving@evanscastonguay` row despite two marketplace files; 7 skills installed.
- **skills CLI** (`npx skills@latest add <branch URL> --list`, telemetry off): exactly the 7 skills.
- **One-command install**: `claude plugin install problem-solving --marketplace evanscastonguay/skills` installed the 7 skills from `main` on Claude Code 2.1.332 (E1 in [experiments](../research/local-install-experiments.md)).
- **Description wording**: OpenCode 1.18.9 with `opencode/big-pickle`, E3 in [experiments](../research/local-install-experiments.md): an instruction-only rewrite gave 0 of 5 unprompted loads on a plain prompt, against 5 of 5 before. The final wording (summary line plus the clause) was not measured: the maintainer waived that test on 2026-11-30, since OpenCode is not a target agent. It is an assumption, not a verified result.

## Verification record: the 0.6.0 release, 2026-11-30

Installed from the default GitHub marketplace (`main` at `f54ce50`, tag v0.6.0), each in a disposable config. Codex is recorded with the other agents below.

- **Tag and repository**: v0.6.0 is an annotated tag on commit `f54ce50`. The GitHub repository description matches the `description` in `.claude-plugin/plugin.json` word for word.
- **GitHub release v0.6.0**: 15 zips attached by the Release workflow (the plugin zip and two per step). `s1-explore.zip` holds `s1-explore/SKILL.md`; `s1-explore-root.zip` holds `SKILL.md` and `agents/openai.yaml` at its root. Both `SKILL.md` files have only `name` and `description` in their frontmatter. The plugin zip has 18 entries.
- **Claude Code 2.1.332 and 2.1.333**: `claude plugin install problem-solving --marketplace evanscastonguay/skills` installed 0.6.0 with the 7 skills and no package files. All 7 installed descriptions contain "Load only when the user names".
- **skills CLI** (`npx skills@latest add evanscastonguay/skills --list`, telemetry off): exactly the 7 skills.

Not yet run: the Claude apps, Cursor editor, VS Code Copilot, ChatGPT and other chat apps, which need the maintainer's accounts ([account-tests.md](../account-tests.md)). The README marks those routes with `†` until they pass.

## Verification record: GitHub Copilot CLI and Gemini CLI, 2026-11-30

Release 0.6.0 from GitHub (`main` at `f54ce50`), each agent installed from npm into a temp folder with a disposable config (E5 in [experiments](../research/local-install-experiments.md)).

- **GitHub Copilot CLI 1.0.117**: `copilot plugin marketplace add evanscastonguay/skills`, then `copilot plugin install problem-solving@evanscastonguay`, installed 0.6.0 with the 7 skills. The direct form `copilot plugin install evanscastonguay/skills:plugins/problem-solving` installed the same, with a warning that direct installs are deprecated. The 7 are listed under "Plugin skills" and hidden from the model: no step loaded on 5 plain prompts or 3 nudged ones. The pass is with the namespaced command: `/problem-solving:s1-explore` (or `/s1` and Tab) starts a step, while `/s1-explore` alone gives "Unknown command". The VS Code part of the route was not run.
- **Gemini CLI 0.71.1**, skills CLI route (`npx skills@latest add evanscastonguay/skills -a gemini-cli`): `gemini skills list` shows the 7 once the folder is trusted. Model runs untested: Gemini CLI needs an API key, Vertex AI or Gemini Code Assist, and none was available without an interactive login.

## Verification record: Codex, Factory Droid and Goose, 2026-11-30

Release 0.6.0 from GitHub (`main` at `f54ce50`), each agent in a disposable home (E6 in [experiments](../research/local-install-experiments.md)).

- **codex-cli 0.163.0** (`codex plugin marketplace add evanscastonguay/skills`, then `codex plugin add problem-solving@evanscastonguay`): one `problem-solving@evanscastonguay` row; 0.6.0 installed with the 7 skills, hidden from the model. No step loaded on 3 plain prompts or 1 nudged one. `$problem-solving:s1-explore` starts a step; `$s1-explore` is not resolved for a plugin skill.
- **Goose 1.33.1**, skills CLI route: the 7 appear in `/skills`. Goose shows them to the model, so only the description guards them: no step loaded on 3 plain prompts, one did on a prompt that invites skills. `/skills s1-explore` starts a step.
- **Factory Droid 0.124.0**, `problem-solving@skills`: install verified, 7 skills in the cache at `f54ce50`. Untested: explicit start and a reliable plain-prompt check, because no Factory login was available; a 3B local model through custom models gave only weak evidence (the 7 were not named when it listed its skills). The binary filters `disable-model-invocation` skills out of the model's `Skill` tool.
