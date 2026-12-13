---
"problem-solving": patch
---

The Claude plugin manifest no longer sets `icon`. The Anthropic directory portal flagged it as a field from another tool's manifest; the directory still finds the same icon at `.claude-plugin/icon.png` by its default path, so the listing icon is unchanged.
