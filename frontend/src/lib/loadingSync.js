// Shared external store synchronizing page route transitions with backend queries and API fetches

let activeRequests = 0
let queryFetching = 0
let chunkPending = false
let lastPath = ''
let phase = 'idle' // 'idle' | 'syncing' | 'finishing'
let progress = 0
let isRouteTransition = false
let tickTimer = null
let finishTimer = null
let snapshot = {
  phase: 'idle',
  progress: 0,
  isRouteTransition: false,
  chunkPending: false,
  backendBusy: false,
}
const listeners = new Set()

function computeBusy() {
  return activeRequests > 0 || queryFetching > 0 || chunkPending
}

function emit() {
  snapshot = {
    phase,
    progress,
    isRouteTransition,
    chunkPending,
    backendBusy: computeBusy(),
  }
  for (const listener of listeners) {
    listener()
  }
}

function clearTimers() {
  if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
  }
  if (finishTimer) {
    clearTimeout(finishTimer)
    finishTimer = null
  }
}

function ensureTicker() {
  if (tickTimer) return
  tickTimer = setInterval(() => {
    if (progress >= 90) return
    const step = progress < 45 ? 10 : progress < 75 ? 4 : 1.5
    progress = Math.min(90, progress + step)
    emit()
  }, 180)
}

function scheduleFinish() {
  if (finishTimer) clearTimeout(finishTimer)
  finishTimer = setTimeout(() => {
    if (computeBusy()) return
    clearTimers()
    phase = 'finishing'
    progress = 100
    emit()
    finishTimer = setTimeout(() => {
      if (computeBusy()) {
        phase = 'syncing'
        progress = 20
        ensureTicker()
        emit()
        return
      }
      phase = 'idle'
      progress = 0
      isRouteTransition = false
      emit()
    }, 280)
  }, 160)
}

function evaluate() {
  const busy = computeBusy()
  if (busy) {
    if (finishTimer) {
      clearTimeout(finishTimer)
      finishTimer = null
    }
    if (phase === 'idle' || phase === 'finishing') {
      phase = 'syncing'
      if (progress < 18 || progress >= 95) progress = 18
    }
    ensureTicker()
    emit()
    return
  }

  if (phase === 'syncing') {
    scheduleFinish()
  }
}

export function notifyRouteChange(pathname) {
  if (!lastPath) {
    lastPath = pathname
    return
  }
  if (lastPath === pathname) return
  lastPath = pathname
  if (finishTimer) {
    clearTimeout(finishTimer)
    finishTimer = null
  }
  isRouteTransition = true
  phase = 'syncing'
  progress = 22
  ensureTicker()
  emit()
  // Allow newly mounted route components a frame to fire initial queries; finish cleanly if cached
  scheduleFinish()
}

export function notifyQueryFetchingCount(count) {
  const next = Math.max(0, Number(count) || 0)
  if (next === queryFetching) return
  queryFetching = next
  evaluate()
}

export function beginBackendRequest() {
  activeRequests += 1
  evaluate()
  let settled = false
  const guardTimer = setTimeout(() => {
    if (!settled) {
      settled = true
      activeRequests = Math.max(0, activeRequests - 1)
      evaluate()
    }
  }, 15000)

  return () => {
    if (settled) return
    settled = true
    clearTimeout(guardTimer)
    activeRequests = Math.max(0, activeRequests - 1)
    evaluate()
  }
}

export function beginRouteChunk() {
  if (!chunkPending) {
    chunkPending = true
    evaluate()
  }
}

export function endRouteChunk() {
  if (chunkPending) {
    chunkPending = false
    evaluate()
  }
}

export function subscribeLoadingSync(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getLoadingSnapshot() {
  return snapshot
}

let fetchPatched = false

export function installApiFetchSync() {
  if (fetchPatched || typeof window === 'undefined' || typeof window.fetch !== 'function') return
  fetchPatched = true
  const nativeFetch = window.fetch.bind(window)

  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input?.url || ''
    const isApiCall = url.startsWith('/api/') && !url.startsWith('/api/ai/chat') && !url.startsWith('/api/auth/me')
    const done = isApiCall ? beginBackendRequest() : null
    try {
      return await nativeFetch(input, init)
    } finally {
      if (done) done()
    }
  }
}
