# Can a first-time learner write and repair a Python program?

This is an offline facilitator kit. No participants have been measured by the kit itself. The study examines introductory output, independent transfer and recovery. It cannot establish mastery of the whole course. Keep its results separate from the [competitive evaluation](../competitive-evaluation-protocol.md), which starts timing at app launch.

## Before the first session

1. Record the exact build revisions (baseline `4ba0727af35a033df05a0dc7147c6f5b4027bf0e` and the candidate under test), device, OS, browser or WebView, actual runner, accessibility setup and cache state for the comparison. Use fresh disposable profiles, the same device configuration and the same plain Python practice editor for the independent tasks. Verify both builds open and can run Python before enrolling anyone.
2. Decide group sizes, stop date and the scope of the claim before seeing outcomes. Use separate parallel groups. Include people new to programming and learners who previously struggled. For separate experience or device groups, use separate rosters. A small pilot can reveal teaching problems but cannot prove population success rates.
3. From the repository root with dependencies already installed, create a **new** private local roster outside the checkout. The example creates six randomized blocks of two slots each. Use a fresh filename each time. The tool uses no network and adds no telemetry to ProofPath.

```sh
node --import tsx scripts/python-trial.ts init 6 > "$HOME/python-pilot.csv"
```

On Windows, save UTF-8 without a byte order mark. Use a local plain-text editor to preserve IDs and dates. Keep the header, rows and commas unchanged. Never commit or upload the roster. Store it on a restricted device. Set the deletion date in advance. Keep contact and consent records outside the roster. Do not capture submitted code, names, screenshots, recordings or free text. Publish only aggregated results when the group size permits safe reporting.

## Session card

Read aloud before assigning the next unused slot.

> We're testing how the lesson explains Python. You can ask for help, skip any task or stop. We record completion, seconds to first output, whether you needed help and a follow-up result in seven days. We will explain who can see this, when we delete the record and how you can withdraw. Would you like to take part?

Provide the actual local privacy and withdrawal details before accepting a response. Proceed only with voluntary consent. Keep an unused row blank if a learner declines. Assign the next slot without selecting the build based on the learner. Use the same learner's random ID for the follow-up. Remove the row if consent is withdrawn and report withdrawals as a separate aggregate when permitted.

Record `yes` under `consent`, then the session date under `start` as YYYY-MM-DD. Read only the prompt for each task. Use a stopwatch. Allow normal accessibility accommodations in both arms. Standard lesson text is available for the first two tasks. Opening a solution or extra hint, receiving instruction or copying an answer counts as help. For independent probes hide the lesson, answers, completion tools and notes. Clear the practice editor between probes. Do not grade using the first lesson's extension check for a custom message.

| Field and time limit | Read to the learner | Observe |
| --- | --- | --- |
| `first` • 5 minutes | “Use the first lesson to make Python display the word Lake. Change the program and run it.” | Start when the first lesson is visible. Stop at exact output `Lake` after the learner edits the code. Record elapsed whole seconds rounded up, minimum 1. Leave `seconds` empty on failure or skip. |
| `intro` • 10 minutes | “Complete the first lesson's code check. Explain what the quotation marks do and which characters appear on the screen.” | Require a pass on their edited program and an explanation that quotes mark text and do not appear in the output. A green check alone is insufficient. |
| `transfer` • 3 minutes | “In the empty editor, make a sign. Show Open on the first line and Gate 2 on the second. Change just the gate to 5 and run it again.” | Verify both outputs in order. Accept any valid Python solution. Ask the learner to identify what changed. |
| `repair` • 3 minutes | “This should show Ready. Run it, find the problem and fix it. Explain the change.” | Supply only `print("Ready)`. Require correct output and identification of the missing closing quote. |
| `day7` • 3 minutes, seven calendar days later | “From an empty editor, show Train on one line and Track 3 on the next. Change 3 to 4 and run again. Explain how Python knows which part is text.” | Before any review, check both outputs and explanation. Record the actual visit date under `visit`. Use the same local time zone for all dates. |

Enter `solo` for independent success, `help` for assisted success, `fail` for an unsuccessful attempt and `skip` for an unattempted same-day task. Include starts interrupted by app failure. Finish the next task even when the prior one failed if the learner wishes. Leave **both** follow-up fields empty for absent, declined or out-of-window visits. The scorer treats them as pending through day seven and missed thereafter. Record build incidents, amount of outside practice and late visits only as non-identifying aggregate context. Do not silently substitute late successes.

## Score and interpret

Replace the final argument with the actual reporting date in the same time zone. Run after all same-day fields are complete. Re-run after every follow-up window closes.

```sh
node --import tsx scripts/python-trial.ts score "$HOME/python-pilot.csv" 2027-01-15
```

The tool prints group summaries and candidate minus baseline differences. It never writes a results file. An empty arm produces null estimates. A difference of 0.05 is five percentage points. A negative time difference means the candidate was faster. Pairing balances assignment only. No participant sees both builds.

- First run counts assisted and solo successes over all consented starts, with assisted counts reported separately. Target at least 95%. Interpret successful-run median under 180 seconds alongside failures and measured count to avoid hiding attrition.
- Introduction, transfer and repair count solo successes over all starts, including skipped tasks. Targets are at least 85%, 80% and 80%, respectively.
- Day seven counts solo successes over closed visits including missed visits. Target at least 75%. Compare with the observed-only fraction. Always report pending, observed and missed counts. Do not call an interim result final.
- Report raw counts, both arms, any withdrawals, missing observations, device limitations and uncertainty. A threshold flag describes the observed sample only. Review new errors even if the sample meets its targets. Never merge synthetic test fixtures with real observations.
