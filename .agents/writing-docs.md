# Writing docs pages

Each promoted skill has a page at `docs/<group>/<skill-name>.md`, read on GitHub. A page is not the skill and not a copy of `SKILL.md`: it helps a person remember the skill exists, know when to type it, and see where it sits in the method. Every skill here is user-invoked, so the person, not the agent, has to remember to reach for it.

## When to touch a page

| Change to the skill | Page |
| --- | --- |
| Added | Write it |
| Behaviour changed | Re-sync it in the same change |
| Renamed or moved to another group | Move the file to `docs/<group>/<new-name>.md` |
| Removed, or moved out of a promoted group | Delete it |

## Rules for every page

- It opens with an H1 naming the skill (`# s3-define`).
- **Links are absolute** (`https://github.com/evanscastonguay/skills/blob/main/docs/<group>/<name>.md`), because a relative path breaks in an installed plugin copy.
- **No install commands.** The README holds them, copied from [the install block](./install-block.md); a second copy drifts.
- Explain why the skill works the way it does; never restate its steps or templates.
- Use the skill's own words and the terms in [`GLOSSARY.md`](../GLOSSARY.md). Name no author.
- Put any choice between options in a table or a list, so the reader can find their row.

## Template

Keep this order. Delete an optional section rather than padding it.

<page-template>

# <skill-name>

## What it does

The skill's job in one sentence, then the **defining constraint**: the one thing it does differently from the obvious default (for `s4-solutions`: it always gives three genuinely distinct options before recommending one). Write it as a plain sentence. Never omit it.

## When to reach for it

"You invoke this by typing `/<name>`, and the agent won't reach for it on its own." Then "Reach for this when …", and where a sibling could be confused with it, "for <X> instead, use [<sibling>](<absolute link>)."

## Prerequisites

Optional. What must already exist: a file it writes into or reads (`s6-implement` reads a spec, ticket or plan), or tooling (`s6-implement` needs a Git repository and a way to run the tests).

## <the skill's leading idea>

One to three short sections, headed in the skill's own vocabulary, that make it click: the loop it runs, the artifact it produces, the mistake it prevents. Name the **leading word** the reader will think with (_save point_, _small change, fast feedback_).

## Common questions

Optional. Only questions people actually asked, found in this repo's issues (`gh issue list --repo evanscastonguay/skills --search "<name>" --state all`), in `CHANGELOG.md` (a rename or behaviour change raises "where did it go?"), or in the [talks](https://github.com/evanscastonguay/talks). Each question in bold, the answer below, most frequent first.

## It's working if

Optional. A few bullets the reader can check in their own session without opening `SKILL.md`.

## Where it fits

Its role, a **Chain step** in `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement` or a **Step variant** standing in for one step; the one or two neighbours that matter, each with a reason; and a link to [the README reference](https://github.com/evanscastonguay/skills#reference) for the whole method.

</page-template>

## Done when

- The page is at the right path, and no stale page is left after a rename, move or removal.
- `What it does` states the defining constraint, and `When to reach for it` states how it is invoked and when to use it.
- The leading word appears, `Where it fits` links the README reference, and every link is absolute and resolves.
- Optional sections are present only when they have real content.
