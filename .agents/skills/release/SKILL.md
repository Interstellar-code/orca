---
name: release
description: Coordinate local builds and authorized deployment of the Interstellar-code/orca fork. Use for an Orca fork release or upstream-sync release handoff.
---

# Release the Orca fork

Use the [fork release runbook](../../../.claude/skills/release/SKILL.md) for preflight, Ubu deployment, verification, and the Mac handoff. For desktop builds, invoke [desktop-build](../desktop-build/SKILL.md) with the pinned fork main SHA. The existing fork release workflow uses GitHub-hosted machines: do not dispatch it. Confirm current-session authorization before publishing or deploying, and report any missing template qualification or failed gate.
For the Mac swap, follow the shared [Mac install handoff](../../../.claude/skills/release/SKILL.md#mac-install-handoff). Record the handoff when available.
