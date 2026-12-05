---
name: release
description: Ship the current main of the Interstellar-code/orca fork, publish its GitHub Release, install on Ubu 7of9, and prepare the Mac app. Use for an Orca fork release or the release handoff from upstream-sync.
---

# Release the Orca fork

Use the [fork release runbook](../../../.claude/skills/release/SKILL.md) for the preflight, build and install commands, and verification. Apply the Codex instructions below for execution and the Mac handoff. The release runs from the Mac and ships the verified fork main SHA. When upstream-sync passes an expected SHA, compare it with fork main before starting. Keep `merge_upstream=false` and `force=false` unless Rohit explicitly requests a rebuild (which sets `force=true`).

1. Confirm a clean, current main and the fork's fetch and push destination. Check for queued, pending, or running fork releases. If a release is already active, watch it before deciding whether another dispatch is needed. If the selected SHA already has a GitHub Release and Rohit hasn't requested a rebuild, verify its assets and continue any pending local builds or install steps. Confirm any required authorization for GitHub publication and Ubu deployment before starting those steps. If the workflow is disabled, verify its state and obtain any required approval before enabling it.
2. Use Codex exec sessions for the GitHub run, Mac build, and Ubu build and install. The shared workflow and build scripts read fork main independently. Recheck the remote head just before dispatch and each build, hold merges until release verification, and stop if main has advanced. Watch the identified GitHub run with `gh run watch` and resume foreground commands with the session tool when they yield. Keep the Mac build and the Ubu build in their separate build clones. Pass both `--no-upstream` and `--no-push` to each clone's rebuild command. Check the rebuild exit status printed by the runbook's SSH command and read its build log on failure. Before retrying with `--install-only`, verify the Ubu build stamp matches the selected SHA. If Ubu is unreachable, continue the authorized GitHub and Mac steps and report the pending install.
3. Verify that the GitHub release assets, signed Mac bundle, and active Ubu installation belong to the SHA selected at preflight. Use the bundle path for the architecture built on the Mac. Check the Ubu service and HTTP response as in the runbook. Report the release link, built and installed versions, and any pending steps before the Mac swap.
4. Rohit performs the Mac swap because replacing the running Orca app can end this session. Send the command below for a macOS terminal outside Orca. It prints a fresh log path. Ask Rohit for the last line after the swap finishes or aborts. Record the handoff in the inbox when available. If this session survives, read that log and verify the installed version.

   ```sh
   swap_log=$(mktemp "$HOME/Library/Logs/orca-swap.XXXXXXXX") && {
     nohup "$HOME/.orca-fork-build/orca/config/fork/swap-mac-app.sh" "$swap_log" >/dev/null 2>&1 &
     printf 'Orca swap log: %s\n' "$swap_log"
   }
   ```
