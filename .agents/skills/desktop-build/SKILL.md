---
name: desktop-build
description: Build the Interstellar-code/orca fork's Mac and Windows desktop apps on demand. Use for Mac builds, Windows installers, local desktop builds, or the release handoff.
---

# Orca fork desktop builds

Follow the [desktop build runbook](../../../.claude/skills/desktop-build/SKILL.md). Pin the fork SHA, use direct native builds on the Mac and Win11 7of9, and obey the current session's authorization and verification rules. Use the orca-cli skill for the Windows terminal. Never dispatch the existing hosted release workflow or start Docker. Report failed gates and unverified runtime behavior; never claim a local build is template-qualified without evidence.
