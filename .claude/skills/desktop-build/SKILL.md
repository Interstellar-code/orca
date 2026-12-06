---
name: desktop-build
description: Build the Interstellar-code/orca fork's Mac and Windows desktop apps on demand. Use for a Mac build, Windows installer, local desktop builds, or the release skill's desktop build handoff.
---

# Orca fork desktop builds

Build Mac ARM64 on the Mac and Windows x64 on the paired `Win11 7of9` VM, directly on the hosts. Build the requested platform or both when requested. No Docker, GitHub-hosted jobs, runner registration, or always-on runners. This skill builds artifacts; it does not publish, install over an existing app, or push. Never modify upstream workflows or `stablyai/orca`.

## Preflight

1. Verify the fork remote is `Interstellar-code/orca`. Fetch fork `main` and pin its full SHA; if handed an expected SHA by `release`, stop if it differs. Use dedicated build clones, not the user's working checkout. Stop if a clone has changes that would be overwritten. Confirm the same SHA in each clone before and after its build; stop if `main` moves rather than mixing artifacts.
2. Check free space and toolchains before starting. Run independent Mac and Windows builds in parallel only if resources permit. Do not install dependencies or toolchains at system level without approval.
3. Run the fork release gates on the pinned SHA: `pnpm tc` and `node config/fork/fork-test-suite.mjs --no-related`. The Mac rebuild script installs root and mobile dependencies and runs these. For Windows-only builds, first install frozen root and mobile dependencies in a suitable clean checkout at the same SHA, then run the gates there. A failure stops the normal build.
4. Before either build starts, ensure its build clone has no stale `out/orcad-template`: it must be absent or verified as qualified for the exact pinned SHA. Use a fresh dedicated build clone or obtain authorization before clearing existing output. Never delete unowned data. For Windows also ensure old `dist` output cannot be mistaken for the new artifact before running the commands below.

## Mac ARM64

Use a clean dedicated Mac build clone, with Node and pnpm on PATH. If the usual clone has local changes or outputs you need to preserve, use a fresh clone instead. Limit `origin` fetches in the build clone to `main` (`--single-branch --branch main` for a new clone); fetching every branch can fail on a case-insensitive Mac filesystem. Verify the `Orca Fork Signing` identity is available with `security find-identity -p codesigning` in the existing login keychain; the self-signed identity may not appear with `-v`. Do not create a temporary keychain or change the keychain search list. The rebuild script fetches and fast-forwards its clone, so check fork main against the pinned SHA immediately before and after it runs. If it moves, stop; treat all resulting artifacts as unverified and do not package, install, or publish them.

```sh
# Set build_clone to the absolute path of the verified build clone.
cd "${build_clone:?set the verified build clone}" &&
  config/fork/rebuild-and-install.sh --mode mac --clone "$PWD" --no-upstream --no-push
```

The rebuild script invokes `config/fork/sign-fork-app.sh` itself. Verify the version in `dist/mac-arm64/Orca.app/Contents/Info.plist` ends in the pinned 12-character SHA, verify ARM64 with `lipo -archs dist/mac-arm64/Orca.app/Contents/MacOS/Orca`, and run `config/fork/sign-fork-app.sh --check dist/mac-arm64/Orca.app`. For a distributable archive, use `ditto -c -k --keepParent` on the **signed** app, then record and verify SHA-256. Do not use an archive produced before fork signing. The fork identity is self-signed; do not claim Apple notarization without proof.

Never quit or replace the running Mac app. Hand off the absolute build clone path and full verified bundle version using the [Mac install instructions in release](../release/SKILL.md#mac-install-handoff). Do not substitute the default clone path.

## Windows x64

Use the `orca-cli` skill for the paired environment `Win11 7of9`; discover and use an appropriate idle terminal rather than hardcoding a terminal handle. Use a dedicated clean Windows clone of the fork at the pinned SHA. Verify tools and paths on the VM; the previous build used Node and pnpm under `%USERPROFILE%\orca-build-tools`, Rust under `%USERPROFILE%\.cargo\bin`, Python 3.12 under `%LOCALAPPDATA%\Programs\Python\Python312`, and VS 2022 C++ Build Tools. Put Node, pnpm, Cargo and the real Python ahead of WindowsApps on PATH for the entire build, including packaging. Set `PYTHON` and `npm_config_python` to the real Python executable. Verify `python3` actually executes real Python: placing the Python directory first is insufficient if it lacks `python3.exe`. If it resolves to the Microsoft Store alias, stop and fix the toolchain without changing security settings; do not claim the verifier passed by running its Python tests separately.

In a PowerShell process in the pinned Windows build clone, set `ORCA_BUILD_COMMIT` to the pinned 12-character SHA, `ORCA_LOCAL_BUILD_VERSION` to `<base>-fork.local.<timestamp>.<12-character-sha>` using the base in `config/fork/upstream-release`, a Unix epoch timestamp in milliseconds, and the same SHA as `ORCA_BUILD_COMMIT`. Set `ORCA_BACKGROUND_LAUNCH=1`, `NODE_OPTIONS=--max-old-space-size=4096`, and `pnpm_config_verify_deps_before_run=false`. Unset `CI`, `GITHUB_ACTIONS`, `ORCA_WINDOWS_ARM64_BUILD`, and `ORCA_REQUIRE_ORCAD_TEMPLATE` for this local x64 build. Check the exit status of **each** native command; PowerShell's `$ErrorActionPreference` alone does not do this. Use frozen root and mobile dependency installs, then run in order:

```text
pnpm install --frozen-lockfile
pnpm -C mobile install --frozen-lockfile
pnpm run build:native
pnpm run verify:computer-native
pnpm run build:desktop:assets
node config/scripts/native-build/node-addons/rebuild-native-deps.mjs --platform=win32 --arch=x64 --force
pnpm run ensure:electron-runtime
pnpm exec electron-builder --config config/electron-builder.config.cjs --win nsis --x64 --publish never
```

Keep Cargo on PATH through electron-builder: the previous build silently skipped optional helpers when Cargo was missing. Confirm `dist\win-unpacked\resources\bin` contains `orca.exe`, `orca-administrator-restart.exe`, `orca-agent-hook.exe`, `orca-sidecar.exe`, `orca-terminal-host.exe`, `journal-file-lock.exe`, and `orca.cmd`. From the Windows build clone, run `node -e "console.log(JSON.parse(require('@electron/asar').extractFile('dist/win-unpacked/resources/app.asar','package.json').toString()).version)"` and verify the full version equals `ORCA_LOCAL_BUILD_VERSION` and ends in the pinned 12-character SHA. The executable's Windows ProductVersion can omit the prerelease and is not sufficient. Record size and SHA-256 of `dist\orca-windows-setup.exe` with `Get-FileHash`, and actual Authenticode status with `Get-AuthenticodeSignature`; electron-builder's signing log alone is not evidence of a signature. Record Defender's status, and whether installer execution and app startup were actually verified. Use isolated background launch for any smoke test; do not overwrite the installed app without authorization.

If `verify:computer-native` fails, stop the normal build and report the failure. The last build was blocked by Defender's `HackTool:PowerShell/EmpireGetScreenshot.C` detection; this is not proof of a false positive. Never disable Defender or add exclusions. A previously approved exception applied only to that specific limited build: ask for fresh explicit approval before packaging after a failed gate, and report the failed gate, blocked feature and flagged script in the artifact handoff. Never call that artifact fully verified.

## Handoff

Report pinned SHA, artifact locations, versions, checksums, signature status, gates and runtime checks actually performed, and failures or skipped checks. State whether each artifact contains an exact-SHA qualified `orcad` template; local builds without it are not template-qualified releases. Do not publish or represent an incomplete build as a normal release. Preserve artifacts and user data; do not delete or overwrite unrelated files.
