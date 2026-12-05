import type {
  RuntimeEditorTabReveal,
  RuntimeFileOpenPosition
} from '../../../shared/file-access/runtime-editor-file-open'
import type { RuntimeNavigationTarget } from '../../../shared/remote-runtime/session-graph/runtime-navigation'
import type {
  ProjectMovePauseRequest,
  ProjectMovePauseResponse
} from '../../../shared/project/move/project-move-pause'
import type { TerminalSurfaceCloseTarget } from '../../../shared/workspace-layout/terminal-surfaces/terminal-surface-close-target'
import type { KeybindingActionId } from '../../../shared/keybindings/types'
import type {
  TerminalTabCloseRequest,
  TerminalTabCloseResponse
} from '../../../shared/workspace-layout/terminal-surfaces/terminal-tab-close'
import type { WorkspaceSleepNotice } from '../../../shared/workspace/lifecycle/workspace-sleep'
import type { UiStateCommandApi } from './ui-state-command-api'
import type { UiBrowserCommandApi } from './ui-browser-command-api'
import type { UiTerminalCommandApi } from './ui-terminal-command-api'
import type { SleepingMailUiApi } from './ui-sleeping-mail-api'

export type CloseActiveTabPayload = { sourceId: string }

export type UiCommandEventApi = {
  onToggleLeftSidebar: (callback: () => void) => () => void
  /** `preferBrowserAddressBar` is set when the shortcut also matches `browser.focusAddressBar`. */
  onToggleRightSidebar: (
    callback: (options?: { preferBrowserAddressBar?: boolean }) => void
  ) => () => void
  /** `openOnly` comes from the View menu item, which opens but never closes the palette. */
  onToggleWorktreePalette: (callback: (options?: { openOnly?: boolean }) => void) => () => void
  onToggleFloatingTerminal: (callback: () => void) => () => void
  onTerminalShortcutCaptured: (
    callback: (data: { actionId: KeybindingActionId }) => void
  ) => () => void
  onOpenQuickOpen: (callback: () => void) => () => void
  onToggleQuickCommandsMenu: (callback: () => void) => () => void
  onOpenNewWorkspace: (callback: () => void) => () => void
  onOpenWorkspaceBoard: (callback: () => void) => () => void
  onOpenTasks: (callback: () => void) => () => void
  onToggleAgentDashboard: (callback: () => void) => () => void
  onJumpToWorktreeIndex: (callback: (index: number) => void) => () => void
  onJumpToTabIndex: (callback: (index: number) => void) => () => void
  onWorktreeHistoryNavigate: (callback: (direction: 'back' | 'forward') => void) => () => void
  onCloseActiveTab: (callback: (payload?: CloseActiveTabPayload) => void) => () => void
  onCloseFloatingItem: (callback: (payload: { sourceId: string }) => void) => () => void
  onSelectFloatingIndex: (callback: (payload: { index: number }) => void) => () => void
  onSwitchRecentTab: (callback: () => void) => () => void
  onCtrlTabKeyDown: (callback: (data: { shiftKey: boolean }) => void) => () => void
  onCtrlTabKeyUp: (callback: () => void) => () => void
  onToggleStatusBar: (callback: () => void) => () => void
  onDictationKeyDown: (callback: () => void) => () => void
  onExportPdfRequested: (callback: () => void) => () => void
  onAppMenuPaste: (callback: () => void) => () => void
  onAppMenuSelectionAction: (callback: (action: 'copy' | 'select-all') => void) => () => void
  onEditableContextPaste: (callback: (data: { plainTextOnly: boolean }) => void) => () => void
  onOpenFileFromMobile: (
    callback: (data: {
      worktreeId: string
      filePath: string
      relativePath: string
      runtimeEnvironmentId?: string | null
      navigation?: RuntimeNavigationTarget
      position?: RuntimeFileOpenPosition
    }) => void
  ) => () => void
  onRevealEditorTabFromRuntime: (callback: (data: RuntimeEditorTabReveal) => void) => () => void
  onOpenDiffFromMobile: (
    callback: (data: {
      worktreeId: string
      filePath: string
      relativePath: string
      staged: boolean
      oldPath?: string
      runtimeEnvironmentId?: string | null
      navigation?: RuntimeNavigationTarget
    }) => void
  ) => () => void
  onCloseTerminal: (callback: (target: TerminalSurfaceCloseTarget) => void) => () => void
  onTerminalTabCloseRequest: (callback: (request: TerminalTabCloseRequest) => void) => () => void
  respondTerminalTabClose: (response: TerminalTabCloseResponse) => void
  /** Follow main's workspace sleep even when another client requested it. */
  onWorkspaceSleep: (callback: (notice: WorkspaceSleepNotice) => void) => () => void
  onProjectMovePause?: (callback: (request: ProjectMovePauseRequest) => void) => () => void
  respondProjectMovePause?: (response: ProjectMovePauseResponse) => void
  onTerminalZoom: (callback: (direction: 'in' | 'out' | 'reset') => void) => () => void
  onSystemResumed: (callback: () => void) => () => void
} & UiStateCommandApi &
  UiBrowserCommandApi &
  UiTerminalCommandApi &
  SleepingMailUiApi
