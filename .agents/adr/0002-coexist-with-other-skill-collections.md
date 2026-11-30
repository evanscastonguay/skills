# Coexist with other skill collections

The collection must install on its own and also sit beside other skill collections in the same agent without conflict. The likeliest neighbour is a broad engineering collection that has its own spec, ticket and triage skills and model-invoked skills such as a grilling interview, `tdd`, `pr` and `code-review`. So the collection ships no issue-tracker workflow, treats a spec, ticket or plan only as a **Source** the person supplies, names no skill outside itself, and avoids trigger words that another collection's model-invoked skills react to. `npm run check` enforces the last two on every file a promoted skill ships. This is a deliberate departure from the pattern of keeping such rules as prose only: until 0.3.0, `s6-implement` called a `tdd` skill from another collection when one was installed, and only a review caught it.

Skill names cannot clash: every skill is `s<N>-<name>`. Since 0.5.0 the plugin is named `problem-solving` ([ADR 0003](./0003-ship-the-plugin-from-a-subfolder-named-problem-solving.md)); its slash namespace clashes only with another installed plugin of that exact name, and the `s<N>-` prefix still keeps every skill name unique. The marketplace stays `evanscastonguay`. Trigger words might. The step-2 variant was named `s2-grill-me`, and the concern was that typing it puts "grill" in the conversation, which a neighbour's model-invoked grilling skill names as its trigger, so a second interview with an incompatible protocol (every open question at once, against one decision per turn) could start beside it. It is renamed `s2-interview` in 0.3.0, while the collection is pre-1.0.

The live check below did not reproduce that conflict: with both plugins installed, typing `/s2-grill-me` never started the neighbour's grilling skill. The rename stands, because it shipped, the old name also borrowed the neighbour's term for its own skill, and renaming back would cost users a second change for no gain. The trigger-word check stays as a cheap guard, but it rests on a risk that was inferred, not observed. Drop it if it ever blocks a wording a skill needs.

## Verification record: coexistence, 2026-11-30

Claude Code 2.1.332, disposable `CLAUDE_CONFIG_DIR`s, plugins installed from the GitHub marketplaces unless noted.

- **Alone.** `evanscastonguay-skills@evanscastonguay` 0.3.0 installed 7 skills (`s1-explore`, `s2-clarify`, `s2-interview`, `s3-define`, `s4-solutions`, `s5-plan`, `s6-implement`). All 7 carry `disable-model-invocation: true` and `policy.allow_implicit_invocation: false`, and no installed file contains "grill". codex-cli 0.163.0 (disposable `CODEX_HOME`) installed the same 7 at `skills/problem-solving/<name>/`, and the skills CLI lists the same 7.
- **Beside the neighbour.** With 0.3.0 and the neighbour's plugin (27 skills, version 1.3.2) installed together, the two skill lists share no name.
- **Trigger word.** Headless sessions (`claude -p --output-format stream-json --verbose --max-turns 3`, empty working directory) with the same migration plan as input, three runs each. Control: 0.2.0 installed from a local folder at tag `v0.2.0` beside the neighbour, invoking `/evanscastonguay-skills:s2-grill-me`. Treatment: 0.3.0 beside the neighbour, invoking `/evanscastonguay-skills:s2-interview`. In all six runs the model made no Skill tool call, so the neighbour's grilling skill never loaded, and each run followed this collection's protocol (an ordered list of open decisions, one question with a recommended answer). One control run stopped at the turn limit.

Not tested: a person typing "grill me" in plain words (which starts the neighbour's skill whatever this collection is called), other harnesses, and longer sessions.

## Considered options

- **Ship spec, ticket and triage skills.** Rejected: that is a delivery workflow bound to an issue tracker and per-repo setup, a different product from a six-step thinking method that also runs in a chat with no repository, and it would duplicate the neighbour's skills.
- **Remove every mention of spec, ticket and plan.** Rejected: they name things a person supplies, not another collection's skills, and they are how output from a tracker, or from another collection, reaches a step. Steps read them only if supplied, and work without them.
- **Keep `s2-grill-me` and rely on the harness, or add a "this skill takes precedence" line.** Rejected before the live check, on the belief that a harness could not tell which interview the person meant; the check later found no conflict, and the rename stands for the reasons above. A precedence line aimed at another collection still names it by implication and goes stale.
- **Add precedence lines for overlapping model-invoked skills (`tdd`, `pr`, `code-review`).** Rejected: they complement a step (test-first, a pull request body, a review) rather than contradict it.
- **Keep the rules as prose only.** Rejected for the reason above.
