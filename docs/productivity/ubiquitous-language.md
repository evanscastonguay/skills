# ubiquitous-language

> **Archived.** Removed in 0.2.0, when this collection narrowed to the problem-solving method. Its replacement is `domain-modeling` in [mattpocock/skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/domain-modeling), which maintains the whole domain model rather than one glossary.

## What it does

`ubiquitous-language` extracts the domain terms from the current conversation into a glossary: each term with a one-sentence definition, the aliases to avoid, the relationships between terms, and a short example dialogue that uses them precisely. It also summarises what it found in the chat.

It is opinionated. Where several words name the same concept, it picks one canonical term and lists the others as aliases to avoid; where one word names several concepts, it flags the ambiguity and recommends how to split it. It keeps to domain language and skips generic programming terms and module names.

## When to reach for it

Type `/ubiquitous-language`, or the agent reaches for it automatically when a task fits: you want to define domain terms, build or harden a glossary, or mention "domain model" or "DDD".

Reach for this when you notice that you and the agent (or your team) use different words for the same thing, or the same word for different things, and the mismatch is starting to cause mistakes. For an ambiguity in one request rather than in the vocabulary, use [s2-clarify](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-clarify.md) instead.

## Prerequisites

A place for the glossary. The agent writes to the destination you give it, or your project's established glossary (such as `GLOSSARY.md`, keeping its existing format and terms), or otherwise `UBIQUITOUS_LANGUAGE.md` in the working directory. Without file access it gives the glossary in chat labelled **Unsaved**.

## One canonical term per concept

The leading idea is the **canonical term**: one word for one concept, used the same way by everyone, in conversation and in code. Most misunderstandings between a person and an agent are not about logic but about words, such as "account" meaning a customer in one sentence and a login in the next.

The glossary has the parts that make a term stick:

- a definition that says what the term is, not what it does
- aliases to avoid, so a synonym is a visible mistake
- relationships with cardinality ("an invoice belongs to exactly one customer")
- flagged ambiguities with a recommendation
- an example dialogue showing the terms used at their boundaries

Run it again later in the same conversation and it updates the glossary instead of starting over: new terms are merged in, definitions are revised, and new ambiguities are flagged.

## It's working if

- Each concept has exactly one bold term, with its rivals listed as aliases to avoid.
- The flagged ambiguities include a word you had been using loosely.
- Generic programming words (array, endpoint, function) are absent.
- An existing glossary keeps its format and earlier terms after the update.

## Where it fits

`ubiquitous-language` is a **reach-for-it-anytime standalone**. Its neighbours are [s2-grill-me](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-grill-me.md), because a long interview about a design is where loose vocabulary surfaces, and [s3-define](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s3-define.md), because a problem statement written in canonical terms means one thing to everyone who reads it. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
