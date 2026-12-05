import type { TaskPageComposerActionsModel } from './use-task-page-composer-actions'
import { TaskPageLinearFilters } from './linear/Filters'
import { TaskPageJiraFilters } from './jira/Filters'
import { TaskPageDartFilters } from './dart/Filters'
import { TaskPageGitLabFilters } from './gitlab/Filters'
import { TaskPageListBands } from './ListBands'
export function TaskPageProviderFilters({
  model
}: {
  model: TaskPageComposerActionsModel
}): React.JSX.Element | null {
  const { linearConnected, jiraConnected, dartConnected, taskSource } = model
  return taskSource === 'linear' && linearConnected ? (
    <TaskPageLinearFilters model={model} />
  ) : taskSource === 'jira' && jiraConnected ? (
    <TaskPageJiraFilters model={model} />
  ) : taskSource === 'dart' && dartConnected ? (
    <>
      <TaskPageListBands model={model} />
      <TaskPageDartFilters model={model} />
    </>
  ) : taskSource === 'gitlab' ? (
    <TaskPageGitLabFilters model={model} />
  ) : (
    <TaskPageListBands model={model} />
  )
}
