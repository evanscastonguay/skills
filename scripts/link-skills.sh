#!/usr/bin/env bash
# Maintainer helper, not an installer. Symlinks every skill in this repo into
# the local skill folders, so an edit or a `git pull` here is live at once:
#   ~/.claude/skills  (Claude Code)
#   ~/.agents/skills  (Codex and other agents that read Agent Skills)
# Skills under deprecated/ and misc/ are left out. Re-run after adding,
# renaming or removing a skill.
set -euo pipefail

repo=$(cd "$(dirname "$0")/.." && pwd)

for dest in "$HOME/.claude/skills" "$HOME/.agents/skills"; do
  # A destination that is itself a link into this repo would receive the new
  # links inside the repo and pollute the working copy.
  if [ -L "$dest" ]; then
    case "$(readlink -f "$dest")" in
      "$repo" | "$repo"/*)
        echo "error: $dest links into $repo. Remove it and re-run." >&2
        exit 1
        ;;
    esac
  fi
  mkdir -p "$dest"

  # Promoted skills live in plugins/<group>/skills/, the rest in skills/<group>/.
  roots=("$repo/plugins")
  [ -d "$repo/skills" ] && roots+=("$repo/skills")
  find "${roots[@]}" -name SKILL.md -not -path '*/deprecated/*' -not -path '*/misc/*' -print0 |
    while IFS= read -r -d '' skill_file; do
      skill_dir=$(dirname "$skill_file")
      link="$dest/$(basename "$skill_dir")"
      # Replace a real folder left by an earlier copy-install; keep links.
      if [ -e "$link" ] && [ ! -L "$link" ]; then rm -rf "$link"; fi
      ln -sfn "$skill_dir" "$link"
      echo "linked $link -> $skill_dir"
    done
done
