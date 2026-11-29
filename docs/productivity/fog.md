# fog

> **Archived.** Removed in 0.2.0, when this collection narrowed to the problem-solving method. It is no longer published and has no replacement.

## What it does

`fog` rebuilds a plain-language "you are here" page for a long session and saves it as `fog.html`: the goal, what is done, in progress and left, what is waiting on you, and what every code and nickname in the conversation means. It replies in chat with a six-line summary and the link.

The page has two layers, and both are required: a short summary on top, and below it the complete itemized list of every plan item with its status. The summary may group; the list may not drop anything. When the list cannot cover every plan item, the page flags the gap in red rather than hiding it.

## When to reach for it

Type `/fog`, or the agent reaches for it automatically when a task fits: you ask where things stand, what is done or left, say you are lost, ask for a recap of the plan or status, or say "remove the fog of war".

Reach for this after hours of autonomous work, when you return to a session and cannot tell what happened, what is next, or what the agent is waiting for. When the work has to move to a fresh session or another agent instead, use [handoff](https://github.com/evanscastonguay/skills/blob/main/docs/productivity/handoff.md).

## Prerequisites

Python 3 and a folder it can write `fog.html` into (the working directory unless you name another place). Without Python or file access, the agent gives the same content in chat, labelled **Unsaved**, and nothing is remembered for the next run.

## Clearing the fog of war

The leading idea is the **fog of war**. After a long run of autonomous work you have not lost the plot, you have lost the map: the codes ("P4", "option B", a branch name) no longer mean anything to you, and you cannot see which part of the plan the agent is in. `fog` draws the map again in plain words, in layers, so you can stop reading as soon as you know where you are.

Three things make the page trustworthy:

- **Every reference decoded.** Each code or nickname the conversation used gets a plain sentence of meaning, and the page never uses a bare code.
- **Progress only with evidence.** An item is marked done only on a passing test, a commit or your confirmation.
- **Questions you can answer cold.** Each open decision says where it sits, what it refers to, the options with what each changes, and a recommendation.

The page is also its own memory. `fog.html` carries its state, so the next run reads it, reports what changed since last time, and rewrites the page; there is no other file.

## It's working if

- The six-line chat reply tells you where you are without opening the page.
- The count of listed plan items matches the plan, or the page says in red why it does not.
- You can understand every line of the page without scrolling back through the conversation.
- Nothing is marked done that you could not verify.
- A second run reports what changed since the first.

## Where it fits

`fog` is a **reach-for-it-anytime standalone**, useful at any point in a long session. Its neighbours are [s5-plan](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s5-plan.md), because the plan file is the list `fog` reports progress against, and [handoff](https://github.com/evanscastonguay/skills/blob/main/docs/productivity/handoff.md), because one orients you inside a session and the other carries the work out of it. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
