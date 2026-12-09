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
  '/': 'telemetry & intelligence',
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
    <div className="page flex flex-col gap-4 py-6" role="status" aria-label="Loading page module">
      <div className="glass-card rounded-2xl border border-border/80 bg-surface/70 p-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="size-4 animate-spin rounded-full border-2 border-foreground/25 border-t-foreground" />
          <span className="font-mono text-caption text-muted-foreground">Loading view module…</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="skeleton h-24 rounded-xl" />
          <div className="skeleton h-24 rounded-xl" />
          <div className="skeleton hidden h-24 rounded-xl lg:block" />
        </div>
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
  const statusText = chunkPending ? 'Loading page view…' : `Syncing ${deskLabel}…`

  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[1200] h-[2.5px] overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-sky-400 via-foreground to-emerald-400 transition-[width,opacity] duration-200 ease-out"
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
          <div className="flex items-center gap-2.5 rounded-full border border-border/80 bg-surface/85 px-4 py-2 shadow-lg backdrop-blur-xl">
            <span className="size-3.5 animate-spin rounded-full border-2 border-foreground/25 border-t-foreground" />
            <span className="font-mono text-[11px] font-medium tracking-tight text-foreground">
              {statusText}
            </span>
          </div>
        </div>
      )}
    </>
  )
}
