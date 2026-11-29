# Writing docs pages

Every skill in a promoted group (today only `problem-solving/`) has a human-facing **docs page** at `docs/<group>/<skill-name>.md`. The docs tree mirrors those group folders under `skills/`. There is no website: the page is read on GitHub. The page is not the skill and not a copy of `SKILL.md`. Skills in `misc/`, `in-progress/` and `deprecated/` get no page.

Every skill here is **user-invoked**: the agent never fires them for you, so _you_ are the index that has to remember they exist and when to reach for them. That memory is **cognitive load**. A docs page relieves it: it orients one reader around one skill so they can hold it in their head, know when to reach for it, and see where it sits in the collection.

Act whenever a promoted skill is added, renamed, or has its behaviour changed: create or re-sync its docs page. A rename moves the file too (`docs/<group>/<old>.md` to `docs/<group>/<new>.md`), and a skill that moves between groups moves its page to the matching folder. A skill moving out of a promoted group loses its page; one moving in gains a page. A promoted skill that is removed outright keeps its page as an **archived** page: leave the body as it was and open it with a blockquote notice (`> **Archived.** ...`) naming the version it was removed in and any replacement, so links to it keep resolving. An archived page stays in its original folder even after its group is removed, so its link keeps working.

**Every link is absolute.** A link to another skill's page points at `https://github.com/evanscastonguay/skills/blob/main/docs/<group>/<name>.md`; a link into the repo points at its full `https://github.com/evanscastonguay/skills/...` URL. Pages are read on GitHub, in forks, and in installed plugin copies, and a relative path breaks in the last of these.

The page opens with an H1 naming the skill (`# s3-define`), because GitHub shows the file as is.

## Page structure

Fill the template below, keeping its order. The **fixed frame** (`## What it does`, `## When to reach for it`, `## Where it fits`) appears on every page. `## Prerequisites`, the free-form middle, `## Common questions` and `## It's working if` carry only what this skill needs; delete the rest.

`Common questions` and `It's working if` are where the page stops summarising the skill and starts answering the reader's own situation. Each has a bar to clear, below.

**A page carries no install commands.** Install wording lives in the README, copied from [the install block](./install-block.md). A page that writes its own copy drifts from it.

<page-template>

# <skill-name>

## What it does

One or two plain-language paragraphs. Lead with the skill's one-sentence job, then state the **defining constraint**: the single fact that makes this skill behave differently from the obvious default (for `s4-solutions`: it always gives three genuinely distinct options before recommending one). Write it as a plain declarative sentence, never a labelled aside like "The key thing:". This line is the most valuable on the page; never omit it.

## When to reach for it

Two beats, both effectively always present:

- **Invocation mode.** A user-invoked skill: "You invoke this by typing `/<name>`, and the agent won't reach for it on its own." A model-invoked skill: "Type `/<name>`, or the agent reaches for it automatically when a task fits."
- **Trigger boundary.** "Reach for this when …". Where the skill is confusable with a sibling, add the other half: "for <X> instead, use [<sibling>](https://github.com/evanscastonguay/skills/blob/main/docs/<group>/<sibling>.md)."

## Prerequisites

Optional: include only when the skill needs something in place to work, and omit the heading otherwise. Covers a **workspace it writes into** (`s5-plan` writes the plan file), **prior work** it reads (`s6-implement` reads a spec, ticket or plan), or **tooling** (`s6-implement` needs a Git repository and a way to run the tests). A stateless skill that runs anywhere has no prerequisites.

## <free-form middle>

One to three short sections, in the skill's _own vocabulary_, that make it click: the loop it runs, the artifact it produces, the fork it makes, the one anti-pattern it kills. There is no prescribed heading.

The single non-negotiable: **surface the skill's leading word** (_red-green_, _save point_, _small change, fast feedback_). The reader learns what the skill _is_, and the word they will later think with to _reach for_ it.

## Common questions

The questions readers really ask about this skill, each in bold with the answer beneath it. No sub-headings.

**Real questions only.** Hunt for them before you write any:

- **This repo's issues.** `gh issue list --repo evanscastonguay/skills --search "<skill-name>" --state all`.
- **`CHANGELOG.md`.** Anything renamed, moved, or behaviourally changed raises a "where did it go?" that the page has to answer.
- **The talks.** [evanscastonguay/talks](https://github.com/evanscastonguay/talks) holds the talk and training guides where the method was taught; questions raised there count.

Write only questions the hunt found. A skill nobody has asked about has no `## Common questions` section; a thin skill does not get padded to match a rich one. Order them by how often each comes up, sharpest first, and say the unflattering thing where it is true.

## It's working if

A few bullets naming what the reader sees when the skill is doing its job, each checkable without opening `SKILL.md`: a signal in their own work or in the trace in front of them. Omit the heading where the tells stay vague.

## Where it fits

Always present, in a sentence or two:

- **Role.** A **chain step** (`s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`) or a **step variant** that stands in for one step (`s2-grill-me` for step 2).
- **Neighbours.** The one or two siblings that matter, each with a because-clause, linked absolutely.
- **The map.** Point to [the README reference](https://github.com/evanscastonguay/skills#reference), so this page stays a node and never redraws the whole collection.

</page-template>

## Conventions

- Explain the **why**, not the process. The page orients; it never reproduces the `SKILL.md` steps or templates.
- **Never name the author.** State the substance as a plain claim about the skill. Quoting a _user_ stays fine and stays anonymous ("one user reported …").
- Use the skill's **leading words** so the page and the skill speak one language, and use the terms in [`GLOSSARY.md`](../GLOSSARY.md) where one exists.
- **Branches go in a table or a list, never in a paragraph.** Where the page presents a choice, the reader scans for the one row that matches their situation.
- Keep the page itself low-load: no spare headings, no restated links.

## Done when

- The page exists at `docs/<group>/<name>.md`, and no stale page survives a rename or group move.
- The page writes no install command of its own.
- `## What it does` states the defining constraint, as plain prose.
- The page names no author and quotes no author.
- `## When to reach for it` states invocation mode and the trigger boundary.
- `## Where it fits` names the role and links to the README reference.
- A prerequisite is stated where one exists, and the section is absent where none does.
- The middle surfaces the leading word.
- Every multi-way branch is a table or a list.
- The hunt for real questions ran (issues, changelog, talks), and `## Common questions` holds only what it found, or is absent.
- Every `## It's working if` bullet is checkable without opening `SKILL.md`.
- The sections appear in the template's order.
- Every link is absolute, and every one resolves.
