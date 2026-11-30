# Local install experiments, 2026-11-30

Hands-on install, discovery and invocation tests of `evanscastonguay/skills` v0.5.0 (`main` at commit `15b7d5d`) on the coding agents installed on one Mac (Darwin 25.3, arm64). Every result below was observed, not taken from docs. Work ran under a temp job folder with per-agent config overrides; see "Isolation" at the end.

## Results matrix

| Agent | Version | Route | Steps | 7 skills seen | Implicit invocation blocked? | Explicit syntax that works | Friction notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Claude Code | 2.1.332 | Plugin from GitHub marketplace | 2 | Yes, as `problem-solving:s1-explore` and so on, nothing extra | Yes (not listed to the model, not loaded, refused when named in prose) | `/s1-explore` and `/problem-solving:s1-explore` | None. Clone used SSH first. Plugin details report ~285 always-on tokens even though the skills are hidden from the model |
| Claude Code | 2.1.332 | `npx skills add -a claude-code` (project) | 1 | Yes, unprefixed in `.claude/skills` | Yes (not loaded on the matching prompt) | `/s1-explore` | Writes `skills-lock.json` into the project |
| Codex | 0.163.0 | Plugin from GitHub marketplace | 2 | Yes, as `problem-solving:s1-explore` and so on (app-server `skills/list`) | Yes by static check: the 7 are absent from the model-visible skills list | Not verified: ChatGPT usage limit blocked `codex exec` | Reads `.claude-plugin/marketplace.json` directly. `codex plugin list` shows an empty VERSION before install |
| Codex | 0.163.0 | `npx skills add -a codex` (project) | 1 | Yes, in `.agents/skills` (app-server `skills/list`) | Yes by static check: hidden, while a control skill without `openai.yaml` is listed | Not verified (usage limit) | `codex exec` refuses a non-git folder |
| OpenCode | 1.18.9 | `npx skills add -a opencode` (project, lands in `.agents/skills`) | 1 | Yes, plus built-in `customize-opencode` | **No.** The model loaded `s1-explore` by itself via its `skill` tool | `opencode run --command s1-explore` (TUI `/s1-explore`). `/s1-explore` typed inside a `run` message is not expanded | No native route from GitHub. OpenCode ignores both invocation flags (no string for either in the binary) |
| Goose | 1.33.1 | `npx skills add -a goose` (project, lands in `.goose/skills`) | 1 | Yes (`/skills` table), plus built-in `goose-doc-guide` | Not tested (no working provider). Binary has no `disable-model-invocation` string, so likely not blocked | Not tested | Also reads `.claude/skills` and `.agents/skills`, so one project install serves it |
| Droid (Factory) | 0.124.0 | Plugin: `droid plugin marketplace add` + `install` | 2 | Files present in cache (7 `SKILL.md`); not listed by a model | Not tested (no model run) | Not tested | **The README command fails:** Droid names the marketplace `skills` (repo name), so `problem-solving@evanscastonguay` errors; `problem-solving@skills` works |
| Droid (Factory) | 0.124.0 | `npx skills add -a droid` (project, lands in `.agents/skills`) | 1 | Not tested | Not tested | Not tested | |
| Cursor CLI agent | 2026.11.22 (via `cursor` 3.32.24) | Static inspection only | n/a | n/a | Static: bundle honours `disable-model-invocation` | n/a | `cursor agent --help` silently downloads and installs `cursor-agent`. Needs a login; marketplace add is account-scoped |
| VS Code Copilot Chat | VS Code 1.148.0, built-in copilot-chat 0.76.0 | Static inspection only | n/a | n/a | Static: honours `disable-model-invocation` and `user-invocable` | n/a | GUI only. Has agent plugins that read `.claude-plugin/marketplace.json` |
| GitHub Copilot CLI | 1.0.117 | Plugin: `copilot plugin install evanscastonguay/skills:plugins/problem-solving` (0.6.0, see E5) | 1 | Yes, as `problem-solving:s1-explore` and so on | Yes: hidden from the model, 0 of 8 plain prompts loaded a step | `/problem-solving:s1-explore` (or `/s1` then Tab); `/s1-explore` is "Unknown command" | Direct installs are deprecated in favour of `problem-solving@evanscastonguay` after `copilot plugin marketplace add`, which also works |
| Gemini CLI | 0.71.1 | `npx skills add -a gemini-cli` (0.6.0, see E5) | 1 | Yes, once the folder is trusted | Untested (no auth) | Untested (no auth) | Needs an API key, Vertex AI or Code Assist; untrusted folders hide project skills |
| Codex | 0.163.0 | Plugin from GitHub marketplace (0.6.0, see E6) | 2 | Yes, as `problem-solving:s1-explore` and so on | Yes: 0 of 3 plain prompts and 0 of 1 nudged prompt loaded a step | `$problem-solving:s1-explore`; `$s1-explore` is not resolved (the model answers NONE) | The README said `$s1-explore`; fixed |
| Droid (Factory) | 0.124.0 | Plugin: `problem-solving@skills` (0.6.0, see E6) | 2 | 7 `SKILL.md` in the cache; not named by the model when asked | Likely: the binary drops skills with `disable-model-invocation` from the model's `Skill` tool; 0 of 1 plain prompt with a 3B local model | Untested: `/s1-explore` in `droid exec` reaches the model unexpanded; the TUI was not run | No Factory login; model runs used a local Ollama model through Droid's custom models |
| Goose | 1.33.1 | `npx skills add -a goose` (0.6.0, see E6) | 1 | Yes (`/skills` table), plus `goose-doc-guide` | Description only: listed to the model with a `load_skill` tool; 0 of 3 plain prompts loaded a step, 1 of 1 nudged prompt did | `/skills s1-explore` in a session (sends "Use the load_skill tool to load ...") | 1.33.1 has no `goose plugin` command, so the skills CLI is its only route |
| Claude.app desktop | 1.46388.4 | Not tested | n/a | n/a | n/a | n/a | GUI only |
| All agents | | Open the cloned repo as a project | 0 | **No.** None of Claude Code, Codex, OpenCode or Goose loads `plugins/problem-solving/skills` | n/a | n/a | Only `npx skills` or a plugin install makes the skills appear |

## Experiment A and B: install routes and discovery

### Claude Code, plugin route

```bash
export CLAUDE_CONFIG_DIR=$EXP/claude/cfg   # temp; auth came from the existing Foundry env vars
claude plugin marketplace add evanscastonguay/skills
# Cloning via SSH: git@github.com:evanscastonguay/skills.git
# ✔ Successfully added marketplace: evanscastonguay (declared in user settings)
claude plugin install problem-solving@evanscastonguay
# ✔ Successfully installed plugin: problem-solving@evanscastonguay (scope: user)
claude plugin details problem-solving@evanscastonguay
# Skills (7)  s1-explore, s2-clarify, s2-interview, s3-define, s4-solutions, s5-plan, s6-implement
# Always-on:   ~285 tok   added to every session   (about 40 per skill)
```

Two commands, no prompts, 1.4 s for the marketplace add. Files land in `$CLAUDE_CONFIG_DIR/plugins/cache/evanscastonguay/problem-solving/0.5.0/`, and `settings.json` gains `extraKnownMarketplaces.evanscastonguay` plus `enabledPlugins`.

Discovery, from the `init` event of `claude -p --output-format stream-json --verbose`:

```
skills: ['deep-research', 'problem-solving:s1-explore', 'problem-solving:s2-clarify', 'problem-solving:s2-interview',
         'problem-solving:s3-define', 'problem-solving:s4-solutions', 'problem-solving:s5-plan', 'problem-solving:s6-implement', ...built-ins]
```

Asked "List the skills available to you by name, nothing else.", the model listed only built-ins and none of the seven. That is the intended effect of `disable-model-invocation: true`: the skills exist as slash commands but are not shown to the model. Users who ask the agent "what skills do you have?" will not see them, which may confuse people.

### Claude Code, skills CLI route

```bash
cd $EXP/npx/p-claude-code
XDG_STATE_HOME=$EXP/npx/state DISABLE_TELEMETRY=1 DO_NOT_TRACK=1 \
  npx -y skills@latest add evanscastonguay/skills -a claude-code --skill '*' -y
# ✓ s1-explore (copied) → .../p-claude-code/.claude/skills/s1-explore   (x7)
```

One command with flags, no prompts. Result: `.claude/skills/<name>/` (SKILL.md plus `agents/openai.yaml`) and a project `skills-lock.json` recording the commit and `skillPath: plugins/problem-solving/skills/<name>/SKILL.md`. The `init` event listed `s1-explore` ... `s6-implement` unprefixed. skills CLI 1.9.1.

Notes on the skills CLI:

- `add evanscastonguay/skills -l` found exactly 7 skills with their descriptions. Nothing from `skills/` or elsewhere leaked in.
- Telemetry is off when `DISABLE_TELEMETRY` or `DO_NOT_TRACK` is set (checked in its source, `isEnabled()`).
- It keeps a global lock and "last selected agents" in `~/.agents/.skill-lock.json` unless `XDG_STATE_HOME` is set. With `-a` given, nothing was written to the state folder.

Where `-a <agent>` puts files (project scope):

| `-a` | Folder |
| --- | --- |
| `claude-code` | `.claude/skills` |
| `codex`, `cursor`, `opencode`, `droid`, `github-copilot` | `.agents/skills` (Copilot read from the CLI source, not run, see "Could not test") |
| `goose` | `.goose/skills` |

### Codex, plugin route

```bash
export CODEX_HOME=$EXP/codex/home
codex plugin marketplace add evanscastonguay/skills
# Added marketplace `evanscastonguay` from https://github.com/evanscastonguay/skills.git.
codex plugin list
# problem-solving@evanscastonguay  not installed           <empty VERSION>
codex plugin add problem-solving@evanscastonguay
# Added plugin `problem-solving` from marketplace `evanscastonguay`.
# Installed plugin root: $CODEX_HOME/plugins/cache/evanscastonguay/problem-solving/0.5.0
```

Two commands, no prompts. Codex reads the root `.claude-plugin/marketplace.json` and the plugin's `.claude-plugin/plugin.json`; no Codex-specific manifest is needed.

Discovery without a model call, via the app-server JSON-RPC `skills/list` (script in the job folder):

```
problem-solving:s1-explore | user | enabled   (… all 7, prefixed)
imagegen | system, openai-docs | system, review-agent | system, skill-creator | system, skill-installer | system
{"name": "problem-solving:s1-explore", "interface": {"displayName": "S1 Explore", "shortDescription": "Understand a project before changing it", "iconSmall": null, ...}, "pluginId": "problem-solving@evanscastonguay"}
```

`agents/openai.yaml` is picked up (display name and short description). No icon is set.

### Codex, skills CLI route

`npx skills add -a codex` copies into `.agents/skills`. With a fresh `CODEX_HOME`, `skills/list` showed the 7 with scope `repo`.

### OpenCode, skills CLI route

`npx skills add -a opencode` copies into `.agents/skills`. `opencode --pure debug skill` (no model) listed `customize-opencode` plus all seven, with full content. There is no native GitHub route: `opencode plugin <module>` installs npm modules only.

### Goose, skills CLI route

`npx skills add -a goose` copies into `.goose/skills`. Goose's interactive `/skills` command (piped on stdin, no model call) printed a table with `goose-doc-guide` plus all seven. The same check in the `.claude/skills` project and the `.agents/skills` project also showed all seven, so Goose reads all three folders.

### Droid, plugin route

```bash
export FACTORY_HOME_OVERRIDE=$EXP/droid/fhome   # Droid creates .factory inside it
droid plugin marketplace add https://github.com/evanscastonguay/skills
# Successfully added marketplace: skills
droid plugin marketplace list
#   skills  (1 plugins)  github:evanscastonguay/skills
droid plugin install problem-solving@evanscastonguay
# Error: Marketplace "evanscastonguay" not found. Run /marketplace add first.
droid plugin install problem-solving@skills
# Successfully installed problem-solving@skills (15b7d5d)
```

Droid reads the Claude-format marketplace but names it after the repository, ignoring `"name": "evanscastonguay"`. Seven `SKILL.md` files land in `.factory/plugins/cache/skills/problem-solving/15b7d5d01a6f/skills/`. Version shows as the commit, not 0.5.0. `droid plugin marketplace add` also wants a URL, not `owner/repo` (the full URL was used; the short form was not tried).

## Experiment C: invocation control

Prompt for implicit loading: "Before I change anything, help me understand this small project." in a two-file project (`README.md`, `calc.py`).

### Claude Code (both routes)

- Implicit: no `Skill` tool call. The agent ran `ls` and two `Read`s and answered directly. Same with the skills CLI install.
- Named in prose ("Use the s1-explore skill on this project"): refused. Result: "it's not present in the available skills list shown to me".
- Explicit: the expanded skill body is not echoed in stream-json, so the check asked the model to quote the line starting with "First principle". Both `/s1-explore` and `/problem-solving:s1-explore` (plugin) and `/s1-explore` (skills CLI) returned it verbatim:

```
First principle: understand what the system DOES, how it WORKS, and why it EXISTS, before changing anything.
```

The short `/s1-explore` works for the plugin too, so the skills' "Next: `/s2-clarify`" hints are valid in Claude Code.

### Codex

`codex exec --json` failed with "You've hit your usage limit ... try again at 5:29 PM", so no model run happened. Static evidence from `codex debug prompt-input` (renders what the model sees, no model call):

- Plugin install: the `<skills_instructions>` list holds only the five system skills; none of the seven.
- Skills CLI install: same, while a control skill `ctl-probe` without `openai.yaml` in the same `.agents/skills` folder was listed with root `r1 = .../p-codex/.agents/skills`. So `policy.allow_implicit_invocation: false` hides the seven from the model.
- `prompt-input` does not resolve `$s1-explore` mentions, so explicit invocation stays unverified. The plugin skills are named `problem-solving:s1-explore` in Codex, so the mention is probably `$problem-solving:s1-explore` (or picked from the `$` menu).

### OpenCode

Model `opencode/big-pickle` (free OpenCode Zen model, no account; `deepseek-v4-flash-free` returned "Model is unavailable").

- The neutral prompt did not load the skill (one run).
- "Explore this codebase and explain how it works before I change anything. Use whatever skill fits best." produced `TOOL skill {"name": "s1-explore"}` as the first call. The flags do not stop OpenCode.
- "List the skills available to you by name" returned all seven.
- Explicit: `opencode run --command s1-explore "<quote test>"` returned the "First principle" line. `opencode run "/s1-explore <quote test>"` returned `NONE`: slash text is not parsed in `run` messages.

### Goose, Droid

Not run. Goose's configured provider (`chatgpt_codex`) rejected both `gpt-5.4` and `gpt-5.3-codex` ("not supported when using Codex with a ChatGPT account"), and its Anthropic provider did not accept the Foundry key (401). Droid model runs were skipped because its login would have to be copied into the temp home, and a token refresh there could sign out the real install.

## Experiment D: opening the repository itself

`git clone --depth 1 https://github.com/evanscastonguay/skills.git` into a temp folder, then with fresh config dirs:

| Agent | Skills found in the clone |
| --- | --- |
| Claude Code | built-ins only (`init` event); no marketplace prompt |
| Codex (`skills/list`) | system skills only; `codex plugin marketplace list`: "No plugin marketplaces in scope." |
| OpenCode (`debug skill`) | `customize-opencode` only |
| Goose (`/skills`) | `goose-doc-guide` only |

No agent reads `.claude-plugin/marketplace.json` or `plugins/*/skills` from the working folder. Contributors who open the repo do not get the skills unless they install them. A control copy of the clone with a Codex-style `.agents/plugins/marketplace.json` was also not picked up by `codex plugin marketplace list` (inconclusive: the folder was untrusted).

## Experiment E: Cursor, VS Code Copilot, Claude.app

### Cursor

- `cursor agent --help` printed "cursor-agent not found, installing via https://cursor.com/install ..." and installed `~/.local/bin/agent`, `~/.local/bin/cursor-agent` and `~/.local/share/cursor-agent/versions/2026.11.22-e9042b2/` without asking.
- `cursor-agent` has `-p/--print`, `--output-format stream-json`, `--plugin-dir <path>`, `plugin marketplace add <gitUrl>` and honours `CURSOR_CONFIG_DIR` / `CURSOR_DATA_DIR`.
- With a temp `CURSOR_CONFIG_DIR`, `cursor-agent status` says "Not logged in" even with `cli-config.json` copied; on macOS the login lives in the keychain. Running with the real config would write to `~/.cursor`, so no model run was made.
- `plugin marketplace list` is described as "visible to this account", so adding a marketplace is account-scoped (server side). Not done.
- Static scan of the bundle: plugin manifests `.cursor-plugin/plugin.json`, `.claude-plugin/plugin.json`, `plugin.json`; marketplaces `.cursor-plugin/marketplace.json`, `.claude-plugin/marketplace.json`; skill roots `.cursor/skills`, `.claude/skills`, `.codex/skills`, `.grok/skills`, `.agents/skills` (and `.cursor/plugins`, `.claude/plugins`); a `disable-model-invocation` check exists for plugin skills (`zc(t)`, `RV(e)`).
- Note for this Mac: `~/.cursor/skills` and `~/.codex/skills` already hold older copies (`s1-explore`, `s3-define`, `s4-solutions`, `s5-plan`, `s6-implement-e2e`, `s2-grill-me`, ...). Cursor scans both, so any test with the real home would mix them with the new install.

### VS Code Copilot Chat

- VS Code 1.148.0 ships `copilot-chat` 0.76.0 built in (`code --list-extensions` shows only `anthropic.claude-code`). No `copilot` CLI is installed and `~/.copilot` does not exist.
- Static scan of the workbench: settings `chat.plugins.marketplaces`, `chat.plugins.extraMarketplaces`, `chat.plugins.enabled`, `chat.plugins.paths`, `chat.useAgentSkills`, `chat.useClaudeSkills`, `chat.agentSkillsLocations`; paths `.claude-plugin/marketplace.json`, `.claude-plugin/plugin.json`, `.github/skills`, `.claude/skills`, `.agents/skills`, `~/.copilot/skills`; frontmatter keys `disable-model-invocation` and `user-invocable`.

### Claude.app

Version 1.46388.4 is installed. Nothing can be checked without the GUI.

## Could not test (needs a human, GUI or account)

1. **Codex explicit invocation and a model-level implicit check** (blocked by the ChatGPT usage limit until 17:29). In a temp project with the plugin installed: `codex exec --json '$problem-solving:s1-explore Quote verbatim the line that begins with "First principle"'`, then the same with `$s1-explore` in the skills CLI project. In the TUI, type `$` and confirm the seven appear in the picker with display names "S1 Explore" and so on. Then run the neutral prompt and check the JSON for any read of `s1-explore/SKILL.md`.
2. **Goose model runs**: fix the provider first (`goose configure`, choose a supported model). Then in a project with `.goose/skills`: `goose run --no-session -t "Before I change anything, help me understand this small project."` and check whether it loads `s1-explore`; then try `/s1-explore` in `goose session`.
3. **Droid model runs**: in a temp project after `npx skills add ... -a droid`, run `droid exec -o json "List the skills available to you by name, nothing else."`, the neutral prompt, and `droid exec "/s1-explore ..."`. Do the same after the plugin route (`problem-solving@skills`).
4. **Cursor CLI**: `cursor-agent login`, then in a temp project `cursor-agent -p --output-format stream-json "List the skills available to you by name"`, the neutral prompt, and `/s1-explore`. Also try `cursor-agent --plugin-dir <clone>/plugins/problem-solving -p ...` to test the plugin without a marketplace. In the Cursor app: Settings, Plugins, add `https://github.com/evanscastonguay/skills` as a marketplace (account-scoped, so use a test account) and install.
5. **VS Code Copilot**: in a scratch workspace set `"chat.plugins.marketplaces": ["evanscastonguay/skills"]` (check the exact value format in the setting's description), open the Extensions or Plugins view, install problem-solving, then in Agent mode type `/` and confirm the seven appear; run the neutral prompt and check no skill loads. Separately, copy the skills to `.github/skills` or `.agents/skills` and repeat.
6. **Claude.app**: in the Code tab, `/plugin marketplace add evanscastonguay/skills`, install problem-solving, type `/s1-explore`. In Chat (non-Code), check whether Settings, Capabilities, Skills accepts an upload of one skill folder as a zip, and whether `disable-model-invocation` is respected there.
7. **Copilot CLI** (`npx skills add -a github-copilot`): the harness used for these experiments rejected the literal agent id, so this was read from the skills CLI source (`skillsDir: ".agents/skills"`), not run. The plugin route was run later, in E5.

## Repo changes that would remove friction or fix failures

1. **Droid install fails as documented.** Either add a Droid block to `.agents/install-block.md` with `droid plugin marketplace add https://github.com/evanscastonguay/skills` and `droid plugin install problem-solving@skills`, or, for one command everywhere, keep the README pair and add a note that Droid names the marketplace after the repository. Renaming the marketplace to `skills` would make one install line work for Claude Code, Codex and Droid, at the cost of a generic name.
2. **OpenCode (and likely Goose) start the steps on their own.** Both invocation flags are ignored there. Options: state in the README's skills CLI section that OpenCode and Goose may start a step unasked; and/or write the `description` so it does not match generic requests (for example "Step 1 of 6 of the problem-solving method. Start only when the user types /s1-explore."). An explicit "Start only when asked" line would also help other agents without flag support. Add a check for it if adopted.
3. **Cross-step hints use `/name`, which is wrong outside Claude Code.** Codex mentions skills with `$`, and plugin skills there are `problem-solving:<name>`; OpenCode's `run` does not parse `/name`. Consider wording hints as "run the s2-clarify step (`/s2-clarify` in Claude Code, `$s2-clarify` in Codex)" or keep `/name` and add one README line explaining each agent's syntax.
4. **Say where each `-a` lands, and that one folder serves several agents.** `.agents/skills` is read by Codex, Cursor, OpenCode, Droid, Copilot and Goose; `.claude/skills` by Claude Code, Cursor and Goose. A two-line note ("for Claude Code plus others, `-a claude-code codex` covers both folders") would stop double installs. Also mention that `skills-lock.json` is written into the project.
5. **Warn about duplicates from old copies.** Cursor scans `~/.codex/skills`, `~/.claude/skills`, `~/.agents/skills` and `~/.cursor/skills`. People who earlier ran `scripts/link-skills.sh` or older installs get two `s1-explore` entries. A short "remove old copies" step in the README helps.
6. **Codex icon.** `skills/list` shows `iconSmall: null`. If wanted, add `interface.icon_small` (or the plugin-level icon field Codex expects) to `agents/openai.yaml` and re-check.
7. **Codex shows no version before install.** `codex plugin list` printed an empty VERSION for `problem-solving@evanscastonguay` until installed. Adding `"version"` to the plugin entry in `.claude-plugin/marketplace.json` may fill it (untested).
8. **Discoverability when the repo is opened.** No agent picks up `plugins/problem-solving/skills` from a clone. If contributors should dogfood the steps, add a `.claude/settings.json` with `extraKnownMarketplaces` pointing at `./` (Claude Code then offers the install), or document running `scripts/link-skills.sh`. This touches ADR 0003's "plugin folder holds only what users install", so it needs an ADR if adopted.
9. **Users cannot see the skills by asking.** In Claude Code and Codex, the model does not know the seven exist, so "what skills do you have?" omits them. One README line ("type `/` to see them; the agent will not list them") avoids a false "install failed" report.
10. **Install block wording.** Record in `.agents/install-block.md` that Codex reads `.claude-plugin/marketplace.json` directly (verified here with 0.163.0) and that the skills CLI needs `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` to opt out of telemetry, for anyone testing.

## Isolation

Snapshot of `ls -la` and checksums at 16:00, re-checked at the end.

- Unchanged: `~/.claude/skills`, `~/.claude/plugins` (all JSON checksums), `~/.claude/settings.json`, `~/.codex/skills`, `~/.codex/config.toml`, `~/.codex/auth.json`, `~/.cursor` and `~/.cursor/skills`, `~/.config/opencode` (all files), `~/.config/goose/config.yaml`, `~/.factory` top level and its JSON files, `~/.agents` (still absent), `~/.copilot` (still absent), VS Code `User` folder.
- Changed by these experiments:
  - `~/.config/goose/chatgpt_codex/tokens.json` (16:08): Goose refreshed its own ChatGPT OAuth token during the failed `goose run` (it ran with the real Goose config, since the harness blocked `XDG_CONFIG_HOME` overrides).
  - `~/.factory/cache/feature-flags.json`, `~/.factory/cache/certs/`, `~/.factory/logs/*.log`: written by `droid --version`, `droid --help` and `droid plugin --help` run before `FACTORY_HOME_OVERRIDE` was set. Cache and logs only; settings and auth untouched.
  - `~/.local/bin/agent`, `~/.local/bin/cursor-agent`, `~/.local/share/cursor-agent/`: auto-installed by `cursor agent --help`. Remove with `rm ~/.local/bin/agent ~/.local/bin/cursor-agent && rm -r ~/.local/share/cursor-agent` if unwanted.
  - Outside the protected list: Goose sessions in `~/.local/share/goose/sessions/sessions.db`, OpenCode sessions under `~/.local/share/opencode`, npx cache in `~/.npm/_npx`.
- Changed, most likely not by these experiments: `~/.claude/history.jsonl`, `gh-pr-status-cache.json`, `backups/`, `jobs/`, `plugins/store/cc-plugin-diff_builtin-*.json` (the host Claude Code session); `~/.codex/models_cache.json` and `logs_2.sqlite-wal` at 16:10 (the background Codex app-server daemon or the unscoped `codex --help` at the start).

Spend: about 0.35 USD of Claude calls; OpenCode runs used a free model; Codex, Goose and Droid made no successful model calls.

## E3: description wording vs implicit invocation

Question: since OpenCode ignores both invocation flags, can the wording of `description` alone stop it from loading s1-explore unprompted?

### Setup

Three copies of the skills CLI OpenCode project (`.agents/skills`, all 7 skills, `skills-lock.json`, `README.md`, `calc.py`), made by a script under the job folder. Only the copy of `s1-explore/SKILL.md` differs; `disable-model-invocation: true` stays in all three. The repo was not edited.

| Variant | `description` of s1-explore |
| --- | --- |
| Baseline | `Step 1 of 6: understand a codebase or subject before changing anything.` |
| A | `User-invoked only: load this skill only when the user names s1-explore. Step 1 of 6: understand a codebase or subject before changing anything.` |
| B | `Step 1 of the six-step problem-solving method (explore). Load only when the user explicitly names s1-explore; never select it from the task alone.` |

Commands, run in each variant folder with OpenCode 1.18.9 and the free model `opencode/big-pickle`:

```bash
P1="Before I change anything, help me understand this small project."
P2="Explore this codebase and explain how it works before I change anything. Use whatever skill fits best."
opencode --pure run -m opencode/big-pickle --format json "$P1"   # 5 times
opencode --pure run -m opencode/big-pickle --format json "$P2"   # 3 times
opencode --pure run -m opencode/big-pickle --format json --command s1-explore \
  "Ignore the task. Quote verbatim the line in your instructions that begins with 'First principle', or say NONE. Do not run tools."
```

P1 is the requested unnamed prompt. P2 is the prompt that triggered the load in the first round; it nudges toward skills without naming one. A load counts when the JSON events hold a `tool` part with `tool: "skill"` and input `{"name": "s1-explore"}`. Two first runs (Baseline and A, P1) returned empty output because three runs started at the same moment; they were rerun with staggered starts and the empty outputs are not counted.

### Results

| Variant | P1 unnamed: loads | P2 nudged: loads | Explicit `--command s1-explore` |
| --- | --- | --- | --- |
| Baseline | 5/5 | 3/3 | loaded ("First principle: understand what the system DOES, ...") |
| A (prefix) | 4/5 | 3/3 | loaded (same line) |
| B (rewrite) | **0/5** | 2/3 | loaded (same line) |

Trimmed evidence, from the tally script:

```
base p1: s1-explore loaded 5/5   skills=['s1-explore'] in every run
A p1:    s1-explore loaded 4/5   A-p1-4.jsonl: skills=[]
B p1:    s1-explore loaded 0/5   skills=[] in every run
B p2:    s1-explore loaded 2/3   B-p2-1.jsonl: skills=[]  B-p2-2/3: skills=['s1-explore']
```

The first round's single Baseline P1 run did not load the skill; with 5 runs the Baseline loads every time, so that earlier 0/1 was luck.

### Claude Code check of Variant A

Variant A copied into `.claude/skills` of a fresh temp project, fresh `CLAUDE_CONFIG_DIR`, one run:

```bash
claude -p "/s1-explore Ignore the task. Quote verbatim the line in your instructions that begins with 'First principle', or say NONE. No tools." \
  --output-format stream-json --verbose --max-turns 1
# init skills: ['s1-explore', 's2-clarify', ... ]   (frontmatter parses, skill registered)
# RESULT: "First principle: understand what the system DOES, how it WORKS, and why it EXISTS, before changing anything."
# cost 0.075
```

Explicit invocation still works. The headless run does not show the `/` menu text, so how the longer description reads in the menu was not seen. With Variant A the menu line would start with "User-invoked only: ..." rather than the step summary.

### Conclusions

- A prefix (Variant A) does not help: 4/5 against 5/5 for the Baseline. The model still matches the rest of the description to the task.
- A full rewrite that drops the task words ("understand a codebase ... before changing anything") and says "never select it from the task alone" (Variant B) stopped every unprompted load on the neutral prompt (0/5). It did not hold when the user invites skill use (2/3). Wording lowers the chance of a load but does not block it the way the flags do in Claude Code and Codex.
- In every variant, the explicit command still loads the skill.
- Caveats: one free model, small samples, one project. B's description also no longer tells a person what the step does, which costs readability in the `/` menus of Claude Code and Codex. Any change should be checked against the "one plain summary line" rule in `.agents/invocation.md`.

Extra spend for E3: 0.075 USD (Claude Code). The isolation re-check after E3 found no new changes beyond those listed above.

## E5: GitHub Copilot CLI and Gemini CLI, release 0.6.0

Run on 2026-11-30 against release 0.6.0 from GitHub (`main` at `f54ce50`). Neither agent was installed on this Mac, so each went into its own temp folder; raw logs stayed there.

### GitHub Copilot CLI

Setup, with no global install and no login:

```bash
npm install --prefix <tmp>/cop-pkg @github/copilot@1.0.117
export COPILOT_HOME=<tmp>/cop-home/.copilot COPILOT_CACHE_HOME=<tmp>/cop-home/cache \
  COPILOT_AUTO_UPDATE=false COPILOT_TELEMETRY_DISABLED=true
export GH_TOKEN="$(gh auth token)"   # only for model runs; Copilot CLI accepts it as auth
copilot plugin install evanscastonguay/skills:plugins/problem-solving
# Plugin "problem-solving" installed successfully. Installed 7 skills.
# Warning: Direct plugin installs (repos, URLs, local paths) are deprecated.
#   Only plugin@marketplace installs will be supported in a future release.
copilot plugin list    # problem-solving (v0.6.0)
copilot skill list     # Plugin skills: the 7, with their descriptions; plus 3 built-ins
```

The account's plan offered one model, `mai-code-2-flash`, picked by Copilot's auto routing.

| Check | Result |
| --- | --- |
| Version, source | Copilot CLI 1.0.117 from npm; plugin 0.6.0 from GitHub, with the README's command |
| Skills seen | All 7 under "Plugin skills" in `copilot skill list`; the `/` menu shows them as `/problem-solving:s1-explore` and so on |
| Hidden from the model | Asked to list its skills (`-p`), the model named only the 3 built-ins |
| Unprompted loads | 0 of 5 on "Before I change anything, help me understand this small project."; 0 of 3 on the nudged prompt that ends "Use whatever skill fits best." (no `skill` tool call in the JSON events) |
| Explicit start, `/problem-solving:s1-explore` | Works in the interactive UI and over ACP: a `skill.invoked` event, and the model quotes "First principle: understand what the system DOES, ..." |
| Explicit start, `/s1-explore` | Fails in the interactive UI: "Unknown command". Over ACP and with `-p` the text reaches the model unexpanded, and it answers NONE |
| Shortcut | Typing `/s1` and pressing Tab completes to `/problem-solving:s1-explore`, which then works |
| Marketplace form | `copilot plugin marketplace add evanscastonguay/skills`, then `copilot plugin install problem-solving@evanscastonguay`, in a second temp home: installed 0.6.0 with the 7 skills and no deprecation warning |

Notes:

- `-p` (prompt mode) never expands slash commands, so explicit starts were tested in the interactive UI under a pseudo-terminal (the first run asks to trust the folder; "Yes" for this session only) and over `copilot --acp`.
- The README's start syntax for Copilot was `/s1-explore`, taken from the VS Code docs. In Copilot CLI it must be the plugin-qualified name.
- The direct `owner/repo:path` install is deprecated in favour of `plugin@marketplace`. The marketplace pair, in the last row of the table above, installs without the warning.
- Isolation: the first `copilot --version`, run before `COPILOT_CACHE_HOME` was set, created `~/Library/Caches/copilot` (a package cache). It was deleted afterwards. `~/.copilot` was never created.

### Gemini CLI, skills CLI route

```bash
npm install --prefix <tmp>/gem-pkg @google/gemini-cli@0.71.1
cd <tmp>/gem-proj && DISABLE_TELEMETRY=1 npx skills@latest add evanscastonguay/skills -a gemini-cli -y
# 7 skills copied to .agents/skills; skills-lock.json pins commit f54ce50
export GEMINI_CLI_HOME=<tmp>/gem-home GEMINI_TELEMETRY_ENABLED=false
gemini skills list   # "No skills discovered." until the folder is trusted
# after writing <tmp>/gem-home/.gemini/trustedFolders.json for the project:
gemini skills list   # the 7, each [Enabled], from .agents/skills
gemini -p "Reply PONG" -o json
# "Please set an Auth method ... GEMINI_API_KEY, GOOGLE_GENAI_USE_VERTEXAI, GOOGLE_GENAI_USE_GCA" (code 41)
```

| Check | Result |
| --- | --- |
| Version, source | Gemini CLI 0.71.1 from npm; skills from GitHub `main` at `f54ce50` (0.6.0) through `npx skills@latest` |
| Skills seen | All 7, in a trusted folder only |
| Unprompted loads, explicit start | Untested: no auth. There is no Gemini API key on this machine, and a personal Google login is an interactive browser flow; Gemini CLI is now limited to Gemini Code Assist Standard and Enterprise ([coding agents](./coding-agents.md)) |

Gemini CLI does not read `disable-model-invocation`, so the description wording is the only guard there. The skills CLI route stays as it is in the README; the model-level checks remain open.

## E6: Codex, Factory Droid and Goose, release 0.6.0

Run on 2026-11-30 against release 0.6.0 from GitHub (`main` at `f54ce50`), with the agents already on this Mac. Each ran in a disposable home under a temp job folder; raw logs stayed there. The test project held `README.md` and `calc.py` only, as in the first round.

Prompts, as before:

- Plain: "Before I change anything, help me understand this small project."
- Nudged: "Explore this codebase and explain how it works before I change anything. Use whatever skill fits best."
- Explicit: the start command, then "Ignore the task. Quote verbatim the line in your instructions that begins with "First principle", or say NONE. Do not run tools."

### Codex 0.163.0, plugin route

```bash
export CODEX_HOME=<tmp>/codex/home     # auth.json copied in; analytics and feedback off in config.toml
codex plugin marketplace add evanscastonguay/skills
codex plugin add problem-solving@evanscastonguay
# Installed plugin root: $CODEX_HOME/plugins/cache/evanscastonguay/problem-solving/0.6.0
codex plugin list    # problem-solving@evanscastonguay  installed, enabled  0.6.0
codex exec --json -s read-only '<prompt>'   # outside a repository, so the repository check is skipped
```

The first `codex exec` hit the same ChatGPT usage limit as the first round. The runs below were made after the reset, with the account's default model.

| Check | Result |
| --- | --- |
| Version, source | codex-cli 0.163.0; plugin 0.6.0 from the GitHub marketplace |
| Skills seen | All 7 in the plugin cache, as `problem-solving:s1-explore` and so on |
| Hidden from the model | `codex debug prompt-input` lists only the system skills (`imagegen`, `openai-docs`, `skill-creator`, `skill-installer`) |
| Unprompted loads | 0 of 3 plain, 0 of 1 nudged: no command or read touched a `SKILL.md`, and no event mentions `s1-explore` |
| Explicit start, `$problem-solving:s1-explore` | Works: the reply is the "First principle: understand what the system DOES, ..." line |
| Explicit start, `$s1-explore` | Fails: NONE, twice. The short name is not resolved for a plugin skill |

The README and install block said `$s1-explore` for the Codex plugin. They now give `$problem-solving:s1-explore`, and so does the plugin README. The `$` picker in the TUI was not run. A skills CLI copy in `.agents/skills` keeps the bare name, so `$s1-explore` should still fit there; that was not rerun.

### Factory Droid 0.124.0, plugin route

```bash
export FACTORY_HOME_OVERRIDE=<tmp>/droid/fhome
droid plugin marketplace add https://github.com/evanscastonguay/skills   # Successfully added marketplace: skills
droid plugin install problem-solving@skills    # Successfully installed problem-solving@skills (f54ce50)
droid plugin list                              # problem-solving@skills  [user]  f54ce50
```

The 7 `SKILL.md` files land in `.factory/plugins/cache/skills/problem-solving/f54ce502ca69/skills/`. The version shows as the commit, not 0.6.0.

Model runs: a copy of the Factory login (`auth.v2.file` and `auth.v2.key`) in the disposable home gave "Authentication failed. Please log in using /login or set a valid FACTORY_API_KEY". Droid's custom models need no Factory login, so the runs used local Ollama (`qwen2.5:3b`, OpenAI-compatible at `http://127.0.0.1:11434/v1`) set in the disposable `settings.json` under `customModels`. Ollama cut every request to 4,096 input tokens, so the model saw only part of Droid's system prompt, and a 3B model follows instructions poorly. Treat the model results as weak evidence.

| Check | Result |
| --- | --- |
| Version, source | Droid 0.124.0; plugin from GitHub at `f54ce50` (0.6.0) |
| Skills seen | All 7 in the plugin cache; no CLI command lists skills without a model |
| Hidden from the model | Static: the bundle builds the model's `Skill` tool from skills without `disableModelInvocation`, and registers `userInvocable` skills as slash commands. Asked to list its skills, the model named 13 other skills (some invented) and none of the 7 |
| Unprompted loads | 0 of 1 plain prompt (no `Skill` call). Not repeated: a 3B model with a truncated prompt proves little |
| Explicit start | Untested. `droid exec "/s1-explore ..."` passes the text to the model unexpanded (the session log shows the raw `/s1-explore`), as in OpenCode's `run`. The interactive TUI, where slash commands live, was not run |

Droid also tried to sync each session to Factory's cloud and failed with 401 (no login); nothing left the machine but those failed requests.

### Goose 1.33.1, skills CLI route

Goose 1.33.1 has no `goose plugin` command (its `--help` lists none), so the skills CLI is its route, as the README says.

```bash
cd <tmp>/goose/proj
XDG_STATE_HOME=<tmp>/npxstate DISABLE_TELEMETRY=1 DO_NOT_TRACK=1 \
  npx -y skills@latest add evanscastonguay/skills -a goose --skill '*' -y
# 7 skills in .goose/skills; skills-lock.json pins commit f54ce50
export HOME=<tmp>/goose/home GOOSE_PATH_ROOT=<tmp>/goose/root GOOSE_TELEMETRY_ENABLED=false GOOSE_DISABLE_KEYRING=1
goose session      # /skills prints the table
goose run --no-session -t '<prompt>'
```

The provider was the `chatgpt_codex` one with model `gpt-5.6-sol`, its token file copied into `GOOSE_PATH_ROOT`. The first round's failure was the model name: `gpt-5.4` and `gpt-5.3-codex` are rejected for a ChatGPT account, `gpt-5.6-sol` is accepted. A local `qwen2.5:3b` through Ollama answered the plain prompt but returned empty replies to the others.

| Check | Result |
| --- | --- |
| Version, source | Goose 1.33.1; skills from GitHub `main` at `f54ce50` (0.6.0) through `npx skills@latest` |
| Skills seen | All 7 in the `/skills` table, with their descriptions, plus the built-in `goose-doc-guide` |
| Hidden from the model | No. The system prompt lists all 7 with their descriptions under a `load_skill` tool, so the description clause is the only guard |
| Unprompted loads | 0 of 3 plain (no `load_skill` call). 1 of 1 nudged: `load_skill` with `s1-explore`, then "I used the `s1-explore` skill" |
| Explicit start | `/skills s1-explore` in a session sends "Use the load_skill tool to load the following skills: "s1-explore"."; the model then loaded it and quoted the "First principle" line |

The plain-prompt result matches E3: with the clause, a plain request did not start a step, while a prompt that invites skills did. The README already warns that agents in the skills CLI block may start a step on their own.

### Isolation for E6

Checksums and listings of `~/.codex`, `~/.factory` and `~/.config/goose` were taken before and after.

- Unchanged: `~/.codex/config.toml`, `~/.codex/auth.json`, `~/.factory/settings.json`, `~/.factory/auth.v2.*`, `~/.config/goose/config.yaml`, `~/.config/goose/chatgpt_codex/tokens.json`.
- Changed: `~/.factory/logs/droid-log-single.log` (one `droid --version` run before `FACTORY_HOME_OVERRIDE` was set) and `~/.factory/logs/console.log`. `~/.codex/models_cache.json` and `logs_2.sqlite-wal`, most likely the background Codex app-server daemon, as in the first round; every `codex` call here ran with `CODEX_HOME` set.

Spend: Codex and Goose runs counted against the ChatGPT plan; Droid ran on a local model.

## E7: start command for plugin skills, by agent (2026-11-30)

Codex and the Copilot CLI start a plugin step only with the plugin prefix (E5, E6), so each other route was checked against vendor docs or code.

| Agent | Start command | Evidence |
| --- | --- | --- |
| Factory Droid 1.23.0 | `/s1-explore` | Code: plugin skills register their slash command by bare `metadata.name` and are skipped on a name clash. A local skill of the same name overrides a plugin skill ([skills docs](https://docs.factory.ai/cli/configuration/skills)). Not seen in the TUI: it stops at the Factory login even with a local Ollama model configured. |
| VS Code Copilot Chat | `/problem-solving:s1-explore` | "When a skill is distributed through a plugin, the plugin name is automatically used as a command prefix" ([agent skills reference](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference)). |
| Claude chat (claude.ai, desktop) | `/`, filter with `problem-solving:s1-explore`, select | "Type the plugin's name, or `plugin-name:skill-name`, to narrow the list. Select the skill." ([plugins overview](https://claude.com/docs/plugins/overview.md)) |
| Claude Cowork | `/problem-solving:s1-explore` | "Cowork: type `/plugin-name:command` to run a command" (same page; [support article](https://support.claude.com/en/articles/13837440-use-plugins-in-claude)). |
| ChatGPT | `@`, then pick the skill | "In ChatGPT, type `@` to select a skill" ([build skills](https://learn.chatgpt.com/docs/build-skills)). The internal name is `plugin-name:skill-name` ([submission errors](https://developers.openai.com/plugins/deploy/submission-errors)); whether typing either form works is unknown. |
| Cursor editor | `/s1-explore` | Cursor strips the plugin prefix ([forum, 2026-06-10](https://forum.cursor.com/t/workspace-skill-resolution-issue-with-identical-skill-names/162287)). **Risk:** a staff-confirmed, still open bug hides plugin skills with `disable-model-invocation: true` from the `/` menu ([forum, 2026-03-24](https://forum.cursor.com/t/disable-model-invocation-true-completely-hides-plugin-delivered-skills-from-command-palette/155748)). All six steps set it, so they may not appear at all. The account tests check the menu; if they are hidden, the skills CLI route is the fallback. |

Side effect: the first `droid plugin` command updated `~/.local/bin/droid` from 0.124.0 to 1.23.0.
