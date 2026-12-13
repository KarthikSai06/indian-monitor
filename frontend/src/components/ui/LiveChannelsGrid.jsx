import { useEffect, useMemo, useRef, useState } from 'react'
import useStore from '../../store/useStore'

let ytPreconnected = false
function preconnectYouTube() {
  if (ytPreconnected || typeof document === 'undefined') return
  ytPreconnected = true
  const link = document.createElement('link')
  link.rel = 'preconnect'
  link.href = 'https://www.youtube-nocookie.com'
  link.crossOrigin = 'anonymous'
  document.head.appendChild(link)
}

function ChannelAvatar({ channel, size = 'sm' }) {
  const [failed, setFailed] = useState(false)
  const dims =
    size === 'lg' ? 'size-12 text-sm' : size === 'xs' ? 'size-4 text-[8px]' : size === 'md' ? 'size-6 text-[9px]' : 'size-5 text-[8px]'
  const code =
    (channel?.name || 'TV')
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'TV'

  if (channel?.avatar && !failed) {
    return (
      <img
        src={channel.avatar}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} shrink-0 rounded-full border border-border/80 bg-surface object-cover`}
      />
    )
  }

  return (
    <span
      className={`inline-flex ${dims} shrink-0 items-center justify-center rounded-full border font-mono font-semibold tracking-tight ${
        channel?.isLive
          ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
          : 'border-border bg-stage text-muted-foreground'
      }`}
    >
      {code}
    </span>
  )
}

function WebcamCard({
  channel,
  compact = false,
  isPinned = false,
  onTogglePin,
  isFavorite = false,
  onToggleFavorite,
  activePlayer = false,
  onActivatePlay,
}) {
  const hasVideo = !!channel.embedUrl
  const ytLink = channel.ytLink || `https://www.youtube.com/@${channel.handle}/live`
  const posterUrl = channel.thumbUrl || (channel.videoId ? `https://i.ytimg.com/vi/${channel.videoId}/hqdefault.jpg` : null)

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-background transition-colors hover:border-foreground/25">
      <div className="relative aspect-video bg-black">
        {hasVideo ? (
          isPinned ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-neutral-900 to-black p-4 text-center">
              <ChannelAvatar channel={channel} size={compact ? 'md' : 'lg'} />
              <div className="mt-2 font-mono text-[11px] font-medium text-white">Playing in Floating PiP</div>
              <button
                type="button"
                onClick={() => onTogglePin?.(null)}
                className="press mt-2.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 font-mono text-[10px] font-medium text-white backdrop-blur-md hover:bg-white/25"
              >
                Restore Inline
              </button>
            </div>
          ) : activePlayer ? (
            <iframe
              src={channel.embedUrl}
              title={channel.name}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="block size-full border-0"
              loading="lazy"
            />
          ) : (
            <button
              type="button"
              onClick={onActivatePlay}
              onPointerEnter={preconnectYouTube}
              onFocus={preconnectYouTube}
              aria-label={`Play ${channel.name} live stream`}
              className="group relative block size-full cursor-pointer overflow-hidden border-0 bg-neutral-950 p-0 text-left"
            >
              {posterUrl ? (
                <img
                  src={posterUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover opacity-80 transition-transform duration-300 group-hover:scale-[1.03] group-hover:opacity-95"
                />
              ) : null}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/65 px-3.5 py-1.5 font-mono text-[11px] font-medium text-white backdrop-blur-md transition-transform duration-150 group-hover:scale-105 group-hover:bg-black/80">
                  <span aria-hidden="true">▶</span>
                  <span>{compact ? 'Watch' : 'Watch Live'}</span>
                </span>
              </span>
            </button>
          )
        ) : (
          <a
            href={ytLink}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-neutral-900 to-black p-3 text-center no-underline"
          >
            <div className="mb-2 flex items-center justify-center">
              <ChannelAvatar channel={channel} size="lg" />
            </div>
            <div
              className={`mb-1 font-medium text-white ${compact ? 'text-caption' : 'text-body-sm'}`}
            >
              {channel.name}
            </div>
            {!compact ? (
              <div className="mb-2 text-micro text-white/65">
                {channel.embedBlocked ? 'Direct embed disabled · Watch on YouTube' : 'Off air · Watch on YouTube'}
              </div>
            ) : null}
            <span className="rounded-full bg-red-600 px-3 py-1 font-mono text-[10px] font-medium text-white">
              Watch YouTube
            </span>
          </a>
        )}
        <div className="pointer-events-none absolute top-2 left-2 z-10 flex items-center gap-1.5">
          {channel.isLive ? (
            <span className="live-badge">
              <span className="live-dot" /> LIVE
            </span>
          ) : null}
          <span className="rounded-md bg-black/75 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm">
            {channel.state}
          </span>
        </div>
      </div>

      <div
        className={`flex items-center justify-between gap-2.5 border-t border-border bg-surface ${
          compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <ChannelAvatar channel={channel} size="md" />
          <div className="min-w-0">
            <div className="truncate text-caption font-medium text-foreground">{channel.name}</div>
            <div className="font-mono text-[10px] text-muted-foreground">
              {channel.lang}
              {channel.isLive ? ' · LIVE' : ' · Standby'}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {onToggleFavorite ? (
            <button
              type="button"
              onClick={() => onToggleFavorite(channel)}
              aria-pressed={isFavorite}
              title={isFavorite ? 'Remove from state favourites' : 'Add to initial 4 state favourites'}
              aria-label={isFavorite ? `Remove ${channel.name} from favourites` : `Favourite ${channel.name}`}
              className={`shrink-0 rounded-md border px-2 py-1 font-mono text-[10px] transition-colors ${
                isFavorite
                  ? 'border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground'
              }`}
            >
              {isFavorite ? '★' : '☆'}
            </button>
          ) : null}
          {hasVideo && onTogglePin ? (
            <button
              type="button"
              onClick={() => onTogglePin(isPinned ? null : channel)}
              aria-pressed={isPinned}
              className={`shrink-0 rounded-md border px-2 py-1 font-mono text-[10px] transition-colors ${
                isPinned
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground'
              }`}
            >
              {isPinned ? 'Pinned ✓' : 'Pin PiP'}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default function LiveChannelsGrid({ channels }) {
  const [liveOnly, setLiveOnly] = useState(false)
  const [nationalSearch, setNationalSearch] = useState('')
  const [selectedNational, setSelectedNational] = useState(null)
  const [activeStreamSlot, setActiveStreamSlot] = useState('national')
  const sectionRef = useRef(null)
  const {
    pinnedChannel,
    setPinnedChannel,
    favoriteStateChannels,
    toggleFavoriteStateChannel,
    clearFavoriteStateChannels,
  } = useStore()
  const isSameChannel = (a, b) => Boolean(a && b && (a.handle === b.handle || a.name === b.name))

  const nationalChannels = useMemo(() => {
    const base = (channels || []).filter((c) => c.state === 'National')
    return liveOnly ? base.filter((c) => c.isLive) : base
  }, [channels, liveOnly])

  const activeNational = selectedNational || nationalChannels[0] || null

  const filteredNational = useMemo(() => {
    return nationalChannels.filter((c) =>
      c.name.toLowerCase().includes(nationalSearch.toLowerCase()),
    )
  }, [nationalChannels, nationalSearch])

  const states = useMemo(() => {
    const src = liveOnly ? (channels || []).filter((c) => c.isLive) : channels || []
    const s = new Set(src.filter((c) => c.state !== 'National').map((c) => c.state))
    return Array.from(s).sort((a, b) => a.localeCompare(b))
  }, [channels, liveOnly])

  const [selectedState, setSelectedState] = useState('')
  const [stateSearch, setStateSearch] = useState('')
  const [showAllState, setShowAllState] = useState(false)
  const [pickFavoritesOpen, setPickFavoritesOpen] = useState(false)

  const activeState = states.includes(selectedState) ? selectedState : states[0] || ''

  const stateChannels = useMemo(() => {
    const base = (channels || []).filter((c) => c.state === activeState)
    return liveOnly ? base.filter((c) => c.isLive) : base
  }, [channels, activeState, liveOnly])

  const stateFavHandles = useMemo(
    () => favoriteStateChannels?.[activeState] || [],
    [favoriteStateChannels, activeState],
  )

  useEffect(() => {
    const el = sectionRef.current
    if (!el || !activeStreamSlot || typeof IntersectionObserver === 'undefined') return undefined

    let offscreenTimer = null
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          if (offscreenTimer) {
            clearTimeout(offscreenTimer)
            offscreenTimer = null
          }
          return
        }
        if (!offscreenTimer) {
          offscreenTimer = setTimeout(() => {
            setActiveStreamSlot(null)
          }, 4000)
        }
      },
      { threshold: 0.05 },
    )

    observer.observe(el)
    return () => {
      observer.disconnect()
      if (offscreenTimer) clearTimeout(offscreenTimer)
    }
  }, [activeStreamSlot])

  useEffect(() => {
    if (typeof document === 'undefined' || !activeStreamSlot?.startsWith('state:')) return undefined

    let hiddenTimer = null
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        if (hiddenTimer) {
          clearTimeout(hiddenTimer)
          hiddenTimer = null
        }
        return
      }
      if (!hiddenTimer) {
        hiddenTimer = setTimeout(() => {
          setActiveStreamSlot((curr) => (curr?.startsWith('state:') ? null : curr))
        }, 5000)
      }
    }

    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      if (hiddenTimer) clearTimeout(hiddenTimer)
    }
  }, [activeStreamSlot])

  const orderedStateChannels = useMemo(() => {
    const filtered = stateChannels.filter((c) => c.name.toLowerCase().includes(stateSearch.toLowerCase()))
    if (!stateFavHandles.length) return filtered
    const favOrder = new Map(stateFavHandles.map((h, i) => [h, i]))
    return [...filtered].sort((a, b) => {
      const ia = favOrder.has(a.handle) ? favOrder.get(a.handle) : Number.MAX_SAFE_INTEGER
      const ib = favOrder.has(b.handle) ? favOrder.get(b.handle) : Number.MAX_SAFE_INTEGER
      return ia - ib
    })
  }, [stateChannels, stateSearch, stateFavHandles])

  const visibleStateChannels = showAllState ? orderedStateChannels : orderedStateChannels.slice(0, 4)
  const extraStateCount = Math.max(0, orderedStateChannels.length - 4)

  if (!channels || channels.length === 0) return null

  const totalLive = (channels || []).filter((c) => c.isLive).length

  return (
    <section ref={sectionRef} className="pb-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-micro text-muted-foreground">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          <span>{totalLive} channels currently streaming live</span>
        </div>
        <button
          type="button"
          onClick={() => setLiveOnly((v) => !v)}
          className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
            liveOnly
              ? 'border-foreground bg-foreground text-background'
              : 'border-border bg-surface text-muted-foreground hover:text-foreground'
          }`}
        >
          {liveOnly ? 'Showing Live Only ✓' : 'Live Only'}
        </button>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2 lg:items-stretch">
        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-medium tracking-tight text-foreground">
              National Network
            </h3>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search national…"
                value={nationalSearch}
                onChange={(e) => setNationalSearch(e.target.value)}
                className="h-8 w-40 rounded-full border border-border bg-background px-3 text-caption text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:w-44"
              />
              <span className="font-mono text-micro text-muted-foreground tabular-nums">
                {nationalChannels.length} feeds
              </span>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3.5">
            <div className="bm-select-list flex max-h-[104px] flex-wrap gap-1.5 overflow-y-auto overscroll-contain pr-1">
              {filteredNational.length > 0 ? (
                filteredNational.map((ch) => {
                  const isActive = activeNational?.name === ch.name
                  return (
                      <button
                        key={ch.channelId || ch.name}
                        type="button"
                        onPointerEnter={preconnectYouTube}
                        onClick={() => {
                          setSelectedNational(ch)
                          setActiveStreamSlot('national')
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-caption font-medium whitespace-nowrap transition-colors ${
                          isActive
                            ? 'border-foreground bg-foreground text-background'
                            : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                        }`}
                      >
                        <ChannelAvatar channel={ch} size="sm" />
                        <span>{ch.name}</span>
                      </button>
                  )
                })
              ) : (
                <div className="px-2 py-1.5 text-caption text-muted-foreground">No matches</div>
              )}
            </div>

            <div className="min-w-0 w-full">
              {activeNational ? (
                <WebcamCard
                  key={activeNational.channelId || activeNational.name}
                  channel={activeNational}
                  isPinned={isSameChannel(pinnedChannel, activeNational)}
                  onTogglePin={setPinnedChannel}
                  activePlayer={activeStreamSlot === 'national'}
                  onActivatePlay={() => setActiveStreamSlot('national')}
                />
              ) : (
                <div className="aspect-video rounded-xl bg-black" />
              )}
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-medium tracking-tight text-foreground">
              State Network
            </h3>
            <div className="flex items-center gap-2">
              {stateChannels.length > 4 ? (
                <button
                  type="button"
                  onClick={() => setPickFavoritesOpen((v) => !v)}
                  aria-pressed={pickFavoritesOpen}
                  className={`press rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium transition-colors ${
                    pickFavoritesOpen || stateFavHandles.length > 0
                      ? 'border-amber-500/45 bg-amber-500/12 text-amber-600 dark:text-amber-400'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground'
                  }`}
                >
                  ★ Favourites{stateFavHandles.length > 0 ? ` (${stateFavHandles.length}/4)` : ''}
                </button>
              ) : null}
              <span className="font-mono text-micro text-muted-foreground tabular-nums">
                {activeState || 'All states'} · {orderedStateChannels.length} {orderedStateChannels.length === 1 ? 'feed' : 'feeds'}
              </span>
            </div>
          </div>

          <div className="mb-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <select
              value={activeState}
              onChange={(e) => {
                setSelectedState(e.target.value)
                setShowAllState(false)
                setPickFavoritesOpen(false)
              }}
              aria-label="Select state broadcast network"
              className="h-9 min-w-0 rounded-xl border border-border bg-background px-3 text-caption text-foreground focus:border-foreground focus:outline-none"
            >
              <option value="" disabled>
                Select State
              </option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Search state channels…"
              value={stateSearch}
              onChange={(e) => setStateSearch(e.target.value)}
              className="h-9 min-w-0 rounded-xl border border-border bg-background px-3 text-caption text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
            />
          </div>

          {pickFavoritesOpen && stateChannels.length > 0 ? (
            <div className="mb-3.5 rounded-xl border border-border bg-stage/70 p-2.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-muted-foreground">
                  Pick up to 4 favourites for the initial box ({stateFavHandles.length}/4)
                </span>
                {stateFavHandles.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => clearFavoriteStateChannels(activeState)}
                    className="font-mono text-[10px] text-muted-foreground underline underline-offset-2 hover:text-foreground"
                  >
                    Reset
                  </button>
                ) : null}
              </div>
              <div className="bm-select-list flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {stateChannels.map((ch) => {
                  const fav = stateFavHandles.includes(ch.handle)
                  return (
                    <button
                      key={ch.handle || ch.name}
                      type="button"
                      onClick={() => toggleFavoriteStateChannel(activeState, ch.handle)}
                      aria-pressed={fav}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        fav
                          ? 'border-amber-500/50 bg-amber-500/15 text-foreground'
                          : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                      }`}
                    >
                      <ChannelAvatar channel={ch} size="xs" />
                      <span>{ch.name}</span>
                      <span className={fav ? 'text-amber-500' : 'opacity-45'}>{fav ? '★' : '☆'}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}

          <div className={`grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 ${showAllState ? 'bm-select-list max-h-[430px] overflow-y-auto overscroll-contain pr-1' : ''}`}>
            {visibleStateChannels.length > 0 ? (
              visibleStateChannels.map((ch) => (
                <WebcamCard
                  key={ch.channelId || ch.name}
                  channel={ch}
                  compact
                  isPinned={isSameChannel(pinnedChannel, ch)}
                  onTogglePin={setPinnedChannel}
                  isFavorite={stateFavHandles.includes(ch.handle)}
                  onToggleFavorite={(item) => toggleFavoriteStateChannel(activeState, item.handle)}
                  activePlayer={activeStreamSlot === `state:${ch.handle}`}
                  onActivatePlay={() => setActiveStreamSlot(`state:${ch.handle}`)}
                />
              ))
            ) : (
              <div className="col-span-full rounded-xl border border-border bg-background py-10 text-center text-caption text-muted-foreground">
                No active channels found for {activeState}
              </div>
            )}
          </div>

          {extraStateCount > 0 ? (
            <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2.5">
              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                Showing {visibleStateChannels.length} of {orderedStateChannels.length} channels
              </span>
              <button
                type="button"
                onClick={() => setShowAllState((v) => !v)}
                className="press rounded-full border border-border bg-stage px-3 py-1 font-mono text-[10px] font-medium text-foreground transition-colors hover:border-foreground/40"
              >
                {showAllState ? 'Show 4 only ↑' : `Show more (+${extraStateCount}) ↓`}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
