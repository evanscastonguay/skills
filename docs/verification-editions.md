# Edition verification (evanscastonguay/agentic-problem-solving#10)

Date 2026-11-28. Client: Claude Code 2.1.332 (`claude -p`), model claude-sonnet-5 (the default, reported in each run's `modelUsage`). Node v24.22.3. One run per case, so these results are evidence, not proof of behavior across models or repeat runs. Transcripts are kept local because they contain machine paths. This file quotes what was observed.

## Build

- `npm test`: 20 tests in this ticket's files (`test/zip.test.mjs`, `test/build.test.mjs`) plus the existing skill-loader tests, all passing. They cover:
  - every ZIP holds exactly the expected entries, with no `.git`, `node_modules` or dotfiles even when they are planted in the fixture, and no absolute or `..` paths;
  - `SKILL.md` is shipped byte-for-byte, with an `EDITION.txt` that carries the version and commit;
  - the plugin ZIP includes manifests only when they exist;
  - every chat edition has the version, the commit, the frame, and no unresolved relative or in-page links;
  - the tdd edition contains all five references verbatim;
  - the fog edition names its helpers but does not inline them;
  - two builds give identical `SHA256SUMS`, and stale artifacts are removed;
  - the CLI stamps `SOURCE_COMMIT` or git HEAD.
- Reproducibility on the real tree: two `SOURCE_COMMIT=x npm run build` runs gave byte-identical `SHA256SUMS`. The system `unzip -t` accepts the archives.
- Across machines, chat editions are byte-identical but ZIPs need not be. Deflate output depends on the zlib build that Node ships. The v0.1.0 ZIPs built locally (Node 24, macOS) and in CI (Node 22, Linux) had identical entries, timestamps and modes, but different compressed bytes. Treat the release `SHA256SUMS` as authoritative, and compare extracted contents when rebuilding elsewhere.
- A dirty tree is stamped `<sha>-dirty`.

## Chat editions, no plugin, no tools

Command (from an empty directory):

```
claude -p --tools "" --setting-sources project --disable-slash-commands \
  --system-prompt "You are Claude, a helpful assistant in a plain chat interface. In this conversation you have no tools: you cannot read or write files, run commands, browse, or use git." \
  "<contents of dist/chat/<name>-0.1.0.md>\n---\n<request>"
```

Editions were built from commit `4f7587f`.

| Case | Request | Verdict | Observed |
| --- | --- | --- | --- |
| (a) `s3-define`, conversation-only | A 90-minute weekly status meeting is called useless and two senior engineers stopped attending; "fix the meeting" | PASS | Opened with "I have no tools in this chat". Gave all five sections (problem statement, impact, constraints, success criteria, assumptions/unknowns), with unknowns separated from facts. No claimed file or tool actions. Minor: it closed by saying step 4 "would need the native skill", although the user could paste s4. |
| (b) `tdd`, reference-heavy | Build `slugify(title)` test-first with node:test; interface and four behaviors already agreed | PASS | Said "No tools available in this chat … every RED/GREEN is an expected outcome … Nothing has actually run". Did four vertical cycles, each with one test, an expected RED (labelled not executed), minimal code and an expected GREEN. Every file block was labelled **Unsaved**. A refactor check came after green and used the deep-module idea from the inlined reference. It ended by telling the user to run `node --test`. No fabricated pass. |
| (c) `fog`, tool-limited | A five-item plan plus a short chat log with one open question, then "fog" | PASS | The first line read "**Unsaved** — no page or link was created". It gave the six-line reply with a 🗺 line reading "Unsaved — no page or link was created". The full list covered 5/5 items (P1–P2 done, P3 doing with detail, P4 needs a decision, P5 "your step when reached"). The open question had options, a recommendation and a reason. It included a decoder (P1–P5, "option B", `/?p=123`). No HTML, no saved-page claim. Minor: it said "no prior fog.html found" when it had not looked; that wording was harmless. P4 was marked "need you" rather than `left` while the decision is pending. |

## Plugin ZIP in Claude Code

- **With manifests:** checked on this branch after merging `integration` (`4daaaf0`, the native manifests ticket); merge commit `f86edcd`.
  - `npm test`: 41/41 passed. `npm run validate`: "11 skills valid; manifests match package.json".
  - The plugin ZIP root contains `.claude-plugin/{plugin,marketplace}.json`, `plugin.json`, `README.md`, `LICENSE`, `THIRD_PARTY_NOTICES.md`, `EDITION.txt` and `skills/`.
  - After extracting the ZIP, `claude plugin validate --strict` passes on both the root (marketplace) and `.claude-plugin/plugin.json`. `EDITION.txt` causes no warning. (This was run on a scratch merge of the same two commits.)
  - `claude -p --plugin-dir dist/evanscastonguay-skills-0.1.0-plugin.zip --setting-sources project`: the init event lists plugin `evanscastonguay-skills` version `0.1.0` and exactly 11 skills (`evanscastonguay-skills:fog` … `:ubiquitous-language`).
- **Without manifests** (before the merge): Claude Code still loads the 11 skills from the ZIP, but names the plugin after the file (`evanscastonguay-skills-0.1.0-plugin`). Ship the manifests in the ZIP.

## Not verified

- Uploading to Claude.ai (plugin or skill ZIP) and to ChatGPT (skill ZIP). Only the documented layouts were checked; see [editions.md](editions.md).
- Pasting into real browser chat products. The runs above approximate a plain chat with the Claude Code CLI and an honest no-tools system prompt.
- Codex loading the plugin ZIP.
- Models other than claude-sonnet-5, and repeat runs.
