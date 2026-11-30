# evanscastonguay-skills

## 0.3.0

### Minor Changes

- [#33](https://github.com/evanscastonguay/skills/pull/33) [`5cb8297`](https://github.com/evanscastonguay/skills/commit/5cb8297a9498bb05be79386f5dc86349bd3247aa) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - `s2-grill-me` is renamed `s2-interview`; type `/s2-interview` instead. The old name shared its trigger word with model-invoked skills in other collections, so typing it could start a second, conflicting interview beside it. The collection now installs and runs beside other skill collections without conflict.

  - `s5-plan` and `s6-implement` read a spec, ticket, plan or other source only if you supply one (a file, a link, or text pasted into the chat), and work without one.

- [#31](https://github.com/evanscastonguay/skills/pull/31) [`255cce4`](https://github.com/evanscastonguay/skills/commit/255cce4229218edde31917ee4c8dd0e10b6d1ff1) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The collection is now fully self-contained: no skill names or calls a skill from another collection, and nothing assumes one is installed.

  - `s6-implement` runs its test-first loop itself and no longer calls a `tdd` skill.
  - `s2-grill-me` is rewritten in this collection's own words: it orders the open decisions so each is settled before the ones that depend on it, gives a recommended answer and a reason with every question, and ends with a summary of every decision.
  - Step headings read "Step 1: Explore" and so on.
  - The archived docs pages for the skills removed in 0.2.0 are deleted.
  - `THIRD_PARTY_NOTICES.md` and the README's attribution line are removed, because no adapted material remains. Earlier releases keep their notice.

## 0.2.0

### Minor Changes

- [#14](https://github.com/evanscastonguay/skills/pull/14) [`000bbfc`](https://github.com/evanscastonguay/skills/commit/000bbfca36a2196f66a5d0751a7d354d190246d1) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - Skills now live in a group folder, `problem-solving` (s1-explore to s6-implement and s2-grill-me), with a README listing them, and the plugin manifest lists every skill path explicitly.

  The six steps and s2-grill-me are now user-invoked: they run only when you type them. They set `disable-model-invocation: true` for Claude Code and `policy.allow_implicit_invocation: false` in `agents/openai.yaml` for Codex, and their descriptions are now short summaries.

- [#28](https://github.com/evanscastonguay/skills/pull/28) [`eedb0de`](https://github.com/evanscastonguay/skills/commit/eedb0de6cd9a04f128cb1587649bf43d2cb99dd0) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The collection now ships only the six-step problem-solving method (`s1-explore` to `s6-implement`, plus `s2-grill-me`). Removed: `tdd`, `handoff`, `ubiquitous-language` and `fog`. Their docs pages stay, marked archived. `s6-implement` still works test-first on its own.

- [#14](https://github.com/evanscastonguay/skills/pull/14) [`4873414`](https://github.com/evanscastonguay/skills/commit/48734149921ba4eccdde260302b6db6b17c12528) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - Releases no longer carry the chat editions, the per-skill upload ZIPs, the plugin ZIP or `SHA256SUMS`. Install through the plugin marketplace or the skills CLI instead. The v0.1.0 and v0.1.1 releases keep their downloads.

## 0.1.1

### Patch Changes

- 981f410: Document that rebuilt ZIPs can differ in compressed bytes across Node/zlib builds; verify downloads against the release `SHA256SUMS`.

## 0.1.0

### Minor Changes

- First release of the collection as its own repository: eleven conversation skills (the six-step method plus tdd, s2-grill-me, handoff, ubiquitous-language and fog) as a Claude Code, Codex and Agent Plugins plugin, a plain skills source for `npx skills`, and three editions per release (chat edition, upload bundle, plugin ZIP) with SHA256SUMS.
