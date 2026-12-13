# problem-solving

## 0.6.4

### Patch Changes

- [#70](https://github.com/evanscastonguay/skills/pull/70) [`090892b`](https://github.com/evanscastonguay/skills/commit/090892bbb01892dc868a39a4832a190fc6f58c50) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The Claude plugin manifest no longer sets `icon`. The Anthropic directory portal flagged it as a field from another tool's manifest; the directory still finds the same icon at `.claude-plugin/icon.png` by its default path, so the listing icon is unchanged.

## 0.6.3

### Patch Changes

- [#68](https://github.com/evanscastonguay/skills/pull/68) [`6736f87`](https://github.com/evanscastonguay/skills/commit/6736f87cb8b54156d13f674c675b93ff13986c97) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The plugin zip now works in ChatGPT: its steps can be started after uploading it. The zip drops the Codex-only "never pick it yourself" setting, which in ChatGPT hid every step; each step's description still tells the agent to wait until you name it. Claude Code and Codex installs are unchanged.

- [#66](https://github.com/evanscastonguay/skills/pull/66) [`20b34af`](https://github.com/evanscastonguay/skills/commit/20b34af10b91d57ff48810497781c53e8077ff01) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The README says how to share the Claude Code plugin with everyone on a repository (`--scope project`), and points ChatGPT users to the per-step upload, which works, while the whole-plugin zip is fixed ([#65](https://github.com/evanscastonguay/skills/issues/65)).

## 0.6.2

### Patch Changes

- [#62](https://github.com/evanscastonguay/skills/pull/62) [`375f8bd`](https://github.com/evanscastonguay/skills/commit/375f8bd9e5ff3192311e9e3c30c5c81b91569d48) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The README gives the start command each app documents for plugin steps: `/problem-solving:s1-explore` in VS Code Copilot and the Claude apps (chosen from the `/` menu), `@` then the step in ChatGPT, and `/s1-explore` in Factory Droid.

## 0.6.1

### Patch Changes

- [#59](https://github.com/evanscastonguay/skills/pull/59) [`ccf957f`](https://github.com/evanscastonguay/skills/commit/ccf957f662c6f4a80a8704496b10062a249a3d59) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The README now gives the start command that works for the Codex plugin, `$problem-solving:s1-explore`; the short `$s1-explore` does not start a plugin step there. Each step's docs page now gives both start commands.

- [#59](https://github.com/evanscastonguay/skills/pull/59) [`85b1e7c`](https://github.com/evanscastonguay/skills/commit/85b1e7c30b80ac050297f99359e709b0e02e2967) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The README now installs the GitHub Copilot CLI plugin from the marketplace (`copilot plugin marketplace add evanscastonguay/skills`, then `copilot plugin install problem-solving@evanscastonguay`), gives the start command that works there, `/problem-solving:s1-explore` (or type `/s1` and press Tab), and marks the Copilot CLI install as tested.

## 0.6.0

### Minor Changes

- [#47](https://github.com/evanscastonguay/skills/pull/47) [`daec3be`](https://github.com/evanscastonguay/skills/commit/daec3be789581295c8a9ea1df92f2c5118e71c4c) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The plugin now installs in more agents and chat apps, and in Claude Code with one command:

  ```bash
  claude plugin install problem-solving --marketplace evanscastonguay/skills
  ```

  - Cursor, GitHub Copilot and other agents that read the vendor-neutral Agent Plugins format can install the same plugin folder; Factory Droid installs it as `problem-solving@skills`. The README lists every route, with how to start a step in each.
  - Each release now carries upload zips for apps that install by upload: the whole plugin for ChatGPT and Claude, and one zip per step for claude.ai skills, Gemini, Microsoft Copilot and Perplexity.
  - Each step's description now says it loads only when you name it, so agents that ignore the "only when asked" setting (OpenCode, Goose, Gemini CLI, ChatGPT) are told to wait until asked. Where an agent lets you, also turn off automatic use per skill. Claude Code and Codex behave as before.
  - Steps refer to each other by bare name (`s2-clarify`), which reads right whether your agent starts skills with `/`, `$` or `@`.

## 0.5.0

### Minor Changes

- [#45](https://github.com/evanscastonguay/skills/pull/45) [`7c56d83`](https://github.com/evanscastonguay/skills/commit/7c56d83733e00a4f6f072c59e3f509d4ed175236) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The plugin is renamed `problem-solving` (it was `evanscastonguay-skills`) and gains an icon, ready for the Claude plugin directory. The skills keep their names; in Claude Code they now show as `/problem-solving:s1-explore` and so on. Existing plugin installs do not follow the rename, so reinstall once:

  ```bash
  claude plugin uninstall evanscastonguay-skills@evanscastonguay
  claude plugin marketplace update evanscastonguay
  claude plugin install problem-solving@evanscastonguay
  ```

  For Codex, remove `evanscastonguay-skills@evanscastonguay`, run `codex plugin marketplace upgrade evanscastonguay`, then `codex plugin add problem-solving@evanscastonguay`. Copies from the skills CLI are unaffected.

  - The plugin now lives in `plugins/problem-solving/`, so installing it never brings the repository's dev tooling with it.
  - The README starts with a quick start that runs the six steps on one example.
  - `CONTRIBUTING.md` and bug and idea issue forms say where a report goes and what makes a change land.

## 0.4.0

### Minor Changes

- [#41](https://github.com/evanscastonguay/skills/pull/41) [`548715a`](https://github.com/evanscastonguay/skills/commit/548715a1fc9f1e373c0923065f6405030ffbb465) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - The plan file now carries the method from step 5 to the end.

  - `s5-plan` opens the plan file with the problem statement and success criteria from step 3 and the solution chosen in step 4, and sizes each phase for one session.
  - `s6-implement` ticks off each finished phase in the plan file and names the next one, shows the failing and passing test in the pull request summary, and falls back to the tightest pass or fail check when no test can reach a behaviour.
  - `s6-implement` starts its adversarial reviewer with a fresh context, and its repeated "Key rules" list is gone.

- [#41](https://github.com/evanscastonguay/skills/pull/41) [`f55c812`](https://github.com/evanscastonguay/skills/commit/f55c81280936b522aecc7b11437be4b0823f6367) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - `s1-explore` first checks that its source is current (a branch behind its remote, work in flight), keeps five bullets instead of eleven, and ends on the questions whose answers would change the next step.

- [#41](https://github.com/evanscastonguay/skills/pull/41) [`84b94d7`](https://github.com/evanscastonguay/skills/commit/84b94d70e395d011f0498f97694ef6a8f920c1bb) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - `s2-clarify` asks one numbered batch of questions, each with a recommended answer that "yes" accepts, and restates the agreed scope with what is out of it. `s2-interview` does not act on the plan until you confirm its summary. Each says when to use the other.

- [#41](https://github.com/evanscastonguay/skills/pull/41) [`5db5678`](https://github.com/evanscastonguay/skills/commit/5db5678926f1dcd79c674648ecc0ee240eca980f) Thanks [@evanscastonguay](https://github.com/evanscastonguay)! - Every step now ends on a "Done when" line that names the next step. `s4-solutions` compares its three options against the success criteria from step 3 instead of a fixed list of pros and cons, states what its recommendation gives up, and waits for you to confirm the choice.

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
