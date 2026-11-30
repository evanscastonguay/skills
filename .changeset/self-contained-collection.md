---
"evanscastonguay-skills": minor
---

The collection is now fully self-contained: no skill names or calls a skill from another collection, and nothing assumes one is installed. `s6-implement` runs its test-first loop itself and no longer calls a `tdd` skill. `s2-grill-me` is rewritten in this collection's own words: it orders the open decisions so each is settled before the ones that depend on it, gives a recommended answer and a reason with every question, and ends with a summary of every decision. The archived docs pages for the skills removed in 0.2.0 are deleted.
