import { z } from 'zod'
import { DART_TASK_ID_PATTERN } from '../dart/dart-issue-url'
import {
  DART_COMMENT_MAX_LENGTH,
  DART_REQUEST_TEXT_MAX_BYTES,
  DART_TITLE_MAX_LENGTH,
  checkDartRequestText,
  type DartTextField
} from '../dart/dart-text-limits'
import { lazyZodSchema } from '../schema/lazy-zod-schema'
import { OptionalPlainString, OptionalString, requiredString } from './rpc-param-primitives'

export const DART_BLOCKER_IDS_MAX = 100

export const DartTaskId = lazyZodSchema(() =>
  z.string().trim().regex(DART_TASK_ID_PATTERN, 'Expected a 12-character Dart task id')
)

// Text caps are Orca's own (Dart's schema has none); the byte cap keeps a remote request under the host frame limit.
function textWithin(field: DartTextField, message: string) {
  return lazyZodSchema(() =>
    z.union([
      z.string().refine((text) => checkDartRequestText(field, text).ok, message),
      z.undefined()
    ])
  )
}

const TitleWithinLimit = textWithin(
  'title',
  `Title is longer than ${DART_TITLE_MAX_LENGTH} characters`
)
const DescriptionWithinLimit = textWithin(
  'description',
  `Description is larger than ${DART_REQUEST_TEXT_MAX_BYTES} bytes`
)

// A datetime with offset (older hosts) or a date-only value (`dart.writes.v2`).
const DartIsoDate = lazyZodSchema(() =>
  z
    .union([
      z.string().datetime({ offset: true }),
      z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      z.null()
    ])
    .optional()
)

const DartSize = lazyZodSchema(() => z.union([z.string(), z.number().int(), z.null()]).optional())

export const CreateTask = lazyZodSchema(() =>
  z.object({
    title: requiredString('Title is required').pipe(
      z
        .string()
        .refine(
          (title) => checkDartRequestText('title', title).ok,
          `Title is longer than ${DART_TITLE_MAX_LENGTH} characters`
        )
    ),
    description: OptionalPlainString.pipe(DescriptionWithinLimit).optional(),
    dartboard: OptionalString,
    type: OptionalString,
    status: OptionalString,
    priority: OptionalString,
    assignee: OptionalString,
    tags: z.array(requiredString('Tag cannot be empty')).optional(),
    startAt: DartIsoDate,
    dueAt: DartIsoDate,
    size: DartSize
  })
)

export const UpdateTask = lazyZodSchema(() =>
  z.object({
    taskId: DartTaskId,
    updates: z
      .object({
        title: OptionalString.pipe(TitleWithinLimit).optional(),
        description: OptionalPlainString.pipe(DescriptionWithinLimit).optional(),
        dartboard: OptionalString,
        type: OptionalString,
        status: OptionalString,
        priority: z.union([z.string(), z.null()]).optional(),
        assignee: z.union([z.string(), z.null()]).optional(),
        tags: z.array(requiredString('Tag cannot be empty')).optional(),
        startAt: DartIsoDate,
        dueAt: DartIsoDate,
        size: DartSize
      })
      .refine((updates) => Object.values(updates).some((value) => value !== undefined), {
        message: 'At least one update is required'
      })
  })
)

// Never `occurrence`: a non-unique target must make Dart refuse, not pick one. The strict object turns a stray key into an invalid-argument reply.
const DescriptionUpdate = lazyZodSchema(() =>
  z
    .object({
      type: z.enum(['replace', 'insert_before', 'insert_after', 'delete']),
      oldText: z.string().min(1).optional(),
      anchorText: z.string().min(1).optional(),
      newText: z.string().optional()
    })
    .strict()
    .superRefine((update, ctx) => {
      const required = {
        replace: ['oldText', 'newText'],
        delete: ['oldText'],
        insert_before: ['anchorText', 'newText'],
        insert_after: ['anchorText', 'newText']
      } as const
      const needed: readonly string[] = required[update.type]
      for (const field of ['oldText', 'anchorText', 'newText'] as const) {
        if (needed.includes(field) && update[field] === undefined) {
          ctx.addIssue({ code: 'custom', message: `${update.type} needs ${field}`, path: [field] })
        } else if (!needed.includes(field) && update[field] !== undefined) {
          ctx.addIssue({
            code: 'custom',
            message: `${update.type} does not take ${field}`,
            path: [field]
          })
        }
      }
    })
)

export const UpdateTaskBlockers = lazyZodSchema(() =>
  z
    .object({
      taskId: DartTaskId,
      blockerIds: z
        .array(DartTaskId)
        .max(DART_BLOCKER_IDS_MAX)
        .refine((ids) => new Set(ids).size === ids.length, 'Blocker ids must be unique')
    })
    .refine((params) => !params.blockerIds.includes(params.taskId), {
      message: 'A task cannot block itself',
      path: ['blockerIds']
    })
)

export const UpdateTaskDescription = lazyZodSchema(() =>
  z.object({
    taskId: DartTaskId,
    updates: z
      .array(DescriptionUpdate)
      .min(1)
      .refine(
        (updates) =>
          checkDartRequestText(
            'descriptionPatch',
            updates
              .flatMap((update) => [update.oldText, update.anchorText, update.newText])
              .filter((text) => text !== undefined)
          ).ok,
        `Description change is larger than ${DART_REQUEST_TEXT_MAX_BYTES} bytes`
      )
  })
)

export const AddComment = lazyZodSchema(() =>
  z.object({
    taskId: DartTaskId,
    text: requiredString('Comment text is required').pipe(
      z
        .string()
        .refine(
          (text) => checkDartRequestText('comment', text).ok,
          `Comment is longer than ${DART_COMMENT_MAX_LENGTH} characters`
        )
    ),
    parentId: OptionalString
  })
)
