# Learning and reliability campaign

## Evidence chain

The 12 December 2026 replay used disposable profiles on the reviewed revision `0207450b`. All 624 unit and integration tests and six browser journeys passed before repairs. The independent controls still found a committed restore reported as unresolved, false local proof, 36 phrase-solvable Python checkpoints, five answers granting 71 lessons, and placement thousands of pixels below the viewport.

| Batch | Reviewed head | Merge | Qualification |
| --- | --- | --- | --- |
| [Restore and interaction](https://github.com/gthgomez/ProofPath/pull/57) | `dfefb65` | `7a6cb17` | [PR](https://github.com/gthgomez/ProofPath/actions/runs/48930366606) and [main](https://github.com/gthgomez/ProofPath/actions/runs/48930675088) |
| [Evidence, placement and practice](https://github.com/gthgomez/ProofPath/pull/58) | `ff3ffd7` | `9825b63` | [PR](https://github.com/gthgomez/ProofPath/actions/runs/48930910247) and [main](https://github.com/gthgomez/ProofPath/actions/runs/48931201873) |
| [Pilot and checkpoint repair](https://github.com/gthgomez/ProofPath/pull/59) | `0f0bc1e` | `9c75e5f` | [PR](https://github.com/gthgomez/ProofPath/actions/runs/48933027518) and [main](https://github.com/gthgomez/ProofPath/actions/runs/48933301765) |
| [Resume, recall and evidence](https://github.com/gthgomez/ProofPath/pull/60) | `e96166c` | `df700a5` | [PR](https://github.com/gthgomez/ProofPath/actions/runs/48933869027) and [main](https://github.com/gthgomez/ProofPath/actions/runs/48934310218) |

The learning and interface authors used separate worktrees and reviewed each other's frozen changes. The coordinator integrated the reviewed commits and owned browser qualification, sandbox output matching, eight thin-track lessons, starter and mission repairs. The Drive campaign ledger holds the matched captures, later revisions and final receipts.

## Acceptance controls

1. Run `npm ci`, `npm run verify`, `npm run build:web` and `npm run test:e2e` on the same checkout. Use the Node version in CI, install Chromium for Playwright and use a disposable browser profile. Confirm real validator failure before a repair. Inspect the pass counts and terminal scenario summaries.
2. Use `npm run --silent report:content -- --inventory` to inspect all active prompts, answer mappings and feedback. Review similarity flags by meaning. Preserve an attempted edition as history if its mapping differs. A pass still needs separate graded code and checkpoint work to complete a lesson. The additional two-line exercise is optional practice.
3. Check historical achievement, imported attempt, local run, edited draft and supplied verifier output separately. Inspect the downloaded packet and repeat after a fresh import. A learner-supplied manifest cannot establish execution on this device. A local test establishes only the checks that ran.
4. Preserve placement as access for the sampled skills. Mixed or stale responses earn no skip. Later earned work can supersede placement. The [practice score](readiness-model.md) retains the 10/10/40/30/10 weighting, the 59 and 69 caps and the existing mission gates. Review ratings record activity even if assisted. An assisted positive rating schedules an earlier unaided retry. Weekly activity uses UTC and excludes imported events.
5. Confirm restart and interrupted recovery on copies before any upgrade. Preserve both snapshots if durability cannot be established. Validate journal identity against the durable source. A pre-upgrade record that lost provenance without a matching mirror may remain unknowable. Web storage cannot offer an atomic compare-and-swap across browser tabs.

## Choices and limits

The sample lesson alternates an example, prediction, error diagnosis and independent application. The [IES practice guide](https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/20072004.pdf) supports spacing and interleaving examples with problem solving. [Dunlosky and colleagues](https://doi.org/10.1177/1529100612453266) rate practice testing and distributed practice highly. Neither source validates this product's exact intervals, score or transfer tasks.

Use the first five consenting beginners for formative usability. Seek four unaided completions and no confusion about imported evidence. For learning, compare unseen tasks in a counterbalanced study and repeat after seven days. Predeclare a meaningful effect and size the study accordingly. Record errors, help, corrections, explanations and attrition without collecting private code. No participant outcomes were measured here.

For rollback, preserve the pre-upgrade backup and journal. Revert presentation independently if necessary. Older SQLite writers can discard provenance, so use a verified forward repair for incompatible storage rather than downgrading over a live profile. Recheck the service-worker update and offline shell on any revert.

## Open qualification

- Issue [44](https://github.com/gthgomez/ProofPath/issues/44) needs an exact-build native runner trace. The strings lesson requires the fuller runner for unsupported method calls. Keep the runner-selection regression.
- Issue [45](https://github.com/gthgomez/ProofPath/issues/45) overlaps the existing private feedback policy. Preserve useful count-free guidance, and check for absence of private names, values and output. Keep the [device checklist](../../QA_CHECKLIST.md) open.
- A clean scoped dependency refresh removed the critical npm advisory. The remaining six high and sixteen moderate production-tree findings involve the Expo and React Native dependency graph. Plan a verified framework upgrade with native coverage before distribution. An advisory in a build dependency alone does not establish runtime exposure.

## Practice and runtime follow-up

Each lesson has a worked practice block and additional variations. Exercise
these with Run starter code or a Run rep button, separate from the graded draft. Keep the deliberate Python,
SQL and TypeScript faults. Their first error is part of the task. A successful
run alone does not demonstrate the requested change. For the Python integration
project, verify duplicate-topic totals, malformed inputs and independent
databases. The report must come from the learner's code.

Use `npx tsx scripts/check-native-webview.ts` after installation to run the
generated bridge under Chromium file URL restrictions with networking disabled.
The host now attaches its WebView ref. The install step builds Android-only data
scripts from local runtime files because file origins can block binary fetch.
It verifies the [SQLite extension](../third-party/sqlite3.md) against Pyodide.
Rebuild the scripts with `npm run prepare:sandbox-assets` if the runtime assets
change. Check APK size, peak memory, actual file access and cold launch on
physical hardware. The browser replay cannot measure those properties.
