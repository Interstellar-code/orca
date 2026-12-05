import { defineMethod } from '../../../core'
import {
  AddComment,
  Connect,
  CreateTask,
  DART_METHOD_PERMISSIONS,
  ListComments,
  ListTasks,
  TaskId,
  UpdateTask,
  UpdateTaskBlockers,
  UpdateTaskDescription
} from '../../../../../../shared/rpc-contract/dart-params'

// dart.connect carries the API token: no handler here may log or echo params.
export const DART_METHODS = [
  defineMethod({
    name: 'dart.status',
    permission: DART_METHOD_PERMISSIONS['dart.status'],
    share: 'not-shared',
    params: null,
    handler: async (_params, { runtime }) => runtime.dartStatus()
  }),
  defineMethod({
    name: 'dart.connect',
    permission: DART_METHOD_PERMISSIONS['dart.connect'],
    share: 'not-shared',
    params: Connect,
    handler: async (params, { runtime }) => runtime.dartConnect(params)
  }),
  defineMethod({
    name: 'dart.disconnect',
    permission: DART_METHOD_PERMISSIONS['dart.disconnect'],
    share: 'not-shared',
    params: null,
    handler: async (_params, { runtime }) => runtime.dartDisconnect()
  }),
  defineMethod({
    name: 'dart.testConnection',
    permission: DART_METHOD_PERMISSIONS['dart.testConnection'],
    share: 'not-shared',
    params: null,
    handler: async (_params, { runtime }) => runtime.dartTestConnection()
  }),
  defineMethod({
    name: 'dart.config',
    permission: DART_METHOD_PERMISSIONS['dart.config'],
    share: 'not-shared',
    params: null,
    handler: async (_params, { runtime }) => runtime.dartConfig()
  }),
  defineMethod({
    name: 'dart.listTasks',
    permission: DART_METHOD_PERMISSIONS['dart.listTasks'],
    share: 'not-shared',
    params: ListTasks,
    handler: async (params, { runtime }) => runtime.dartListTasks(params)
  }),
  defineMethod({
    name: 'dart.getTask',
    permission: DART_METHOD_PERMISSIONS['dart.getTask'],
    share: 'not-shared',
    params: TaskId,
    handler: async (params, { runtime }) => runtime.dartGetTask(params)
  }),
  defineMethod({
    name: 'dart.listComments',
    permission: DART_METHOD_PERMISSIONS['dart.listComments'],
    share: 'not-shared',
    params: ListComments,
    handler: async (params, { runtime }) => runtime.dartListComments(params)
  }),
  defineMethod({
    name: 'dart.createTask',
    permission: DART_METHOD_PERMISSIONS['dart.createTask'],
    share: 'not-shared',
    params: CreateTask,
    handler: async (params, { runtime }) => runtime.dartCreateTask(params)
  }),
  defineMethod({
    name: 'dart.updateTask',
    permission: DART_METHOD_PERMISSIONS['dart.updateTask'],
    share: 'not-shared',
    params: UpdateTask,
    handler: async (params, { runtime }) => runtime.dartUpdateTask(params)
  }),
  defineMethod({
    name: 'dart.updateTaskDescription',
    permission: DART_METHOD_PERMISSIONS['dart.updateTaskDescription'],
    share: 'not-shared',
    params: UpdateTaskDescription,
    handler: async (params, { runtime }) => runtime.dartUpdateTaskDescription(params)
  }),
  defineMethod({
    name: 'dart.updateTaskBlockers',
    permission: DART_METHOD_PERMISSIONS['dart.updateTaskBlockers'],
    share: 'not-shared',
    params: UpdateTaskBlockers,
    handler: async (params, { runtime }) => runtime.dartUpdateTaskBlockers(params)
  }),
  defineMethod({
    name: 'dart.addComment',
    permission: DART_METHOD_PERMISSIONS['dart.addComment'],
    share: 'not-shared',
    params: AddComment,
    handler: async (params, { runtime }) => runtime.dartAddComment(params)
  })
]
