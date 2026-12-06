---
name: release
description: Coordinate local builds and authorized deployment of the Interstellar-code/orca fork. Use for an Orca fork release or upstream-sync release handoff.
---

# Release the Orca fork

Use the [fork release runbook](../../../.claude/skills/release/SKILL.md) for preflight, Ubu deployment, verification, and the Mac handoff. For desktop builds, invoke [desktop-build](../desktop-build/SKILL.md) with the pinned fork main SHA. The existing fork release workflow uses GitHub-hosted machines: do not dispatch it. Confirm current-session authorization before publishing or deploying, and report any missing template qualification or failed gate.
For the Mac handoff, the following command overrides the Claude-specific swap line in the shared runbook. Confirm Rohit authorizes the swap and deletion of the previous app backup before offering it; the swap may end this session. Record the handoff when available.

```sh
swap_log=$(mktemp "$HOME/Library/Logs/orca-swap.XXXXXXXX") && {
  nohup "$HOME/.orca-fork-build/orca/config/fork/swap-mac-app.sh" "$swap_log" >/dev/null 2>&1 &
  printf 'Orca swap log: %s\n' "$swap_log"
}
```
