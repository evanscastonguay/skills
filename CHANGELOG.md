# evanscastonguay-skills

## 0.2.0

### Minor Changes

- [#14](https://github.com/evanscastonguay/skills/pull/14) [`000bbfc`](https://github.com/evanscastonguay/skills/commit/000bbfca36a2196f66a5d0751a7d354d190246d1) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - Skills now live in a group folder, `problem-solving` (s1-explore to s6-implement and s2-grill-me), with a README listing them, and the plugin manifest lists every skill path explicitly.

  The six steps and s2-grill-me are now user-invoked: they run only when you type them. They set `disable-model-invocation: true` for Claude Code and `policy.allow_implicit_invocation: false` in `agents/openai.yaml` for Codex, and their descriptions are now short summaries.

- [#28](https://github.com/evanscastonguay/skills/pull/28) [`eedb0de`](https://github.com/evanscastonguay/skills/commit/eedb0de6cd9a04f128cb1587649bf43d2cb99dd0) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The collection now ships only the six-step problem-solving method (`s1-explore` to `s6-implement`, plus `s2-grill-me`). Removed: `tdd` (use `tdd` from mattpocock/skills), `handoff` (use `handoff` from mattpocock/skills), `ubiquitous-language` (use `domain-modeling` from mattpocock/skills) and `fog` (retired, no replacement). Their docs pages stay, marked archived. `s6-implement` still works test-first without a `tdd` skill, and calls one when it is installed.

- [#14](https://github.com/evanscastonguay/skills/pull/14) [`4873414`](https://github.com/evanscastonguay/skills/commit/48734149921ba4eccdde260302b6db6b17c12528) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - Releases no longer carry the chat editions, the per-skill upload ZIPs, the plugin ZIP or `SHA256SUMS`. Install through the plugin marketplace or the skills CLI instead. The v0.1.0 and v0.1.1 releases keep their downloads.

## 0.1.1

### Patch Changes

- 981f410: Document that rebuilt ZIPs can differ in compressed bytes across Node/zlib builds; verify downloads against the release `SHA256SUMS`.

## 0.1.0

### Minor Changes

- First release of the collection as its own repository: eleven conversation skills (the six-step method plus tdd, s2-grill-me, handoff, ubiquitous-language and fog) as a Claude Code, Codex and Agent Plugins plugin, a plain skills source for `npx skills`, and three editions per release (chat edition, upload bundle, plugin ZIP) with SHA256SUMS.
