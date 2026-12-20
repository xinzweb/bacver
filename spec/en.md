# bacver: Backward-Compatible Versioning 1.0.0

## Summary

A bacver version has three numbers, MAJOR.MINOR.PATCH. Move them like this:

1. **MAJOR** when something a caller relies on breaks or is taken away,
2. **MINOR** when behaviour is new or changed in a way existing callers do not have to react to,
3. **PATCH** for fixes that no caller relied on being wrong.

The first number answers one question: will my existing setup still work after I upgrade? If MAJOR did not move, it should.

## Introduction

Some projects ship every day. Their version numbers move fast, and a number that moves fast says little unless it is tied to one narrow promise. bacver ties the first number to the caller: the person, script or program that already uses your project.

A few things push in this direction.

- **A big feature nobody uses yet needs no MAJOR.** If callers do not touch it, they have nothing to react to. A new capability is an addition, and additions are safe.
- **Long-lived systems want quiet upgrades.** People who run a system for years prefer to stay on a line of releases where their applications keep working, with no code changes and no scheduled outage window. Many MINOR releases that never break anyone serve them better than rare, heavy MAJOR ones.
- **Judging MAJOR against MINOR is hard when the question is fuzzy.** "Is this change incompatible?" invites argument, and under a fast cadence the answer drifts. "Did something a caller depends on break or disappear?" is a question you can answer from the diff.

bacver keeps the familiar MAJOR.MINOR.PATCH shape and tools that understand it. What it changes is the definition of the first number, and it adds a few rules about batching, removal and announcement that make the definition easy to apply.

## The bacver rules

The key words "must", "must not", "should" and "may" in this document carry their usual meaning in specifications.

1. **The caller view decides.** A change is classified by what a caller already runs, reads, writes or depends on, never by how large or hard the change was inside the project.
2. **A caller is anyone or anything outside the project that uses it:** a person typing a command, a script, an alias, a file on disk, another program, a dashboard that reads what the project displays.
3. **A version has three whole numbers counted up from zero, MAJOR.MINOR.PATCH,** written without leading zeros and compared number by number, so 2.9.4 comes before 2.10.0.
4. **When a number goes up, the numbers to its right go back to zero.**
5. **One version covers the whole repository,** or whatever is installed and upgraded as one unit; there are no separate versions for its parts.
6. **Each release gets exactly one version, set by the most severe change in it.** One breaking change among a hundred fixes makes the release a MAJOR.
7. **A published version is frozen;** a correction ships as the next version.
8. **Adding is never breaking.** New commands, options, optional config keys and new information shown to callers are MINOR at most.
9. **Removing or renaming anything a caller can see or rely on is breaking.** This covers commands, options, config or state schema, and displayed information.
10. **Taking a feature away is breaking even when the feature is small or rarely used.**
11. **Changing a config or state schema so that old files or old readers stop working is breaking.**
12. **Changing behaviour on purpose, without breaking callers, is MINOR.** If every existing invocation and file still works, the change is new behaviour, not a break.
13. **A fix is a PATCH when no caller relied on the wrong behaviour,** even if the output looks different afterwards.
14. **Deprecate before removing.** Announce the deprecation in a MINOR, name the replacement, and keep the old thing working through at least one more release before it goes.
15. **Remove only in a MAJOR.**
16. **Announce every MAJOR with migration steps:** what was removed or renamed, what to do instead, and any tooling that does it for the caller.
17. **Versions below 1.0.0 are for early development.** Nothing is promised, callers are told so up front, and in 0.y.z a break raises y instead of MAJOR.
18. **Release 1.0.0 when the first caller relies on the project.** From then on, rules 8 to 16 apply in full.
19. **Pre-release labels and build metadata,** if you use them, are written as in SemVer 2.0.0 and carry no extra rule here.

The adding-versus-removing asymmetry is the one behind foreign keys in a relational database. Adding a key is safe, because nothing refers to it yet. Dropping a key can cascade into everything that referred to it. Callers hold references to your project the same way: the new thing has none, the old thing has many.

## FAQ

### How is this different from SemVer?

The numbers and the shape are the same. SemVer ties MAJOR to an incompatible change in a declared public API, and leaves "public API" for the author to define. bacver ties it to the caller view and lists what that includes. A behaviour change alone is MINOR. A removal of something a caller can see is MAJOR, even if the project would not call it API. bacver also states the batch rule (most severe wins) and the one-version-per-repository rule outright.

### What about a bug fix that callers depended on?

The caller view applies here too. If you know that a caller relies on the old, wrong behaviour and the fix would break them, the fix is breaking for that caller. Keep the old behaviour behind a new option (an addition, so MINOR) or ship the fix in a MAJOR with migration steps. If you know of no caller that depends on it, it is a PATCH, even when the output now looks different. The judgement is yours; the question is not "was it documented?" but "who relies on it?"

### How often may MAJOR move?

As often as callers are broken, and not more. Nothing forces a MAJOR on a schedule, and there is no cap. Each MAJOR is a decision, so batching several removals into one is kind to callers. Never hold a MAJOR back to keep the number low when something did break, and never move it when nothing did.

### What counts as a caller?

Anyone or anything outside the project that invokes it, reads its output or stores its files. People who work on the project's internals are not callers, and neither are unreleased changes. If you cannot say who your callers are, because the project is a library with a large unknown downstream, bacver is a poor fit: treat every public name as relied upon and use SemVer.

### Does a big feature need a MAJOR?

No. A new feature is an addition, and existing callers do not have to do anything about it. Size is not the test.

### Does a changed display count as breaking?

Only if something a caller reads or parses is gone or changed shape. Purely additive output is MINOR. Dropping information someone was reading, or replacing it with a different format that their script or eye no longer matches, counts as a removal under rule 9 and is MAJOR.

## Comparison with SemVer 2.0.0

This is a summary, not a quotation. Read the original at [semver.org](https://semver.org).

| | SemVer 2.0.0 | bacver 1.0.0 |
|---|---|---|
| MAJOR | Incompatible change to the declared public API | Something a caller relies on breaks or is taken away |
| MINOR | Backward-compatible new functionality; deprecation of public API | New things and changed behaviour that callers need not react to; deprecation announced |
| PATCH | Backward-compatible bug fixes | Fixes that no caller relied on being wrong |
| What counts | Whatever the author declares as public API | Whatever a caller can see or rely on, listed in rules 9 to 11 |
| Mixed changes in a release | A major may also include minor and patch changes | The most severe change decides the one number |
| Scope of a version | The package | The whole repository, or the unit installed together |
| Behaviour change alone | Depends on the API definition | MINOR |
| Deprecation | Announce in a MINOR before removing in a MAJOR | The same, with at least one full release between notice and removal |
| Migration steps | Out of scope | Required with every MAJOR |

## Prior art

bacver is not the first scheme to loosen the link between version numbers and API size. Two worth reading:

- [ComVer](https://staltz.com/i-wont-use-semver-patch-versions-anymore), Compatible Versioning, by André Staltz.
- [BreakVer](https://taoensso.com/break-versioning), Break Versioning, by Peter Taoussanis. It is a different scheme with a similar name; it is not the same rule.

## In practice

The public repository [ccxp-skills](https://github.com/xinzweb/ccxp-skills) uses one version for the whole plugin and release notes with fixed blocks for deprecations, removals and migrations. Its [releases](https://github.com/xinzweb/ccxp-skills/releases) are real examples, three of them in short:

- **[10.0.0](https://github.com/xinzweb/ccxp-skills/releases/tag/ccxp-skills--v10.0.0), a MAJOR.** Its notes have a "Why MAJOR" section: some helper scripts that other scripts could call were removed, and so was a skill that had been a deprecated alias of another. The notes list what was removed, what to call instead, and the owner steps after updating.
- **[9.3.0](https://github.com/xinzweb/ccxp-skills/releases/tag/ccxp-skills--v9.3.0), a MINOR.** New HUD information, a new hook and changed model-picking behaviour. Its notes say: "SemVer MINOR: new information, new hook, changed picker behaviour. Nothing removed or renamed." Behaviour changed and nothing a caller used was taken away, so the first number stayed.
- **[9.6.0](https://github.com/xinzweb/ccxp-skills/releases/tag/ccxp-skills--v9.6.0), an edge case.** The release notes say "nothing removed or renamed" and also say a documented mode of two commands "is gone". The project shipped it as a MINOR. Under rules 9 and 10 a documented mode that callers could use is something taken away, so this is the kind of call the rules exist to make, and arguably the kind that belongs in a MAJOR.

## About

bacver is written by the bacver contributors and licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source and discussion: [github.com/xinzweb/bacver](https://github.com/xinzweb/bacver). To suggest a change, open an issue or a pull request there.
