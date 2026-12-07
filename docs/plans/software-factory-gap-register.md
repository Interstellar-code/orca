# Software Factory gap register

- **For:** [software-factory-concept-brief.md](software-factory-concept-brief.md)
- **Date:** 2026-12-07
- **Status:** Decided and folded into the brief on 2026-12-07. Kept as the single consolidated review doc: it holds the evidence behind each decision.
- **Sources:** six read-only research subagents (A setup and queue, B plugin packaging, C review and approval, D coordinator and recovery, E worker profiles, F sidebar panel), plus the first-pass review. Gap ids (A-1, B-3, ...) name the subagent finding behind each point. Nothing was run live: no Dart write, worker launch or merge.

## Corrections to the first-pass review

1. **OMP does take model and effort.** `worker-start` supports OMP model selectors and maps `--effort` to its thinking level (`src/cli/specs/orchestration-worker-specs.ts:49`). Only the online orchestration doc omits OMP. (E-1, verified)
2. **Plugin-created schedules do pause when the plugin goes away.** Disabling, removing or blocking the plugin sets `enabled: false` on every automation it created (`src/main/plugins/contributions/plugin-automation-ownership.ts:90`), and they stay paused on reinstall. Schedules created with the `orca automations` CLI are never paused this way. Unverified edge: a plugin folder deleted while Orca is closed may keep its schedule. (B-4, verified)

---

## Decisions to walk through, in order

Each item: what is true, the options, and the recommendation. Confidence: verified = read in code or docs; inferred = reasoned from them; unverified = needs a live test.

### 1. Pilot shape: CLI first or plugin first

- **Finding:** The plugin host API has no Dart, GitHub PR, orchestration or model/effort methods (plugin-host-api.md). Every real step needs the `orca` and `gh` CLIs anyway. The plugin adds one-click setup, the sidebar panel and automatic pause on disable. (B-8, B-2; verified)
- **Options:** (a) CLI pilot: one automation, a coordinator prompt, `orca dart`, `orca orchestration worker-start`, `gh`; wrap it in a plugin once the loop works. (b) Plugin from day one. (c) Plugin shell (setup + panel) around the CLI coordinator from day one.
- **Recommended:** (a). It proves the loop with the fewest moving parts, which is the brief's own staging.

### 2. Which machine runs what

- **Finding:** A plugin worker always runs on the desktop (the Mac), even when agents run elsewhere (plugin-authoring.md). `automation.list` reads only the local Orca. `worker-start --on` cannot reuse a terminal and a retry keeps only `--agent`, not model or effort (`remote-owned-start.ts:148`). Your house rule puts lanes on Orca Ubu 7of9. (B-6, E-5, F-4; verified)
- **Options:** (a) Everything on Ubu 7of9 for the pilot (coordinator schedule, lanes, Dart token); the Mac only watches. (b) Everything on the Mac for the pilot. (c) Coordinator on the Mac, lanes on Ubu via `--on`.
- **Recommended:** (a) for the CLI pilot. It keeps one host as the brief asks and follows the two-host rule. The panel (item 13) then needs a remote read route, which is the cost.

### 3. Dart identity for the factory

- **Finding:** Dart's API gives comment authors and task editors as a name or email, never a user id; `/comments/list` can filter by `author_id` on the server. Dart has no workspace id, and Orca holds one Dart token per host. If the coordinator uses your token, its writes and your approvals look identical. (A-2, A-3, C-1; verified from Dart's OpenAPI schema)
- **Options:** (a) A second Dart account and token for the factory host; accept approvals only from allow-listed accounts other than the factory's. (b) Your token plus an allow-list by name (cannot tell you and the bot apart). (c) Your token plus a fixed phrase (spoofable by the bot itself).
- **Recommended:** (a). It is the only option that makes "a human approved" provable. Cost: one Dart seat (pricing unchecked).

### 4. Approval format and merge fence

- **Finding:** Dart has no field Orca can write for an approved commit (`customProperties` is unused in Orca). GitHub's `gh pr merge --match-head-commit` refuses a merge if the head moved, which is the fence Orca's own merge uses (`merge-pr.ts:99`); the `orca` CLI does not expose that merge. `gh pr merge` success does not prove a merge under auto-merge or a queue. (C-2, C-3, D-7, D-8; verified)
- **Options:** (a) Coordinator posts an evidence comment with the commit; you reply `approve <sha>`; on each tick the coordinator checks the reply's author, parent and SHA against the PR head, merges with `gh pr merge --match-head-commit`, then confirms `state == MERGED` before Dart Done. (b) A Dart "Approved" status column with no SHA. (c) Add a custom field writer to Orca first.
- **Recommended:** (a). It needs no Orca changes and fails closed on a moved head.

### 5. Reviewing the change "in Dart"

- **Finding:** Orca does not use Dart attachments or docs; Dart publishes no comment size limit; Orca cannot patch an empty description. (C-4; verified for endpoints, size limits unverified)
- **Options:** (a) Evidence comment: summary, checks, diffstat and a GitHub link pinned to the exact commit; you read the diff on GitHub and approve in Dart. (b) Full diff in a Dart doc or attachment (new Orca code). (c) Full diff inline in comments (size risk).
- **Recommended:** (a). It changes the brief's "without leaving Dart" to "decide in Dart, read the diff on GitHub".

### 6. Repo eligibility check

- **Finding:** Orca blocks a merge on `REVIEW_REQUIRED` only after the PR exists (`getPRMergeBlocker`). An up-front check can read rulesets with `gh api repos/{o}/{r}/rules/branches/{b}`; classic protection needs admin rights and can return 403/404. (C-6; inferred for `gh api`)
- **Options:** (a) Preflight both at setup and every tick; treat "unknown" as ineligible. (b) Find out after the first PR.
- **Recommended:** (a).

### 7. Where the factory's records live

- **Finding:** Orca deletes a settled orchestration Run after 24 hours (`settled-run-retention.ts:6`, verified), shorter than a lane can wait for review. Dart writes are last-writer-wins. Plugin storage is reachable only from the plugin worker on the Mac; the coordinator agent cannot write it. (D-3, D-4, F-2)
- **Options:** (a) A state file the factory owns on the execution host, outside the lane worktrees, with write-ahead intent records; mirror progress to Dart comments. (b) Orchestration tasks as the record (the panel subagent's pick; loses history after 24 h idle). (c) Dart as the record.
- **Recommended:** (a), with orchestration tasks used only as per-dispatch envelopes. The panel then reads this file (item 13).

### 8. Overlapping runs and exclusive claims

- **Finding:** A new scheduled run starts even while the previous one is still working; Orca only folds runs that are still starting (`automation-trigger-runs.ts:90`). `--precheck` can skip a scheduled run, but only the CLI sets it, and "Run now" bypasses it. (D-1, D-2, B-3; verified code, parallel behaviour inferred)
- **Options:** (a) Claim in the state file first and exit if lost, plus a precheck that skips while a lock is held; every run fully reconciles. (b) Precheck only. (c) Claim only.
- **Recommended:** (a).

### 9. How the schedule is created, and the kill switch

- **Finding:** Plugin `automation.create` has no precheck, extra args or model/effort, but its schedules auto-pause when the plugin is disabled. CLI schedules have precheck and `--extra-agent-args` but never auto-pause. (B-3, B-4, D-5, E-7; verified)
- **Options:** (a) Pilot: CLI schedule with precheck, plus a kill-switch flag in the state file that every run reads first. Plugin phase: ask Orca to add precheck and extra args to `automation.create`. (b) Plugin API only, accept no precheck and the person's default model. (c) Kill switch as a Dart "Factory paused" task, so it also works from your phone.
- **Recommended:** (a), optionally adding (c) as a second switch.

### 10. Queue binding and filter safety

- **Finding:** `orca dart list` sends `dartboard` and `status` to Dart as server filters (`dart-params.ts:132`), but Dart ignores unknown params and `list` does not validate names against `/config`. Lists are capped at 250 rows, order is opaque, 429s are not retried, and descriptions need one extra read per task. (A-1, A-2, A-5; verified code, Dart's bad-value behaviour unverified)
- **Options:** (a) Each run: read `orca dart config`, require exact board and status names, list with explicit order and paging, then re-check each row's board and status client-side; pause on any mismatch or on a changed `/config` fingerprint. (b) Trust the server filter.
- **Recommended:** (a).

### 11. Dart setup and intake sources

- **Finding:** Orca cannot create Dart boards or statuses (A-4). Nothing in Orca turns a GitHub issue into a Dart task, and Dart's own GitHub sync is unconfirmed (A-6). The `orca dart` CLI cannot read or write subtask links (A-7). Orca drops Dart attachments, so screenshots never reach a worker (A-8). (verified for Orca)
- **Options:** (a) Pilot: create board and statuses by hand; file bugs in Dart directly; list batch members as task links in the batch description; visual evidence as image links in the description. (b) Add Orca features first (attachment URLs, relationship flags, issue import).
- **Recommended:** (a), with the Orca features as later follow-ups. You need to check whether Dart's GitHub integration imports issues.

### 12. Change requests from Dart

- **Finding:** `orca dart comment list` returns id, parent, author and text, but Orca does not pass Dart's `author_id` or time filters. Any commenter's text could steer the worker. (C-5; verified)
- **Options:** (a) The coordinator collects new comments from allow-listed humans since the last processed id and gives them to the worker marked untrusted. (b) The worker reads the thread itself.
- **Recommended:** (a).

### 13. Sidebar status panel

- **Finding:** A components panel with a long-lived worker (kept alive by a status bar item) draws with Orca's own controls, can run `orca`, `gh` and `git`, but is desktop-only; phone and browser clients see nothing. Proposed: a health row (intake switch, binding, last and next run, data age per source), a lanes table (task, state, PR, time in state), the Ready queue count, and merge blockers; the panel never approves or merges. (F-1 to F-6; verified docs) Full proposed section below.
- **Options:** (a) Components panel plus status bar item, desktop-only, Dart for mobile. (b) HTML panel for browser clients too. (c) Status bar only.
- **Recommended:** (a), built in the plugin phase. Depends on items 2 and 7: with lanes on Ubu, the Mac worker must read the remote state file and schedule (route unverified; `--environment` is the candidate).

### 14. Worker and coordinator profiles

- **Finding:** `--effort` needs `--model`; neither works with `--terminal`. Requested and effective launch settings are recorded, but "effective" may only echo the request (`worker-launch-preferences.ts:38`, inferred). `orca agent installed` and `orca agent models` exist for host checks, but a listed model can still fail at launch. The coordinator's own agent is a separate choice from the worker's. (E-2, E-3, E-6, E-8)
- **Options:** (a) Two operator-approved profiles (coordinator, worker), each {agent} or {agent, model, optional effort}; check `agent installed` + `agent models` before each claim; treat a launch failure as a Dart blocker. (b) One shared profile. (c) Setup-time check only.
- **Recommended:** (a). You choose the default agents.

### 15. Lane lifecycle

- **Finding:** `worker-start --worktree <exact lane> --agent ...` starts a fresh session in an existing worktree without rerunning setup. Orca has no lane-reset command, and Orca's merge can't delete a branch that a worktree still has checked out. (E-4, D-6; verified, PR-link behaviour on branch change unverified)
- **Options:** (a) Fresh `worker-start` per job, `worker-release` on done; scripted reset (confirm worker exit, clean check, fetch, detached HEAD between tasks, new `factory/<taskId>` branch from base); a failed reset keeps the lane out of service. (b) Reuse terminals (blocks model and effort). (c) New worktree per task (rejected in the brief).
- **Recommended:** (a).

### 16. Delivering the worker instructions (the "factory skill")

- **Finding:** `contributes.skills` must stay empty; `orca skills install` installs only Orca's bundled skills; `contributes.mcpServers` needs the user to switch it on per agent and workspace; an orchestration task spec reaches the worker directly. (B-5; verified)
- **Options:** (a) Put the instructions in the task spec, versioned with the factory. (b) Install via your orca-skills repo on each host. (c) Serve through a plugin MCP server.
- **Recommended:** (a).

### 17. Orchestration is Experimental

- **Finding:** Orchestration must be switched on under Settings → Experimental on the execution host. It is the only Orca path that tracks a worker to `worker_done` with proof-of-exit states. (D-3; verified docs)
- **Options:** (a) Enable it on the execution host for the pilot. (b) Use plain `orca agent launch` and track workers yourself.
- **Recommended:** (a).

### 18. Version floor (plugin phase)

- **Finding:** The installed fork is 1.4.291. Automations in the host API need 1.4.259; `mcpServers` needs 1.4.276. (B-7; verified)
- **Recommended:** `engines.orca >=1.4.276`, guarding newer calls with `orca.host.has`. No decision needed unless you want an older floor.

---

## Proposed plan section: factory status panel (from F)

> Purpose: show what the factory is doing; Dart stays the control surface for work decisions.
>
> Surfaces: one components panel ("Software Factory", icon `rocket`) plus one status bar item ("2/4 lanes · 1 needs you", warning tone when a human or blocker is waiting). Desktop app only; phone and browser users use Dart.
>
> Contents: (1) health row: intake switch, binding (repo, host, Dartboard, intake status), last run with outcome, next run, data age per source, an error callout per failing source; (2) lanes table: lane, Dart task link, state (Idle / Working / Needs human / Blocked / Merge blocked / Out of service), PR link with checks, time in state; (3) Ready queue count with the next few titles; (4) merge blockers per PR.
>
> Data flow: the plugin worker reads the factory record, the queue (`orca dart list`), PRs (`gh pr view --json`), runs (`automation.list` + `orca automations runs`), and lanes (`workspace.list {includeStatus}`, `agents.list`), stores a snapshot in plugin storage and posts updates. Polls every 60 s with backoff, refreshes on agent and workspace events and on the Refresh button, and never shows a state the snapshot lacks.
>
> Actions: intake switch, run now, take a lane out of service or return it (inline confirm), open Dart task, PR or lane terminal. Ready, batching, change requests and approval stay in Dart. The panel never approves or merges.
