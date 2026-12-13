import { useEffect, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'
import { useIsFetching } from '@tanstack/react-query'
import {
  beginRouteChunk,
  endRouteChunk,
  getLoadingSnapshot,
  notifyQueryFetchingCount,
  notifyRouteChange,
  subscribeLoadingSync,
} from '../lib/loadingSync'

const ROUTE_LABELS = {
  '/': 'your briefing',
  '/news': 'newsroom desks',
  '/economy': 'markets & economy',
  '/weather': 'weather bulletins',
  '/festivals': 'cultural calendar',
  '/education': 'education & exams',
  '/profile': 'account settings',
}

export function RouteSuspenseFallback() {
  useEffect(() => {
    beginRouteChunk()
    return () => endRouteChunk()
  }, [])

  return (
    <div className="page living-loading" role="status" aria-label="Loading stories">
      <div className="skeleton h-3 w-24" />
      <div className="skeleton h-10 w-2/3" />
      <div className="skeleton h-4 w-1/2" />
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map(i => <div key={i} className="grid gap-3">
          <div className="skeleton h-36" />
          <div className="skeleton h-5 w-4/5" />
          <div className="skeleton h-3 w-2/3" />
        </div>)}
      </div>
    </div>
  )
}

export function RouteSyncLoader() {
  const location = useLocation()
  const isFetching = useIsFetching()
  const { phase, progress, isRouteTransition, chunkPending, backendBusy } = useSyncExternalStore(
    subscribeLoadingSync,
    getLoadingSnapshot
  )

  useEffect(() => {
    notifyRouteChange(location.pathname)
  }, [location.pathname])

  useEffect(() => {
    notifyQueryFetchingCount(isFetching)
  }, [isFetching])

  if (phase === 'idle') return null

  const deskLabel = ROUTE_LABELS[location.pathname] || 'live data'
  const statusText = chunkPending ? 'Loading page view…' : `Updating ${deskLabel}…`

  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[1200] h-[2.5px] overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-[#FF9933] via-foreground to-[#138808] transition-[width,opacity] duration-200 ease-out"
          style={{
            width: `${progress}%`,
            opacity: phase === 'finishing' ? 0 : 1,
          }}
        />
      </div>

      {isRouteTransition && (backendBusy || phase === 'syncing') && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 left-1/2 z-[1150] -translate-x-1/2"
        >
          <div className="flex items-center gap-2.5 rounded-full border border-border-strong bg-background/90 px-4 py-2 shadow-lg backdrop-blur-md">
            <span className="size-3.5 animate-spin rounded-full border-2 border-[#FF9933]/35 border-t-[#138808]" />
            <span className="font-mono text-[11px] font-medium tracking-tight text-foreground">
              {statusText}
            </span>
          </div>
        </div>
      )}
    </>
  )
}
