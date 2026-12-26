// Existing awards measure the original preparation and supplied evidence.
// These are prompts for a separate, independent work sample. No gate, saved
// award or placement changes when a learner revisits the desktop project.
interface ProjectBrief {
  prepare: string[];
  preview: string;
  review: string;
}
export const projects: Record<string, ProjectBrief> = {
  "mission-cli-study-tracker": {
    prepare: ["functions-capstone", "assertions", "file-input", "parser-tests", "cli-arguments", "file-backed-cli", "cli-polish", "output-file"],
    preview: "Start by totalling two sessions in memory. Set aside the command-line options until you have read a file and tested your parser.",
    review: "Give a partner two input files with different totals. Ask them to discover the options from --help and run the tool without your help. Try a missing file."
  },
  "mission-python-data-cleaner": {
    prepare: ["strings-cleanup", "loops", "functions-capstone", "try-except", "file-input", "parser-tests", "rejected-row-report"],
    preview: "Start by cleaning a single topic label. Add file input only after you can preserve good rows when a neighbor fails.",
    review: "Have a reviewer add a quoted comma, a blank topic and an impossible date. Show the row numbers and explain what remained in the report."
  },
  "mission-professional-python-utility": {
    prepare: ["project-structure", "dataclass-models", "pytest-ci", "pyproject-metadata", "virtual-env", "installable-cli", "ci-precommit"],
    preview: "Use a new environment before installing your own package. Keep configuration and personal files out of the sample.",
    review: "Ask a partner to install the package outside your project folder. Reproduce a broken test, repair it, then run the command with different input."
  },
  "mission-python-integration-service": {
    prepare: ["type-hints", "regex-validation", "oop-service", "sqlite-persistence", "api-client", "testing-mocks", "integration-capstone"],
    preview: "Trace one request. Distinguish accepting a request from committing a row. Try the desktop service in learning/python/service.",
    review: "Send the same event twice. Restart on the same database and prove the count is one. Reuse the key with different data and check the original record."
  },
  "mission-python-api-resilience": {
    prepare: ["api-client", "testing-mocks", "api-retry", "rate-limiting", "api-caching", "circuit-breaker"],
    preview: "List which failures can be retried. Predict the attempts and total delay before introducing a controlled clock.",
    review: "Demonstrate a cache hit, an expired reply and a permanent failure. Show that retries stop and a duplicate request cannot double the total."
  },
  "mission-python-ops": {
    prepare: ["integration-review", "api-retry", "circuit-breaker", "env-config", "ci-workflow", "secrets-management", "deployment-strategies", "monitoring-basics"],
    preview: "Start locally with disposable records. Read the runbook in learning/python/service and predict the response to unavailable storage.",
    review: "Run the outage and recovery drill with a peer. Check what survived a restart, hand over the incident timeline and have the peer repeat the repair."
  }
};

export const skillEvidence = [
  ["Python", "Explain a fresh solution and adapt it after a requirement changes."],
  ["Retention", "Solve a new problem before review a week later. Record all assistance."],
  ["Algorithms", "Compare two approaches and defend time and space costs."],
  ["Debugging", "Reproduce a new fault and isolate the smallest failing case."],
  ["Testing", "Reject a plausible wrong solution while accepting a second correct one."],
  ["Backend", "Show the stored result after retries and a clean restart."],
  ["Recovery", "Restore a failed service and check data, not just status."],
  ["Collaboration", "Show a reviewer’s concern, your response and an independent rerun."],
  ["Interview", "Complete two fresh coding, SQL, design and discussion rounds with reviewers."]
] as const;
