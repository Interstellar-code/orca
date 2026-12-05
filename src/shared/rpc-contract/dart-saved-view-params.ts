import { z } from 'zod'
import {
  MAX_DART_SAVED_VIEW_ID_LENGTH,
  MAX_DART_SAVED_VIEW_NAME_LENGTH
} from '../dart/dart-saved-views'
import { DART_TITLE_MAX_LENGTH } from '../dart/dart-text-limits'
import { lazyZodSchema } from '../schema/lazy-zod-schema'

const ViewId = lazyZodSchema(() => z.string().max(MAX_DART_SAVED_VIEW_ID_LENGTH).trim().min(1))
const ViewName = lazyZodSchema(() => z.string().max(MAX_DART_SAVED_VIEW_NAME_LENGTH).trim().min(1))
const FilterText = lazyZodSchema(() => z.string().max(DART_TITLE_MAX_LENGTH).nullable())

export const DartBoardFiltersParam = lazyZodSchema(() =>
  z.object({
    mine: z.boolean(),
    status: FilterText,
    dartboard: FilterText,
    search: z.string().max(DART_TITLE_MAX_LENGTH),
    tag: FilterText,
    priority: FilterText,
    onHold: z.boolean(),
    blockedOnHold: z.boolean().optional()
  })
)

export const DartSavedViewParam = lazyZodSchema(() =>
  z.object({
    id: ViewId,
    name: ViewName,
    filters: DartBoardFiltersParam,
    layout: z.enum(['list', 'board']),
    showEmptyColumns: z.boolean(),
    nestSubtasks: z.boolean().optional()
  })
)

export const DartSavedViewMutationParam = lazyZodSchema(() =>
  z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('save'), view: DartSavedViewParam }),
    z.object({ kind: z.literal('rename'), id: ViewId, name: ViewName }),
    z.object({ kind: z.literal('delete'), id: ViewId }),
    z.object({ kind: z.literal('select'), id: ViewId.nullable() })
  ])
)
