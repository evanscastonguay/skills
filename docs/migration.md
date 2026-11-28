# Moving from the old release.sh install

The earlier repository, evanscastonguay/agentic-problem-solving, installed the skills with `./release.sh`. That script copied files into your home folder:

| Client | What release.sh wrote |
| --- | --- |
| Claude Code | skill folders in `~/.claude/skills/`; a rules block in `~/.claude/CLAUDE.md` |
| Codex | skill folders in `~/.codex/skills/`; generated prompts in `~/.codex/prompts/`; a rules block in `~/.codex/AGENTS.md` |
| Cursor | generated commands in `~/.cursor/commands/` |
| Windsurf | generated workflows in `~/.codeium/windsurf/global_workflows/` |

Each target folder may also hold a `.aps-managed` file listing what the script installed. Rules blocks sit between `<!-- agentic-problem-solving:rules start -->` and `<!-- agentic-problem-solving:rules end -->`.

Those copies never update. If you also install the plugin or the skills CLI copies, each skill loads twice. Move in three steps.

## 1. Take an inventory

```sh
node scripts/legacy-inventory.mjs            # human-readable report for $HOME
node scripts/legacy-inventory.mjs --json     # the same as JSON
node scripts/legacy-inventory.mjs --home /path/to/other/home
```

The script is read-only. It lists every entry in the folders above:
- `remove` marks a skill of this collection that a `.aps-managed` file lists, a prompt, command or workflow generated from one of them (matched by file name), or a `.aps-managed` file.
- `check` marks a skill folder or link with the name of a skill of this collection that no `.aps-managed` file lists. It may be your own skill or another tool's copy, so the script suggests no command for it. Inspect it and decide yourself.
- `keep` marks anything else: your own skills, private skills deployed with `release.sh --extra-skills`, client folders such as Codex's `.system`, and links into `~/.agents/skills`, which are a global skills CLI install (the current editable route, not `release.sh`).

It also shows the line range of any rules block, and it warns when legacy copies sit next to an installed `evanscastonguay-skills` plugin in `~/.claude/plugins/cache/` or `~/.codex/plugins/cache/`. At the end it prints suggested `rm` commands.

Generated prompts, commands and workflows are matched by file name. If you wrote a command of your own called `tdd.md` or `handoff.md`, check it before you delete it.

## 2. Remove the legacy items by hand

Review each suggested command, then run the ones you agree with. The script never deletes anything itself. For a rules block, open the file and delete the lines the report gives, markers included. Keep the block only if you still want those rules; the current text is in [optional-global-rules.md](optional-global-rules.md).

## 3. Install one route

Pick one route per agent from [install.md](install.md): the Claude Code plugin, the Codex plugin, or the skills CLI's editable copies. Then run the inventory again. It should report no `remove` entries and no duplicate warning. A skills CLI install made with `-g` shows up as `keep` entries that link into `~/.agents/skills`. Any `check` entry left is yours to decide.

Cursor and Windsurf used generated commands and workflows, not skills. The new routes do not produce those. For Cursor, use the editable skills route (`-a cursor`); for Windsurf, nothing in this collection has been tested.
