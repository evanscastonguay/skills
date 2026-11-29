# tdd

> **Archived.** Removed in 0.2.0, when this collection narrowed to the problem-solving method. Its replacement is `tdd` in [mattpocock/skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd). [s6-implement](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s6-implement.md) still calls a `tdd` skill when one is installed.

## What it does

`tdd` builds a feature or fixes a bug test-first: one failing test, just enough code to pass it, then the next behaviour, with a refactor pass once everything is green. It carries the standards that make the loop worth running: tests that verify behaviour through public interfaces, mocks only where they belong, and interfaces designed to be testable.

Red and green are observed test results, never expected ones. When the agent cannot edit the source or run the tests, it still plans the cycles and writes the tests and changes, but it labels every run as not executed and keeps what it expects apart from what it saw.

## When to reach for it

Type `/tdd`, or the agent reaches for it automatically when a task fits: building a feature or fixing a bug test-first, asking for integration tests, or saying "red-green-refactor".

Reach for this when there is a concrete behaviour to build, with an input and an observable output, and you want tests that survive a refactor. When you want the whole change carried through to a pull request, use [s6-implement](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s6-implement.md) instead; it drives `tdd` for the test-first part.

## Red-green, one slice at a time

The leading idea is **red-green**: write the failing test (red), then only enough code to pass it (green). The first cycle is a **tracer bullet**, one test that proves a path works end to end. Each later cycle is a **vertical slice**: one test, one implementation, repeat, so each test responds to what the last cycle taught you.

Before the loop starts, the agent confirms with you which interface changes are needed and which behaviours matter most. Testing effort is finite, and that conversation spends it on critical paths instead of every edge case.

Two patterns the skill exists to prevent:

| Anti-pattern | The tell |
| --- | --- |
| Horizontal slicing | A batch of tests lands before any implementation, testing imagined behaviour and the shape of things |
| Implementation-coupled tests | A test breaks when you rename an internal function, though behaviour did not change |

Refactoring comes only after all tests pass, and never while red.

## It's working if

- It asks which behaviours to test before any test file exists.
- One test appears, fails, gets just enough code to pass, and only then does the next test appear.
- Test names read as capabilities ("user can checkout with valid cart"), not internals.
- Renaming an internal function breaks nothing in the suite.
- Every reported test run is either an observed result or explicitly marked as not executed.

## Where it fits

`tdd` is a **discipline another skill calls**: [s6-implement](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s6-implement.md) calls it for every test-first change, inside the last step of `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. You can also reach for it on its own whenever there is a behaviour to build and no full chain in play. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
