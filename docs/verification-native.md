# Native route verification

Run on 2026-11-28 (macOS, Darwin 25.3.0, node v24.22.3) against branch `t2/native`, with the working tree as the local marketplace source. The scratch root was `$J/tmp/verify-t2`, where `J` is a disposable job directory. Every client used a scratch config directory. GitHub-source installs (`evanscastonguay/skills`) are **pending**: they can run only after this branch is merged to `main` (a later ticket).

| Client | Version |
| --- | --- |
| Claude Code | 2.1.332 |
| Codex CLI | codex-cli 0.163.0 |
| skills CLI | 1.9.1 (`npx -y skills@latest`) |

## 1. Repository checks

```
$ npm test                         -> 25 pass, 0 fail
$ npm run validate                 -> 11 skills valid; manifests match package.json
$ node scripts/gen-manifests.mjs --check   -> exit 0
$ claude plugin validate . --strict
Validating marketplace manifest: …/.claude-plugin/marketplace.json
  ❯ skills: evanscastonguay-skills:fog … evanscastonguay-skills:ubiquitous-language   (11)
✔ Validation passed                                                     exit 0
$ claude plugin validate .claude-plugin/plugin.json --strict            -> ✔ Validation passed, exit 0
$ claude plugin validate plugin.json --strict                           -> ✔ Validation passed, exit 0
```

The plugin-directory catalog checks are advisory and do not change the result. They reported `ICON_MISSING`. `README_TRIVIAL` was reported against the earlier placeholder README; the current README is longer than the 40-word minimum. The repository is not being submitted to the Anthropic directory.

## 2. Claude Code lifecycle (`CLAUDE_CONFIG_DIR=$S/claudecfg`, a fresh directory)

```
$ claude plugin marketplace add <worktree>
✔ Successfully added marketplace: evanscastonguay (declared in user settings)
$ claude plugin marketplace list        -> evanscastonguay  Source: Folder (<worktree>)
$ claude plugin install evanscastonguay-skills@evanscastonguay
✔ Successfully installed plugin: evanscastonguay-skills@evanscastonguay (scope: user)
$ claude plugin list
  ❯ evanscastonguay-skills@evanscastonguay  Version: 0.1.0  Read from: <worktree>  Scope: user  Status: ✔ enabled
$ ls $S/claudecfg/plugins/cache/evanscastonguay/evanscastonguay-skills/0.1.0/skills   -> the 11 skill folders
$ claude -p "/evanscastonguay-skills:s3-define Problem: my team's nightly backup job sometimes takes 9 hours instead of 2. Reply with only the first heading line of your output and the skill name you are following." --tools ""
## Problem Definition — skill: s3-define                                  exit 0
$ claude plugin uninstall evanscastonguay-skills@evanscastonguay
✔ Successfully uninstalled plugin: evanscastonguay-skills (scope: user)
$ claude plugin marketplace remove evanscastonguay
✔ Successfully removed marketplace: evanscastonguay
```

After removal, the scratch `installed_plugins.json` was `{"version":2,"plugins":{}}` and `known_marketplaces.json` was `{}`. Authentication worked in the fresh config directory, so the `--plugin-dir` fallback was not needed.

The owner's installation was untouched. SHA-256 of `~/.claude/plugins/installed_plugins.json` (`a6e24819…`) and `~/.claude/plugins/known_marketplaces.json` (`e4934ac6…`) was identical before and after, and neither file mentions `evanscastonguay-skills`.

## 3. Codex lifecycle (`CODEX_HOME=$S/codexhome`, fresh, no `auth.json`)

```
$ codex plugin marketplace add <worktree>
Added marketplace `evanscastonguay` from <worktree>.
$ codex plugin marketplace list   -> evanscastonguay  <worktree>
$ codex plugin list               -> evanscastonguay-skills@evanscastonguay  not installed   (read from <worktree>/.claude-plugin/marketplace.json)
$ codex plugin add evanscastonguay-skills@evanscastonguay
Added plugin `evanscastonguay-skills` from marketplace `evanscastonguay`.
Installed plugin root: $S/codexhome/plugins/cache/evanscastonguay/evanscastonguay-skills/0.1.0
$ codex plugin list               -> evanscastonguay-skills@evanscastonguay  installed, enabled  0.1.0
cache/…/0.1.0/skills: 11 folders; fog/{SKILL.md,fog.py,template.html};
  tdd/{SKILL.md,deep-modules.md,interface-design.md,mocking.md,refactoring.md,tests.md}
$ codex plugin remove evanscastonguay-skills@evanscastonguay   -> Removed plugin `evanscastonguay-skills` from marketplace `evanscastonguay`.
$ codex plugin marketplace remove evanscastonguay              -> Removed marketplace `evanscastonguay`.
$ codex plugin marketplace list                                 -> No plugin marketplaces in scope.
```

`config.toml` held `[marketplaces.evanscastonguay] source_type = "local"` and `[plugins."evanscastonguay-skills@evanscastonguay"] enabled = true` while installed, and was empty afterwards. With a local source, Codex copies the whole repository into the cache (including `.git`, `docs/`, `scripts/` and `test/`), not only `skills/`. The mtime of the real `~/.codex/config.toml` and the listing of `~/.codex/plugins` were unchanged.

## 4. skills CLI editable route (scratch git project, never `-g`)

```
$ npx -y skills@latest add <worktree> --list        -> Found 11 skills (installs nothing)
$ npx -y skills@latest add <worktree> -s fog -a cursor -y
  ✓ fog (copied) → <proj>/.agents/skills/fog        files: SKILL.md fog.py template.html
  skills-lock.json: {"fog": {"sourceType": "local", …}}
$ npx -y skills@latest add <worktree> -s '*' -a cursor -y   -> Installed 11 skills
$ diff -r <worktree>/skills .agents/skills                  -> identical (all sibling resources copied)
$ npx -y skills@latest remove -s '*' -y                      -> Successfully removed 11 skill(s)
  left: empty .agents/skills/ and skills-lock.json {"version":2,"skills":{}}
```

A first attempt used `add … --all -a cursor`. `--all` is shorthand for `--skill '*' --agent '*' -y`, so it ignored `-a cursor` and installed for every agent. That created `.claude/skills/` links and an extra `agent/skills/` copy in the project, and `remove --all` later left the `agent/skills/` copy behind. The attempt stayed inside the scratch project. Because of it, docs/install.md says to use `-s '*' -a <agent>` instead. Nothing under `~/.claude/skills`, `~/.cursor/skills`, `~/.agents` or `~/.codex/skills` was modified after the run started (checked with `find -newer` on a marker file).

## Not verified

- Every install from the GitHub source `evanscastonguay/skills` (Claude, Codex and skills CLI), plus `npx skills update` and `codex plugin marketplace upgrade` against it. These are pending the merge to `main`.
- Loading the skills in a live Codex chat session: only install, list and remove were run, with no model turn.
- Cursor itself. No Cursor client was run, so neither the native Agent Plugins route (team marketplace import, `~/.cursor/plugins/local`) nor Cursor actually reading `.agents/skills` was tested. The `.agents/skills` claim rests on the skills CLI's agent mapping.
- The Codex IDE extension. Per OpenAI's docs it does not support plugins, which was not tested; it is pointed to the editable route.
- Claude Code `--scope project` and `--scope local` installs. Only user scope was exercised.
- The skills CLI `-a claude-code` link layout was not re-run here. It is from the earlier packaging exploration (same CLI version).
