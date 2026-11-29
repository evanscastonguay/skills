# Narrow the collection to the problem-solving method

Until 0.1.1 this repository shipped the six-step method plus supporting skills: copies of the Reference repository's `tdd`, `handoff` and `ubiquitous-language`, and an original `fog`. The owner works on this repository with the Reference repository's plugin installed, so the copies duplicated skills already at hand, and they were drifting behind their source: the Reference repository has since retired `ubiquitous-language` for `domain-modeling` and moved the deep-module pages out of `tdd`. Anyone installing both plugins would also see two `tdd` skills. (The owner's own setup did not show this: verified 2026-11-28, this plugin was not installed and no skill was linked locally.)

We narrow the repository to the problem-solving method: `s1-explore` to `s6-implement` and the step-2 variant `s2-grill-me`.

- **Removed:** `tdd` (with its five reference pages), `handoff` and `ubiquitous-language`, with the `engineering/` and `productivity/` groups. Their replacements are the Reference repository's `tdd`, `handoff` and `domain-modeling`.
- **Dropped:** `fog` is original but is session orientation, not a problem-solving step, and the owner no longer uses it. It is deleted, not kept privately; Git history holds it.
- **Kept:** `s2-grill-me`. It began as a copy of the Reference repository's `grill-me` but is renamed and modified here, and dropping it would leave step 2's interview depending on another collection.
- **The Reference repository's plugin is a tool, not a dependency.** It may be used to work on this repository; no shipped skill requires it. `s6-implement` calls a `tdd` skill only when one is installed and otherwise runs the red-green loop itself, so [ADR 0001](./0001-the-reference-repository-is-the-structural-default.md)'s "nothing here depends on its plugin" stays true.
- **Kept for that tool:** `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md` and the "Agent skills" section of `AGENTS.md`. No skill here reads them, but the Reference repository's `to-tickets`, `triage` and `wayfinder` stop without them.
- **Docs pages:** the four removed skills keep their pages, marked archived, as `.agents/writing-docs.md` requires, so links from talks and older docs still resolve.

Considered and rejected: keeping `fog` as a private skill (unused), keeping the copies so the repository stays self-contained (it already is for what it ships, and the copies were drifting behind their source), and deleting the archived pages (a departure from the Reference repository with no verified finding behind it).

[ADR 0002](./0002-retire-editions-and-the-custom-build.md)'s verification record lists 11 installed skills; it describes 2026-11-28 and is left as written.
