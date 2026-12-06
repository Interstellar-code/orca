---
name: desktop-build
description: Build the Interstellar-code/orca fork's Mac and Windows desktop apps on demand. Use for a Mac build, Windows installer, local desktop builds, or the release skill's desktop build handoff.
---

# Orca fork desktop builds

Build Mac ARM64 on the Mac and Windows x64 on the paired `Win11 7of9` VM, directly on the hosts. Build the requested platform or both when requested. No Docker, GitHub-hosted jobs, runner registration, or always-on runners. This skill builds artifacts; it does not publish, install over an existing app, or push. Never modify upstream workflows or `stablyai/orca`.

## Preflight

1. Verify the fork remote is `Interstellar-code/orca`. Fetch fork `main` and pin its full SHA; if handed an expected SHA by `release`, stop if it differs. Use dedicated build clones, not the user's working checkout. For a build retry that requires source changes, get authorization to commit if needed, then commit and pin the new SHA before rebuilding. An authorized local candidate can be transferred with a Git bundle without pushing. Do not package a patched checkout under the previous commit's version. Confirm the pinned SHA before and after the build; if building fork `main`, stop if it moves.
2. Check free space and toolchains before starting. Run independent Mac and Windows builds in parallel only if resources permit. Do not install dependencies or toolchains at system level without approval.
3. Run both fork release gates on the pinned SHA: `pnpm tc` and `node config/fork/fork-test-suite.mjs --no-related`. The Mac rebuild script runs them itself; use the order and worker count below on Windows. A failure stops the build.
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

Use the `orca-cli` skill to find an idle terminal on `Win11 7of9`. Start from a clean dedicated checkout at the pinned SHA with fresh output paths. Reuse the installed toolchain and dependency/download caches on the VM, not a prior `dist` or unqualified template. Verify Node and pnpm under `%USERPROFILE%\orca-build-tools`, Rust under `%USERPROFILE%\.cargo\bin`, Python 3.12 under `%LOCALAPPDATA%\Programs\Python\Python312`, and the VS 2022 C++ Build Tools, or their actual installed paths.

Put Node, pnpm, Cargo and Python ahead of WindowsApps on the process `PATH`; keep them there through packaging. Set `PYTHON` and `npm_config_python` to the real Python executable. Check where `python3.exe` resolves and run it to verify the version. If the user-local Python install contains `python.exe` but no `python3.exe`, a hard link named `python3.exe` beside `python.exe` worked on this VM; use it only in the user-local toolchain, never overwrite an existing executable, and recheck resolution. Do not rely on the Microsoft Store alias.

Set `ORCA_BACKGROUND_LAUNCH=1`, `NODE_OPTIONS=--max-old-space-size=4096`, and `pnpm_config_verify_deps_before_run=false`. Unset `CI`, `GITHUB_ACTIONS`, `ORCA_WINDOWS_ARM64_BUILD`, and `ORCA_REQUIRE_ORCAD_TEMPLATE` for this local x64 build. Verify Defender antivirus and real-time protection are enabled. Run the preflight, build, and packaging as short PowerShell stages with separate logs; a single encoded command can exceed `cmd.exe`'s input limit. Preserve the environment across stages and stop on every nonzero native command exit (`$ErrorActionPreference` alone does not do this).

Run the Windows Computer Use gate first, before dependency installs or native compilation. The direct Node entry point is the same check as the package script; it needs the source checkout, Node, Python and PowerShell, not the compiled app. Require `windows-handshake-ok`. Then install frozen dependencies and run both release gates before starting the build:

```text
node config/scripts/runtime-verification/desktop-transport/verify-computer-native.mjs
pnpm install --frozen-lockfile
pnpm -C mobile install --frozen-lockfile
pnpm tc
node config/fork/fork-test-suite.mjs --no-related --max-workers 1
```

Default to one worker on `Win11 7of9`. If a test times out, isolate it with `pnpm test <test-file> --maxWorkers=1` and the release gate's timeout (currently `--testTimeout=30000`), not bare Vitest with different config. A targeted pass diagnoses the failure; it does not replace a green fork gate. Log the failing stage and keep completed stages only while the pin, build inputs, and environment remain unchanged.

Before any packaging work, reconfirm the checkout matches the pin with no tracked edits, and that output and template paths met preflight. Derive `ORCA_BUILD_COMMIT` from that checkout's first 12 SHA characters and generate a fresh `ORCA_LOCAL_BUILD_VERSION` of `<base>-fork.local.<epoch-ms>.<12-character-sha>` using `config/fork/upstream-release` for the base. Never carry the previous build's version across a source fix.

```text
pnpm run build:native
pnpm run build:desktop:assets
node config/scripts/native-build/node-addons/rebuild-native-deps.mjs --platform=win32 --arch=x64 --force
pnpm run ensure:electron-runtime
pnpm exec electron-builder --config config/electron-builder.config.cjs --win nsis --x64 --publish never
```

The explicit addon rebuild and Electron Builder's hook both request native rebuilds by default. Keep the known-good sequence until a separate Windows packaging trial proves a step can be removed or reused with all required binaries still present.

Keep Cargo on PATH through electron-builder: the previous build silently skipped optional helpers when Cargo was missing. Confirm `dist\win-unpacked\resources\bin` contains `orca.exe`, `orca-administrator-restart.exe`, `orca-agent-hook.exe`, `orca-sidecar.exe`, `orca-terminal-host.exe`, `journal-file-lock.exe`, and `orca.cmd`. From the Windows build clone, run `node -e "console.log(JSON.parse(require('@electron/asar').extractFile('dist/win-unpacked/resources/app.asar','package.json').toString()).version)"` and verify the full version equals `ORCA_LOCAL_BUILD_VERSION` and ends in the pinned 12-character SHA. The executable's Windows ProductVersion can omit the prerelease and is not sufficient. Record size and SHA-256 of `dist\orca-windows-setup.exe` with `Get-FileHash`, and actual Authenticode status with `Get-AuthenticodeSignature`; electron-builder's signing log alone is not evidence of a signature. Record Defender's status, and whether installer execution and app startup were actually verified. Use isolated background launch for any smoke test; do not overwrite the installed app without authorization.

Check that `dist\win-unpacked\resources\computer-use-windows\runtime.ps1` is present and matches the script that passed the Windows gate.

If Computer Use verification fails, stop and report the exact error and detection, if any. Do not disable Defender, add exclusions, omit Computer Use, or package after a failed gate. A successful handshake is not a full Computer Use smoke test.

## Handoff

Report pinned SHA, artifact locations, versions, checksums, signature status, gates and runtime checks actually performed, and failures or skipped checks. State whether each artifact contains an exact-SHA qualified `orcad` template; local builds without it are not template-qualified releases. Do not publish or represent an incomplete build as a normal release. Preserve artifacts and user data; do not delete or overwrite unrelated files.

For Windows installation handoff, give the verified absolute installer path, SHA-256, full packaged version, and Authenticode status. Ask the user to close Orca, verify the hash with `Get-FileHash`, and run the matching installer. Leave Defender enabled; if Windows blocks it, capture the exact message rather than overriding the block.
