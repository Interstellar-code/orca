# Software Factory Concept Brief

- **Author:** Rohit Sharma
- **Date:** 2026-12-06 (decisions folded in 2026-12-07)
- **Status:** Gap review complete; all 18 design decisions taken (see [Decisions](#decisions)). Pilot prerequisites still unproven live.

## Overview

Run a bug-fix queue from Dart. Orca picks up eligible work, assigns it to a fixed pool of three or four reusable worktrees ("lanes"), and prepares a verified pull request. The human requests changes or approves in Dart. GitHub hosts the pull request and still enforces repository rules, but it is not a second human approval surface.

The work ships in two phases (decision 1):

1. **CLI pilot.** One Orca scheduled automation runs a coordinator prompt that drives the `orca dart`, `orca orchestration` and `gh` CLIs on one execution host. No plugin.
2. **Plugin phase.** Once the pilot loop is proven, package setup, the coordinator prompt and a sidebar status panel as an Orca plugin.

### Factory setup and queue scope

Before enabling the factory, an operator binds one Orca repository and its execution host to a Dart connection, an exact full-path Dartboard and an exact intake status. The pilot runs everything (coordinator schedule, lanes, Dart token, state file) on **Orca Ubu 7of9**; the Mac only watches (decision 2).

Dart exposes no workspace id and Orca holds one Dart token per host, so the binding is the token's user id + full-path Dartboard title + status names, plus a fingerprint of `orca dart config`. Every run re-reads `orca dart config`, requires the exact board and status names, lists with `--dartboard` and `--status` (server-side filters), pages with explicit order up to the 250-row cap, then re-checks each row's board and status client-side. Any mismatch, unknown name or changed config fingerprint pauses dispatch and new merges, preserves active work, and is reported in Dart or, if Dart is unreachable, in Orca run history (decision 10). A 429 ends the run; the next run retries.

A task or imported GitHub issue does not select a repository by naming one in its text.

**Dart setup is manual for the pilot** (decision 11): Orca's Dart CLI cannot create boards or statuses, so the operator creates the factory board and statuses in Dart by hand. Initialization only validates them and lists what is missing.

**The factory gets its own Dart account** (decision 3). Dart's API reports comment authors and task editors as a name or email, never a user id. If the coordinator wrote with the human's token, its writes and the human's approvals would be indistinguishable. The execution host's Orca Dart connection uses the factory account; approvals count only from allow-listed human accounts other than the factory's.

### Orca plugin packaging (plugin phase)

The plugin host API has no Dart, GitHub PR, orchestration dispatch or model/effort methods, so the plugin is a setup and status shell around the CLI coordinator, not the engine. Its worker is a trusted Node process that can run `orca`, `gh` and `git`; it always runs on the desktop, even when agents run elsewhere.

- **Schedule.** Plugin-created automations pause automatically when the plugin is disabled, removed or blocked, and stay paused on reinstall (`src/main/plugins/contributions/plugin-automation-ownership.ts`). But `automation.create` cannot set a precheck, extra agent arguments, model or effort. The pilot therefore creates the schedule with the `orca automations create` CLI (with `--precheck`); for the plugin phase, ask Orca to add precheck and extra-args to `automation.create` (decision 9). CLI-created schedules never auto-pause, so the kill switch below is mandatory.
- **Worker instructions.** `contributes.skills` is reserved and must stay empty, and `orca skills install` installs only Orca's bundled skills. The factory's worker instructions travel in each orchestration task spec, versioned with the factory (decision 16).
- **Initialize command.** A **Software Factory: Initialize** command (needs `main` and `trusted-worker`) starts from the selected Orca project, validates the Dart binding and statuses through the `orca dart` CLI, stores the binding, and creates the schedule disabled. Installing the plugin never enables intake.
- **Version floor.** `engines.orca >=1.4.276`, guarding newer host calls with `orca.host.has` (decision 18).

### Kill switch

Every coordinator run first reads an `enabled` flag in the factory state file and exits if it is off (decision 9). This makes an orphaned or CLI-created schedule harmless. In the plugin phase the panel's intake switch sets this flag and pauses the schedule; running workers finish their current job.

## User journey

Status names below describe roles, not existing Dart columns. The live configuration returned `To-do`, `Doing`, `Done`, and `Cancelled`; the operator adds the factory statuses by hand and maps them before any automation is enabled. Existing `To-do` tasks must not be picked up by accident.

```mermaid
flowchart TD
    A[Create bug or related batch in Dart] --> B[Move to Ready for factory]
    B --> C{Orca lane available?}
    C -->|No| Q[Stay queued in Dart; no lane claimed]
    Q -->|Later scheduled run| C
    C -->|Yes| D[Doing: investigate, fix, and verify]
    D -->|Cannot proceed| X[Show blocker and next action in Dart]
    X -->|Resolved| D
    D -->|Verified| R[Ready for review: summary, checks, exact commit]
    R -->|Changes requested in Dart| D
    R -->|approve sha reply in Dart| G{GitHub merge confirmed?}
    G -->|Blocked| M[Show reason in Dart; keep lane attached]
    M -->|Blocker clears| G
    G -->|Merged| Z[Done in Dart]
```

A changed PR commit or changed review contents invalidate approval and send the task back to review. A batch has one Dart review task, one PR, and one approval. Batch bugs only when all belong to the same configured queue and share a cause or overlapping changes that should be reviewed together. Do not batch unrelated fixes merely to fill a lane.

### Reviewing and approving (decisions 4 and 5)

1. When a fix is verified, the coordinator posts an **evidence comment** on the Dart task: summary, check results, diffstat, the commit SHA, and a GitHub link pinned to that exact commit (`/pull/N/commits/<sha>`). The human reads the diff on GitHub and decides in Dart. Full diffs are not copied into Dart: Orca does not use Dart docs or attachments and Dart publishes no comment size limit.
2. The human approves by **replying to the latest evidence comment** with `approve <sha>` (at least 7 characters of the SHA).
3. On each run the coordinator accepts the approval only if the reply's author is an allow-listed human (not the factory account), its parent is the latest evidence comment, and the SHA matches the current PR head. Otherwise it voids the approval and posts "re-review needed".
4. The coordinator merges with `gh pr merge <n> --match-head-commit <approvedSha> --squash`, so GitHub refuses the merge if the head moved. (Orca's own merge uses the same fence in `src/main/github/client/merge/merge-pr.ts`, but the `orca` CLI does not expose it.)
5. The coordinator marks Dart `Done` only after `gh pr view --json state,mergedAt,mergeCommit` shows `MERGED`. Any other result stays pending and is reconciled on the next run.

### Change requests (decision 12)

A change request is a Dart status move back to the working status plus comments. The coordinator collects new comments from allow-listed humans since the last processed comment id and passes them to the worker marked as untrusted input. Workers do not read the Dart thread themselves, and comments from other authors never reach a worker.

### How work enters the queue (decision 11)

| Starting point            | What the operator does                                                                                                                                                                                           | When the factory acts                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| No bugs                   | Nothing. The factory can be initialized with an empty queue.                                                                                                                                                     | A scheduled run with no eligible items reconciles existing work and exits without claiming a lane. |
| One bug found by a person | Create a Dart task with expected and actual behavior, a reproduction, and evidence.                                                                                                                              | Move that task to the configured Ready status.                                                     |
| One visual bug            | Same flow. Put screenshots or recordings as **image links in the description**, plus screen, viewport or platform, and expected appearance. Orca drops Dart attachments, so uploaded files never reach a worker. | Move it to Ready when the links are reachable by the worker.                                       |
| GitHub issues             | Pilot: file the bug in Dart directly with the issue URL. Orca has no issue-to-Dart import, and whether Dart's own GitHub integration imports issues is unconfirmed.                                              | Move each unrelated fix to Ready separately.                                                       |
| Related bugs              | Create one Dart batch task and **list its members as task links in the description** (the `orca dart` CLI cannot read or write subtask links). Say why one PR should address them.                               | Move only the batch to Ready. It consumes one lane and gets one PR and one approval.               |

The factory does not scan GitHub for new work. Dart is the queue even when GitHub is the source of the bug report.

Later Orca follow-ups (not pilot): attachment URLs in Orca's Dart mapping, relationship flags in the `orca dart` CLI, issue import.

## Technical flow

```mermaid
flowchart TD
    A[Scheduled run; precheck skips if lock held] --> S{Kill switch on?}
    S -->|Off| N[End run]
    S -->|On| B[Take run lock; verify Dart binding; reconcile state file]
    B -->|Binding fails| P[Pause; preserve work; report]
    B -->|Binding valid| C{Actionable work?}
    C -->|Eligible task and free lane| D[Check worker profile on host; claim task and lane in state file]
    D --> E[worker-start fresh session in the lane]
    E --> F[Worker: fix and run checks]
    F -->|Blocked| H[Write blocker to Dart]
    F -->|Verified| I[Open or update PR; post evidence comment]
    C -->|Change requested| E
    C -->|approve sha reply| J{Author, parent and SHA valid?}
    J -->|No| I
    J -->|Yes| K[gh pr merge --match-head-commit]
    K -->|Blocked| H
    K -->|MERGED confirmed| L[Dart Done; release worker; reset lane]
    L -->|Reset verified| M[Lane back in pool]
    L -->|Reset uncertain| U[Lane out of service]
    C -->|Nothing actionable| N
```

- **Scheduled runs are lossy hints** (decisions 8 and 9). Orca starts a new scheduled run even while the previous one is still working; it only folds runs that are still starting (`src/main/automations/automation-trigger-runs.ts`). Missed runs beyond the grace window are dropped. So every run fully reconciles from the state file, Dart and GitHub. A `--precheck` skips a scheduled run while the lock is held, and the coordinator takes an exclusive claim in the state file first and exits if it loses. "Run now" bypasses the precheck, so the claim is the real guard.
- **The state file is the system of record** (decision 7). A file the factory owns on the execution host, outside the lane worktrees, records each task, lane, dispatch attempt, PR, approval and pending external operation as write-ahead intent with idempotency keys. Orchestration Runs are not the record: Orca deletes a settled Run after 24 hours (`src/main/runtime/orchestration/db/maintenance/settled-run-retention.ts`), shorter than a lane can wait for review. Dart writes are last-writer-wins, so Dart only mirrors progress for humans.
- **Recovery.** Before retrying an unknown dispatch, inspect `worker-show`; `stop_unknown`, `release_unknown` and `lost` mean the agent may still run, so the lane is not freed. Before retrying an unknown merge, read the PR state from GitHub.
- **Orchestration** dispatches workers and is enabled under Settings → Experimental on the execution host for the pilot (decision 17). Orchestration tasks are per-dispatch envelopes carrying the worker instructions in their spec.
- **GitHub** still enforces checks and branch rules. A Dart approval is not a GitHub required review.

### Repo eligibility (decision 6)

At setup and on every run, the coordinator reads rulesets with `gh api repos/{o}/{r}/rules/branches/{base}` and classic protection with `gh api repos/{o}/{r}/branches/{base}/protection`. A repo is ineligible if either requires approving reviews or code-owner review, uses a merge queue, or cannot be read (403/404 counts as unknown, and unknown counts as ineligible). The result is recorded in run history.

### Worker configuration (decision 14)

Two operator-approved profiles, never selected by task text:

1. **Coordinator profile:** the agent (and optional model/effort via `--extra-agent-args`) the scheduled automation runs.
2. **Worker profile:** the agent, optional model and optional effort passed to `worker-start`. A profile is `{agent}` or `{agent, model, effort?}`; `--effort` needs `--model`, and neither works with `--terminal`. Claude, Codex, Copilot, Cursor, Antigravity, Grok, Muse, Pi and OMP take per-launch model and effort (OMP uses its own selectors and maps effort to its thinking level; see `src/cli/specs/orchestration-worker-specs.ts`).

Before each claim the coordinator runs `orca agent installed` and `orca agent models --agent <id>` on the host; a listed model can still fail at launch, so a launch failure is reported as a Dart blocker, never silently swapped. The coordinator records `launch.requested` and `launch.effective` from `worker-start --full --json`; the pilot tests whether `effective` reflects the real launch or only echoes the request.

### Lane lifecycle (decision 15)

A lane is a worktree, not a session. Each job gets a fresh `orca orchestration worker-start --worktree <exact lane selector> --agent ...` (no setup rerun), and `worker-release` once the worker is done. Orca has no lane-reset command, so the coordinator runs a scripted reset: confirm the worker exited, check `git status --porcelain` is empty, fetch, park the lane on a detached HEAD between tasks (so merged branches can be deleted), then start `factory/<taskId>` from the base branch. A failed or uncertain reset keeps the lane out of service. The pilot checks how Orca's worktree-to-PR link behaves when a lane changes branch.

## Factory status panel (plugin phase, decision 13)

Purpose: show what the factory is doing; Dart stays the control surface for work decisions.

- **Surfaces.** One components panel ("Software Factory", icon `rocket`) built from Orca's own controls, plus one status bar item ("2/4 lanes · 1 needs you", warning tone when a human or blocker is waiting). The status bar item keeps the plugin worker alive. Desktop app only; phone and browser users use Dart.
- **Contents.** (1) Health row: intake switch, binding (repo, host, Dartboard, intake status), last run with outcome, next run, data age per source, an error callout per failing source. (2) Lanes table: lane, Dart task link, state (Idle / Working / Needs human / Blocked / Merge blocked / Out of service), PR link with checks, time in state. (3) Ready queue count with the next few titles. (4) Merge blockers per PR.
- **Data flow.** The plugin worker reads the factory state file, the queue (`orca dart list`), PRs (`gh pr view --json`), runs (`orca automations runs`) and lanes (`workspace.list {includeStatus}`, `agents.list`), stores a snapshot in plugin storage and posts updates. It polls every 60 s with backoff, refreshes on agent and workspace events and on a Refresh button, and never shows a state the snapshot lacks.
- **Actions.** Intake switch, run now, take a lane out of service or return it (inline confirm), open the Dart task, PR or lane terminal. Ready, batching, change requests and approval stay in Dart. The panel never approves or merges.
- **Open point.** With the pilot on Ubu 7of9, the Mac's plugin worker must read the remote state file and schedule; `automation.list` reads only the local Orca. `--environment` on the CLI is the candidate route; unverified.

## Goals vs. Non-Goals

- **In scope:** CLI pilot, then Orca plugin packaging with a status panel; explicit repo-to-Dart scope; Dart intake; related batches; a bounded reusable lane pool; configurable coordinator and worker profiles; fixes with verification evidence; Dart-only human approval tied to a commit; merge outcomes visible in Dart.
- **Out of scope:** Workspace-wide intake, unreviewed merges, bypassing branch rules, one worktree per bug, automatic batching of unrelated bugs, assuming every existing task is eligible, merge-queue repos, full diffs inside Dart.

## Alternatives Weighed

- **Labels for intake:** Rejected by the author in favor of a visible Dart Kanban status.
- **GitHub as a second human approval surface:** Rejected by the author. GitHub still hosts the PR and can block the merge.
- **One worktree per task:** Rejected by the author in favor of a fixed, reusable lane pool.
- **Workspace-wide polling with client-side filtering:** Rejected; misconfigured intake could read or claim work outside scope.
- **Unfenced auto-merge or merge queue:** Excluded; only `--match-head-commit` enforces the approved commit.
- **Plugin from day one:** Rejected for the pilot; the plugin API cannot reach Dart, GitHub or dispatch, so it adds packaging, not capability.
- **Orchestration Runs or Dart as the system of record:** Rejected; Runs are deleted 24 hours after settling and Dart is last-writer-wins.
- **Factory using the human's Dart token:** Rejected; approvals could not be told apart from bot writes.
- **Installed skill or plugin MCP server for worker instructions:** Rejected for the pilot in favor of the task spec.

## Decisions

All taken on 2026-12-07 (Rohit accepted the recommended option for each). Gap ids in brackets refer to the research findings (A setup, B plugin, C review, D coordinator, E workers, F panel).

1. CLI pilot first; plugin later. [B-2, B-8]
2. Pilot on one host, Orca Ubu 7of9; the Mac watches. [B-6, E-5, F-4]
3. Dedicated Dart account for the factory; approvals from allow-listed humans only. [A-2, A-3, C-1]
4. Approval is an `approve <sha>` reply to the latest evidence comment; merge with `gh pr merge --match-head-commit`; Done only after `MERGED` is confirmed. [C-2, C-3, D-7, D-8]
5. Review in Dart means a summary plus a commit-pinned GitHub link. [C-4]
6. Repo eligibility preflight; unknown counts as ineligible. [C-6]
7. State file on the execution host is the system of record; Dart mirrors. [D-3, D-4, F-2]
8. Exclusive claim in the state file plus a precheck lock; every run reconciles fully. [D-1, D-2, B-3]
9. Pilot schedule via CLI with precheck; kill-switch flag read first on every run; ask Orca for precheck and extra args in `automation.create`. [B-3, B-4, D-5, E-7]
10. Validate board and status names every run and re-check rows client-side. [A-1, A-2, A-5]
11. Manual Dart setup; bugs filed in Dart; batches list members in the description; images as links. [A-4, A-6, A-7, A-8]
12. Coordinator relays only allow-listed human comments to workers, marked untrusted. [C-5]
13. Components status panel plus status bar item in the plugin phase, desktop only. [F-1 to F-6]
14. Separate coordinator and worker profiles; host checks before each claim; launch failure is a blocker. [E-1, E-2, E-3, E-6, E-8]
15. Fresh `worker-start` per job in the lane; scripted reset with detached HEAD; failed reset takes the lane out of service. [E-4, D-6]
16. Worker instructions travel in the orchestration task spec. [B-5]
17. Enable orchestration (Experimental) on the execution host. [D-3]
18. Plugin `engines.orca >=1.4.276`. [B-7]

## Still to verify in the pilot

1. Dart's behaviour on a non-matching filter value, its rate limits and token scope; whether Dart's GitHub integration imports issues.
2. Whether `launch.effective` reflects the real model and effort.
3. Overlapping runs, wrong-board rejection, stale-approval rejection, recovery after an unknown dispatch or merge result, and a failed reset keeping the lane out of service.
4. Orca's PR link when a lane changes branch.
5. The panel's remote read route to Ubu 7of9 (plugin phase).
6. One full loop: a change-request round, a confirmed merge, lane reuse, and one related batch with one PR and one approval. Measure how long lanes wait for humans or GitHub.

## Next steps

1. **Qualify the pilot before enabling intake.** Create the factory Dart account, board and statuses; verify the binding, repo eligibility, and one worker profile on Ubu 7of9.
2. **Exercise the coordinator manually before turning on its schedule.** Run the cases in "Still to verify" item 3 with "Run now".
3. **Prove the full loop**, then start the plugin phase.
