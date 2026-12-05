# Upstream sync report 2026-12-05

- Last sync: upstream `80dbfa7450a`
- Upstream now: `35a7fde4844`, 3428 new commits
- Fork commits not in upstream: 384
- Files changed upstream: 18466; changed on both sides: 78

## Upstream releases since the last sync

Upstream tags each release on a side commit; the merge target is where that release left upstream main.

- v1.4.291 (2026-12-05): merge target `35a7fde4844`, 3428 commits past the last sync
- v1.4.290 (2026-12-04): merge target `2bf62b25130`, 3048 commits past the last sync
- v1.4.289 (2026-12-04): merge target `2bf62b25130`, 3048 commits past the last sync
- v1.4.288 (2026-12-03): merge target `3b82cee2f44`, 2703 commits past the last sync
- v1.4.287 (2026-12-02): merge target `bf9e9d5d218`, 2267 commits past the last sync
- v1.4.286 (2026-12-01): merge target `f976711b2df`, 1923 commits past the last sync
- v1.4.285 (2026-12-01): merge target `f976711b2df`, 1923 commits past the last sync
- v1.4.284 (2026-11-30): merge target `7ee4c2fdcc0`, 1624 commits past the last sync
- v1.4.283 (2026-11-30): merge target `0dba95ba7cc`, 1551 commits past the last sync
- v1.4.282 (2026-11-29): merge target `0ac67a2e8af`, 1294 commits past the last sync
- v1.4.281 (2026-11-27): merge target `b92c1705ffd`, 836 commits past the last sync
- v1.4.280 (2026-11-27): merge target `fc43d6de087`, 492 commits past the last sync

The selected main-line target is not the v1.4.291 tag (`98bb6c116ee`). The tag additionally contains four reverts (#57424, #57435, #57423 and #57503) and a native-chat fold-key fix (#57429); those changes are not included in this sync.

## Customizations touched (likely conflicts)

### dart-task-provider (41 files)

- config/focus-setting-read-baseline.txt
- src/main/ipc/register-core-handlers/register-core-handlers.ts
- src/main/ipc/ui.ts
- src/main/orcad/credentials/orcad-plaintext-credential-migration.ts
- src/main/runtime/client/settings/runtime-client-settings.ts
- src/main/runtime/construction/runtime-edge-command-controller.ts
- src/main/runtime/rpc/methods/client-state/client-ui.ts
- src/main/runtime/rpc/methods/client-state/ui-state-schema-parity-checks.ts
- src/main/runtime/rpc/methods/rpc-method-registry.ts
- src/preload/api-types.ts
- src/preload/api/window-ui/ui-bridge-state-and-menu-commands.ts
- src/preload/api/window-ui/ui-command-event-api.ts
- src/preload/index.ts
- src/renderer/src/runtime/hosts/observations/provider-runtime-context.ts
- src/renderer/src/runtime/rpc/compatibility/runtime-capability-proof.ts
- src/renderer/src/runtime/rpc/compatibility/runtime-compatibility-cache.ts
- src/renderer/src/runtime/rpc/compatibility/runtime-compatibility-probe.ts
- src/renderer/src/store/index.ts
- src/renderer/src/store/slices/ui/ui-slice-contract-core.ts
- src/renderer/src/store/slices/ui/ui-slice-task-actions.ts
- src/renderer/src/store/slices/ui/workspace-navigation-history.ts
- src/renderer/src/store/testing/app-store-test-fixture.ts
- src/renderer/src/store/types.ts
- src/renderer/src/web/preload-api/preferences/web-ui-api.ts
- src/renderer/src/web/runtime/client/web-runtime-connection-transport.ts
- src/renderer/src/web/runtime/client/web-runtime-dedicated-subscription.ts
- src/renderer/src/web/runtime/client/web-runtime-request-registry.ts
- src/renderer/src/web/web-preload-api.ts
- src/shared/orca-profiles/persisted-ui-state-types.ts
- src/shared/remote-runtime/remote-runtime-memory-limits.ts
- src/shared/remote-runtime/requests/remote-runtime-request-preparation.ts
- src/shared/remote-runtime/requests/remote-runtime-shared-control-requests.ts
- src/shared/rpc-contract/automations/automation-params.ts
- src/shared/rpc-contract/rpc-params-catalog.generated.ts
- src/shared/settings/default-global-settings.ts
- src/shared/work-items/task-source-runtime-capabilities.ts
- src/shared/workspace-attachments/workspace-attachment-normalization.ts
- src/shared/workspace-attachments/workspace-attachments.ts
- src/shared/workspace-attachments/workspace-reference-identity.ts
- src/shared/worktree/types.ts
- src/shared/wsl-move/wsl-move-ui-dispositions.ts

Sync notes: Largest conflict surface. src/shared/task-providers.ts, task-provider-identity.ts, workspace-attachment*.ts, workspace-linked-item*.ts, workspace-reference-identity.ts and rpc-params-catalog.generated.ts (regenerate, do not hand-merge) are shared provider unions that upstream edits when it changes Jira or Linear. register-core-handlers.ts gained registerDartHandlers() (upstream deleted its test, so nothing checks the call). DART_METHODS is registered in rpc-method-registry.ts, which replaced methods/index.ts in v1.4.269. runtime-edge-command-controller.ts binds RuntimeDartCommands. orcad-plaintext-credential-migration.ts lists the Dart token envelope. create-worktree.ts and folder-workspace-mutations.ts replaced Jira-only remote capability checks with assertLinkedTaskProviderCapabilities. config/focus-setting-read-baseline.txt must keep upstream sort order. workspace-navigation-history.ts and wsl-move-storage-dispositions.ts sit at the 300-line limit, so their Dart parts live in the *-dart.ts files beside them; upstream's task-detail history keys moved to workspace-navigation-history-task-detail-key.ts and its sqlite tables() helper to wsl-move-sqlite-table-rows.ts, so port upstream edits to those pieces there. The v1.4.278 sync extracted the automation TaskProviderIdentity union out of automation-params.ts into automation-task-provider-identity-param.ts to keep automation-params.ts under the 300-line max-lines limit; the dart branch lives in the extracted file, and automation-params.ts re-exports it, so port upstream TaskProviderIdentity edits there. After a sync, re-run the Dart tests plus the RPC catalog generator.

### dart-renderer-ui (17 files)

- src/renderer/src/components/browser-pane/new-tab/browser-new-tab-workspace-card.tsx
- src/renderer/src/components/settings/tasks/use-task-source-provider-readiness.ts
- src/renderer/src/components/sidebar/workspace-card/details/worktree-card-details-items.tsx
- src/renderer/src/components/sidebar/workspace-card/review/WorkspaceAttachmentSearch.tsx
- src/renderer/src/components/sidebar/workspace-card/review/WorktreeReferenceStack.tsx
- src/renderer/src/components/task-page/ProviderFilters.tsx
- src/renderer/src/components/task-page/SourceBar.tsx
- src/renderer/src/components/task-page/task-page-localized-options.tsx
- src/renderer/src/components/task-page/task-page-source-context.tsx
- src/renderer/src/components/task-page/use-task-page-detail-routing.ts
- src/renderer/src/components/task-page/use-task-page-global-effects.ts
- src/renderer/src/components/task-page/use-task-page-runtime-hosts.ts
- src/renderer/src/components/task-page/use-task-page-store-bindings.ts
- src/renderer/src/i18n/en-runtime-required.json
- src/renderer/src/i18n/locales/en.json
- src/renderer/src/runtime/hosts/observations/use-integration-provider-status-refresh.ts
- src/shared/plugins/languages/protected-copy-keys.json

Sync notes: Provider switches in task-page hooks (use-task-page-*.ts, SourceBar.tsx, ProviderFilters.tsx, Content.tsx), sidebar attachment code, settings panes and automation source labels each gained a dart branch; upstream edits to Jira/Linear in those files usually conflict. en.json and en-runtime-required.json are large append-style diffs: take upstream, then re-add the dart keys. worktree-nav-view-history-replay.ts was refactored (CLEARED_TASK_DETAILS) to also clear openDartTask/openDartSourceContext. Check any new switch over task providers upstream adds for a missing dart case.

### dart-cli-and-skill (6 files)

- resources/skills/current-manifest.json
- resources/skills/released-digests.json
- src/cli/dispatch/handler-group-manifest.ts
- src/cli/skills/bundled-skill-guides.ts
- src/cli/specs/index.ts
- src/main/skills/bundled-skill-install/bundled-skill-sources.ts

Sync notes: resources/skills/current-manifest.json and released-digests.json are generated/hash files: on conflict take upstream and regenerate with the repo skill scripts rather than hand-merging. Also check src/cli/specs/index.ts, handler-group-manifest.ts, bundled-skill-guides.ts and bundled-skill-sources.ts (registration lists). jira-write.ts now imports the shared outcome-code list. linear-agent-skill-install-cta.tsx was reduced to use bundled-agent-skill-install-row.tsx; upstream edits to the Linear CTA must be re-applied there.

### dart-mobile-deferral (7 files)

- mobile/src/host-screen/workspace-actions/workspace-details-sheet.tsx
- mobile/src/i18n/locales/en.json
- mobile/src/tasks/screen-state/use-mobile-tasks-runtime-hydration.tsx
- mobile/src/tasks/screen/mobile-tasks-screen-chrome.tsx
- mobile/src/tasks/task-list/mobile-task-view-options.tsx
- mobile/src/tasks/task-list/mobile-tasks-list-surface.tsx
- mobile/src/tasks/task-list/use-mobile-tasks-task-list-loading.tsx

Sync notes: Mobile task files switch on provider with Linear as the implicit default; any new upstream provider branch there must keep the Dart guard. mobile-tasks-list-surface.tsx also had a merge format fix in c1cc7e3b368.

### dart-docs (1 files)

- docs/site/content/docs/settings.mdx

Sync notes: review/meta.json is a page-order list; keep the dart entry when upstream adds pages.

### fork-updater-guard (4 files)

- src/main/updater/lifecycle/main-window-updater.ts
- src/main/updater/lifecycle/updater-menu-checks.ts
- src/main/updater/lifecycle/updater-setup.ts
- src/main/updater/updater-service.ts

Sync notes: updater-menu-checks.ts and updater-setup.ts moved to src/main/updater/lifecycle/ upstream; if upstream reshuffles the updater again, re-apply isForkBuild() checks. The v1.4.269 sync rewrote the guard test as lifecycle/updater-fork-build-guard.test.ts because upstream deleted the old harness. The v1.4.278 sync added the guard to the 300-line-limited updater-setup.ts, so its UpdaterSetupOptions type moved to lifecycle/updater-setup-options.ts; updater-setup.ts, updater-service.ts and lifecycle/main-window-updater.ts import it from there, so re-apply those imports if upstream changes the type.

### fork-rebuild-install (1 files)

- config/react-compiler-bailout-baseline.txt

Sync notes: config/fork/ does not exist upstream. build-mac-local.mjs carries the forkBaseVersion labelling (07d46aea435) and forwards its extra arguments to electron-builder, so rebuild-and-install.sh can build `--mac dir --<arch>`; upstream moved it to config/scripts/desktop-distribution/macos/ in v1.4.269, so re-apply there if upstream moves it again.

### relaunch-dismissal-extraction (1 files)

- src/main/ipc/register-core-handlers/register-core-handlers.ts

Sync notes: Retired in the v1.4.269 sync: upstream moved closeNotificationDismissalsBeforeRelaunch into core-handler-lifecycle.ts with the same body, so relaunch-dismissal-close.ts was deleted.

### fork-upstream-sync-and-release-skills (1 files)

- README.md

Sync notes: Keep the Codex skill exceptions in .gitignore. The Codex entry points reuse the repo-local Claude Code runbooks. Upstream ignores /.claude/skills/ and docs/**, so new fork files there need force-add.

### Not in the registry (0 files)

- none

## Deleted upstream

No registry-owned paths were deleted upstream.
The fork test suite also reported zero deleted or skipped test seeds.

## Pre-existing failures

Two tests in `src/main/provider-relay/host-daemon-provider-relay-route.test.ts` also failed on the upstream target in the earlier comparison.

The fork suite also hit a 100 ms frame-apply timing assertion in `src/renderer/src/runtime/workspace-layout/server/server-layout-frames-lifecycle.test.ts`; all nine tests in that file passed in isolation.

## Conflicts

The resolutions retained upstream structure and reapplied the fork's Dart, updater, and mobile changes. Generated catalogs and skill sources were regenerated.

- mobile/src/i18n/locales/en.json
  Kept upstream locale structure and the two Dart strings still in use; dropped the obsolete provider-specific refresh label.
- mobile/src/tasks/screen/mobile-tasks-screen-chrome.tsx
  Took upstream’s redesigned navigation and shared refresh action, replacing provider-specific refresh labels.
- mobile/src/tasks/task-list/mobile-task-view-options.tsx
  Kept upstream’s localized option functions and restored the Dart label and empty state.
- mobile/src/tasks/task-list/use-mobile-tasks-task-list-loading.tsx
  Kept upstream’s query-cache loader and restored the deferred-provider early return with localized copy.
- src/main/ipc/register-core-handlers/register-core-handlers.ts
  Kept upstream’s lazy IPC registration and retained Dart handler registration.
- src/main/ipc/ui.ts
  Kept upstream’s lazy Jira IPC group and retained both Dart saved-view handlers.
- src/main/runtime/construction/runtime-edge-command-controller.ts
  Kept upstream’s lazy host loaders and restored the Dart command binding.
- src/main/runtime/rpc/methods/rpc-method-registry.ts
  Kept upstream’s registry split and restored Dart service registration and lazy dispatch.
- src/main/skills/bundled-skill-install/bundled-skill-sources.ts
  Kept upstream’s skill entries and digests and regenerated the bundled Dart entry.
- src/main/updater/lifecycle/updater-setup.ts
  Kept upstream’s automatic update settings and both fork-build updater guards.
- src/renderer/src/components/sidebar/workspace-card/details/worktree-card-details-items.tsx
  Kept upstream’s badge filters and the fork’s Dart issue visibility rule.
- src/renderer/src/components/task-page/ProviderFilters.tsx
  Retained Dart filters and rendered the new shared list bands for connected Dart so the source switcher and close button remain visible.
- src/renderer/src/components/task-page/SourceBar.tsx
  Adopted upstream’s compact toolbar while retaining the Dart account label and browser shortcut.
- src/renderer/src/i18n/locales/en.json
  Combined upstream’s translations with all 403 fork-added keys.
- src/renderer/src/runtime/rpc/compatibility/runtime-capability-proof.ts
  Combined upstream’s admission signals with the fork’s detached probes and generation invalidation.
- src/renderer/src/runtime/rpc/compatibility/runtime-compatibility-cache.ts
  Preserved upstream’s status subscriptions and the fork’s monotonic generation tracking.
- src/renderer/src/runtime/rpc/compatibility/runtime-compatibility-probe.ts
  Kept upstream’s cancellation-aware waits and the fork’s detached probes and generation checks.
- src/renderer/src/web/preload-api/preferences/web-ui-api.ts
  Kept upstream’s native-window API and restored the Dart saved-view API.
- src/renderer/src/web/runtime/client/web-runtime-request-registry.ts
  Kept upstream’s orchestration request metadata and the fork’s cleanup on synchronous send failure.
- src/shared/remote-runtime/remote-runtime-memory-limits.ts
  Kept upstream’s sealing overhead and binary-channel support and the fork’s frame-size preflight.
- src/shared/rpc-contract/automations/automation-params.ts
  Took upstream’s selector split and reapplied Dart provider identity in the extracted modules.
- src/shared/rpc-contract/rpc-params-catalog.generated.ts
  Regenerated the catalog with all upstream methods plus 13 Dart RPCs and two Dart saved-view RPCs.
- src/shared/work-items/task-source-runtime-capabilities.ts
  Added upstream’s Jira mobile capability alongside the fork’s five Dart capabilities.
