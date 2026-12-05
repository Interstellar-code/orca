import type { BrowserTabCreateRequest } from '../../../shared/browser/workspaces/browser-tab-create-request'
import type { BrowserFindSource } from '../../../shared/browser/guest-lifecycle/browser-find-source'
import type {
  BrowserHistoryNavigateCommand,
  BrowserPageCommandTarget,
  BrowserPageTabShortcut
} from '../../../shared/browser/guest-lifecycle/browser-page-command-target'
import type { BrowserPageZoomCommand } from '../../../shared/browser/site-settings/browser-page-zoom'
import type {
  RemoteCliBrowserScopeQuery,
  RemoteCliBrowserScopeReply
} from '../../../shared/browser/client-hosting/desktop-browser-bridge-protocol'

export type UiBrowserCommandApi = {
  onRequestTabCreate: (callback: (data: BrowserTabCreateRequest) => void) => () => void
  replyTabCreate: (reply: { requestId: string; browserPageId?: string; error?: string }) => void
  /** Tells main this window can take browser tab requests: listening, with its workspaces restored. */
  browserTabRequestsReady: () => void
  /** Main asks whether a paired environment owns a workspace before running that host's CLI command. */
  onRequestRemoteCliBrowserScope: (
    callback: (data: RemoteCliBrowserScopeQuery) => void
  ) => () => void
  replyRemoteCliBrowserScope: (reply: RemoteCliBrowserScopeReply) => void
  onRequestTabSetProfile: (
    callback: (data: {
      requestId: string
      browserPageId: string
      profileId: string
      sessionPartition?: string
    }) => void
  ) => () => void
  replyTabSetProfile: (reply: { requestId: string; error?: string }) => void
  onRequestTabClose: (
    callback: (data: {
      requestId: string
      tabId: string | null
      worktreeId?: string
      allowClientHosted?: boolean
    }) => void
  ) => () => void
  replyTabClose: (reply: {
    requestId: string
    error?: string
    code?: 'browser_tab_not_found'
  }) => void
  onBrowserPageTabShortcut: (callback: (input: BrowserPageTabShortcut) => void) => () => void
  onToggleProjectsCollapse: (callback: () => void) => () => void
  onFocusBrowserAddressBar: (callback: (target: BrowserPageCommandTarget) => void) => () => void
  onShowBrowserHistory: (callback: (target: BrowserPageCommandTarget) => void) => () => void
  onFindInBrowserPage: (source: BrowserFindSource, callback: () => void) => () => void
  onReloadBrowserPage: (callback: (target: BrowserPageCommandTarget) => void) => () => void
  onBrowserHistoryNavigate: (
    callback: (command: BrowserHistoryNavigateCommand) => void
  ) => () => void
  onBrowserPagePointerDown: (callback: (target: BrowserPageCommandTarget) => void) => () => void
  onZoomBrowserPage: (callback: (command: BrowserPageZoomCommand) => void) => () => void
  onScrollBrowserPage?: (
    callback: (event: { browserPageId: string; deltaX: number; deltaY: number }) => void
  ) => () => void
  onHardReloadBrowserPage: (callback: (target: BrowserPageCommandTarget) => void) => () => void
}
