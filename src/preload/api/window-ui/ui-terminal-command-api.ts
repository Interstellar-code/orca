import type { TuiAgent } from '../../../shared/agent-launch/catalog/tui-agent'
import type {
  AgentLaunchTabPublishReply,
  AgentLaunchTabViewerRule,
  AgentLaunchTabPublishRequest
} from '../../../shared/agent-launch/contracts/agent-launch-tab-publication'
import type { AgentLaunchPaneVerdictEvent } from '../../../shared/agent-launch/contracts/agent-launch-pane-verdict'
import type { PaneLaunchRecipe } from '../../../shared/terminal/pty/lifecycle/terminal-attachment-launch-result'
import type {
  TerminalPaneMoveToNewTabReply,
  TerminalPaneMoveToNewTabRequest
} from '../../../shared/workspace-layout/terminal-topology/terminal-leaf-move'
import type {
  TerminalPaneRevealReply,
  TerminalPaneRevealRequest
} from '../../../shared/workspace-layout/terminal-surfaces/terminal-pane-reveal'
import type {
  AgentPaneActivityReply,
  AgentPaneActivityRequest
} from '../../../shared/agent-status/presentation/agent-list-status'
import type {
  WorktreeDefaultTabsLaunch,
  WorktreeSetupLaunch,
  WorktreeStartupLaunch
} from '../../../shared/worktree/creation/launch-types'
import type {
  AgentProviderSessionMetadata,
  SleepingAgentLaunchConfig
} from '../../../shared/agent-session/lifecycle/agent-session-resume'
import type { TerminalPaneSplitSource } from '../../../shared/feature-education/feature-education-telemetry'
import type { RendererTerminalSplitRequest } from '../../../shared/workspace-layout/terminal-topology/renderer-terminal-split-request'
import type { RuntimeMobileSessionTabMove } from '../../../shared/remote-runtime/session-graph/runtime-session-contracts'
import type {
  RuntimeTerminalCreateRequestPayload,
  RuntimeTerminalPresentation
} from '../../../shared/terminal/runtime/runtime-terminal-contracts'
import type { TerminalTabCreateReply } from '../../../shared/workspace-layout/terminal-surfaces/terminal-reveal-identity'
import type {
  SessionTabCloseRequest,
  SessionTabCloseResponse
} from '../../../shared/workspace-layout/client-views/session-tab-close'

export type UiTerminalCommandApi = {
  onActivateWorktree: (
    callback: (data: {
      repoId: string
      worktreeId: string
      setup?: WorktreeSetupLaunch
      startup?: WorktreeStartupLaunch
      defaultTabs?: WorktreeDefaultTabsLaunch
      providesInitialSurface?: boolean
    }) => void
  ) => () => void
  onCreateTerminal: (
    callback: (data: {
      requestId?: string
      worktreeId: string
      command?: string
      cwd?: string
      env?: Record<string, string>
      launchConfig?: SleepingAgentLaunchConfig
      resumeProviderSession?: AgentProviderSessionMetadata
      launchToken?: string
      launchAgent?: TuiAgent
      viewMode?: 'terminal' | 'chat'
      targetGroupId?: string
      afterTabId?: string
      shellOverride?: string
      title?: string
      ptyId?: string
      activate?: boolean
      focus?: boolean
      presentation?: RuntimeTerminalPresentation
      surfaceOwner?: false
      agentLaunchViewer?: AgentLaunchTabViewerRule
      tabId?: string
      leafId?: string
      splitFromLeafId?: string
      splitDirection?: 'horizontal' | 'vertical'
      splitTelemetrySource?: TerminalPaneSplitSource
    }) => void
  ) => () => void
  onRequestTerminalCreate: (
    callback: (data: RuntimeTerminalCreateRequestPayload) => void
  ) => () => void
  onRequestTerminalTabMount: (
    callback: (data: { worktreeId: string; tabId?: string; ptyId?: string }) => void
  ) => () => void
  replyTerminalCreate: (reply: TerminalTabCreateReply) => void
  onPublishAgentLaunchTab: (callback: (data: AgentLaunchTabPublishRequest) => void) => () => void
  replyAgentLaunchTabPublish: (reply: AgentLaunchTabPublishReply) => void
  onAgentLaunchPaneVerdict: (callback: (data: AgentLaunchPaneVerdictEvent) => void) => () => void
  onLaunchRecipe: (callback: (data: PaneLaunchRecipe) => void) => () => void
  onRevealTerminalPane: (callback: (data: TerminalPaneRevealRequest) => void) => () => void
  replyTerminalPaneReveal: (reply: TerminalPaneRevealReply) => void
  onApplyAgentPaneActivity: (callback: (data: AgentPaneActivityRequest) => void) => () => void
  replyAgentPaneActivity: (reply: AgentPaneActivityReply) => void
  onSplitTerminal: (callback: (data: RendererTerminalSplitRequest) => void) => () => void
  onRenameTerminal: (
    callback: (data: { tabId: string; title: string | null; recordInteraction?: false }) => void
  ) => () => void
  onSetPaneTitle?: (
    callback: (data: { tabId: string; leafId: string; title: string | null }) => void
  ) => () => void
  onFocusTerminal: (
    callback: (data: {
      tabId: string
      worktreeId: string
      leafId?: string | null
      ackPaneKeyOnSuccess?: string
      flashFocusedPane?: boolean
      scrollToBottomIfOutputSinceLastView?: boolean
    }) => void
  ) => () => void
  onFocusEditorTab: (
    callback: (data: {
      tabId: string
      worktreeId: string
      paneKey?: string
      /** A notification click authorizes revealing the tab. */
      userInitiated?: boolean
    }) => void
  ) => () => void
  onCloseSessionTab: (callback: (data: { tabId: string; worktreeId: string }) => void) => () => void
  onSessionTabCloseRequest: (callback: (request: SessionTabCloseRequest) => void) => () => void
  respondSessionTabClose: (response: SessionTabCloseResponse) => void
  onMoveSessionTab: (
    callback: (data: { worktreeId: string } & RuntimeMobileSessionTabMove) => void
  ) => () => void
  onTerminalPaneMoveToNewTabRequest?: (
    callback: (request: TerminalPaneMoveToNewTabRequest) => void
  ) => () => void
  replyTerminalPaneMoveToNewTab?: (reply: TerminalPaneMoveToNewTabReply) => void
}
