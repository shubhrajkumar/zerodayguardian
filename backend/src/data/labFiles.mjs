// The bytes a hash lab hands out. The server keeps the exact same bytes, so the
// check is a recomputation and not a comparison against whatever the learner says.
export const LAB_FILES = {
  "patch-note": {
    title: "A one-line change note",
    body: [
      "change: rotate the deploy key",
      "owner: operations",
      "reason: the old key was in a screenshot",
      "rollback: restore the previous key from the vault",
      "approved-by: on-call lead",
      "",
    ].join("\n"),
  },
  "release-ticket": {
    title: "A release ticket body",
    body: [
      "release: 2027.01.02",
      "scope: lesson pages, progress storage",
      "risk: low",
      "checks: typecheck, build, deploy status",
      "note: no customer data touched",
      "",
    ].join("\n"),
  },
};
