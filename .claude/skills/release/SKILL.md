---
name: release
description: Coordinate local builds and authorized deployment of the Interstellar-code/orca fork. Use for an Orca fork release or the upstream-sync release handoff; report when a qualified published release is unavailable.
---

# Release the fork's main

Ships whatever is on the fork's `main` now. It never merges upstream (that is the `upstream-sync`
skill) and never changes code. Run from the Mac (`/Users/rohits/Development/orca`): the Mac build and
swap need it; the GitHub Release and Ubu steps work from any host with `gh` and `ssh ubuntu-7of9`.

## Rules

- Fork only: `origin` must be `Interstellar-code/orca`. Never push to or open anything on `stablyai/orca`.
  The fork is a GitHub fork of upstream, so every `gh` call names `--repo Interstellar-code/orca`.
- Obtain any required current-session authorization before publishing, installing on Ubu, or deleting backups.
- Not allowed for the agent: quitting or replacing Orca on the Mac. Rohit runs the swap last; quitting Orca can end this session.
- A failed tool or step gets up to three real tries, each changing something; then stop and report
  the exact error. Never work around a failed step silently.
- Long steps run in the background (`run_in_background`); wait with `gh run watch` or the task
  notification, never with sleep loops.

## Facts

- Use the Mac clone path reported by `desktop-build`, not a default path. If `command -v pnpm` is empty, put a shim first on
  PATH, e.g. a scratchpad `bin/pnpm` containing `exec corepack pnpm "$@"`.
- Ubu: SSH host `ubuntu-7of9` (Orca environment "Orca Ubu 7of9"). Build clone
  `~/.orca-fork-build/orca`, main checkout `/home/rohit/codebase/orca`, install `/opt/Orca`, unit
  `orca-serve`, web client on port 6770.
- Scripts (all in `config/fork/`): `rebuild-and-install.sh` (`--mode mac|server`, `--install-only`;
  it neither merges upstream nor pushes unless given `--upstream` / `--push`), `install-built-app.sh`.
  The Mac build is `pnpm build:mac dir --<arch>`: only `dist/mac-<arch>/Orca.app`.
- Gates (rebuild script and workflow): `pnpm tc` and `node config/fork/fork-test-suite.mjs --no-related`
  (registry tests plus every Dart test).
- The existing fork release workflow requests GitHub-hosted machines. Do not dispatch it: Rohit requires local builds. Full template-qualified release automation is not yet available on self-hosted runners.
- Versions: every build is `<upstream release>-fork.local.<timestamp>.<commit>`; the base comes from
  `config/fork/upstream-release`. Builds of one commit share base and commit, not timestamp.

## Steps

1. Preflight: pin the fork's current `main` SHA, verify the fork remote and any expected SHA from `upstream-sync`, and check for active release runs. Do not mix artifacts from different commits.
2. Invoke the repo-local [desktop-build skill](../desktop-build/SKILL.md) for Mac and Windows. It builds directly on the Mac and Win11 VM, runs the appropriate gates, and reports checksums, signatures, and limitations. Do not dispatch the existing GitHub-hosted workflow.
3. For authorized Ubu deployment, build in its dedicated clone with `config/fork/rebuild-and-install.sh --mode server --no-upstream --no-push`. This can install and restart the server: confirm current authorization first. Verify the build SHA, system `orca-serve` is active, and `http://127.0.0.1:6770/web-index.html` returns HTTP 200. Do not delete backups or change the main checkout without authorization.
4. Do not publish local builds as a fully qualified release. If publication is requested, first confirm authorization, artifact provenance, platform coverage, and template qualification; stop and report missing prerequisites rather than silently weakening release gates.
5. Report the artifact paths and checksums, installed Ubu and built Mac versions, publication status, failed gates, and missing qualification. When called from `upstream-sync`, include these in its report.
6. Mac install (Rohit, last): follow the [Mac install handoff](#mac-install-handoff).

## Mac install handoff

Confirm Rohit authorizes the swap and replacement of any existing rollback copy. Fill in the absolute clone path and full bundle version from the verified `desktop-build` output before sending the command. Do not send a command that uses the default clone or an older artifact.

Rohit quits Orca with Cmd-Q, then pastes the command into **Terminal.app outside Orca**, without a leading `!`. Quitting Orca may end this session.

```sh
build='<absolute verified build clone>'
expected='<full verified bundle version>'
if actual=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$build/dist/mac-arm64/Orca.app/Contents/Info.plist") && [ "$actual" = "$expected" ]; then
  ORCA_FORK_CLONE="$build" ORCA_FORK_APP_PATH=/Applications/Orca.app "$build/config/fork/install-built-app.sh"
else
  printf 'Install stopped: expected %s, found %s\n' "$expected" "${actual:-no readable bundle version}" >&2
  false
fi
```

The installer checks the signature, reopens Orca, and keeps the replaced app at `/Applications/Orca.previous.app`, superseding any older rollback copy. Afterward, read `CFBundleShortVersionString` from `/Applications/Orca.app/Contents/Info.plist` and compare the full version with `expected`; reopening alone does not prove the right build was installed.
