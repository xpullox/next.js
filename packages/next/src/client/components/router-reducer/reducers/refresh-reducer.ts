import type {
  Mutable,
  ReadonlyReducerState,
  ReducerState,
  RefreshAction,
} from '../router-reducer-types'
import { handleNavigationResult } from './navigate-reducer'
import { refresh as refreshUsingSegmentCache } from '../../segment-cache/navigation'
import { revalidateEntireCache } from '../../segment-cache/cache'

export function refreshReducer(
  state: ReadonlyReducerState,
  action: RefreshAction
): ReducerState {
  // Client-initiated refreshes (router.refresh()) purge the entire
  // prefetch cache. This is unlike the Server Action-based refresh(), which
  // only purges the dynamic data cache.
  const currentNextUrl = state.nextUrl
  const currentRouterState = state.tree
  revalidateEntireCache(currentNextUrl, currentRouterState)

  const currentUrl = new URL(state.canonicalUrl, action.origin)
  const seedData = null
  const seedHead = null
  const result = refreshUsingSegmentCache(
    currentUrl,
    currentRouterState,
    currentNextUrl,
    state.renderedSearch,
    state.canonicalUrl,
    seedData,
    seedHead
  )

  const mutable: Mutable = {}
  mutable.preserveCustomHistoryState = false

  return handleNavigationResult(currentUrl, state, mutable, false, result)
}
