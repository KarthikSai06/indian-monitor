import { useMemo, useState } from 'react'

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

function WebcamCard({ channel, compact = false, onPinMiniPlayer }) {
  const hasVideo = !!channel.embedUrl
  const ytLink = channel.ytLink || `https://www.youtube.com/@${channel.handle}/live`

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-background transition-colors hover:border-foreground/25">
      <div className="relative aspect-video bg-black">
        {hasVideo ? (
          <iframe
            src={channel.embedUrl}
            title={channel.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="block size-full border-0"
            loading="lazy"
          />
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
              <div className="mb-2 text-micro text-white/65">Off air · opens YouTube</div>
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
        {hasVideo && onPinMiniPlayer ? (
          <button
            type="button"
            onClick={() => onPinMiniPlayer(channel)}
            className="shrink-0 rounded-md border border-border px-2 py-1 font-mono text-[10px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            Pin PiP
          </button>
        ) : null}
      </div>
    </div>
  )
}

export default function LiveChannelsGrid({ channels }) {
  const [liveOnly, setLiveOnly] = useState(false)
  const [nationalSearch, setNationalSearch] = useState('')
  const [selectedNational, setSelectedNational] = useState(null)
  const [miniChannel, setMiniChannel] = useState(null)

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

  const activeState = states.includes(selectedState) ? selectedState : states[0] || ''

  const stateChannels = useMemo(() => {
    const base = (channels || []).filter((c) => c.state === activeState)
    return liveOnly ? base.filter((c) => c.isLive) : base
  }, [channels, activeState, liveOnly])

  const filteredStateChannels = useMemo(() => {
    return stateChannels
      .filter((c) => c.name.toLowerCase().includes(stateSearch.toLowerCase()))
      .slice(0, 4)
  }, [stateChannels, stateSearch])

  if (!channels || channels.length === 0) return null

  const totalLive = (channels || []).filter((c) => c.isLive).length

  return (
    <section className="pb-4">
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

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5">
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

          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap gap-1.5">
              {filteredNational.length > 0 ? (
                filteredNational.map((ch) => {
                  const isActive = activeNational?.name === ch.name
                  return (
                      <button
                        key={ch.channelId || ch.name}
                        type="button"
                        onClick={() => setSelectedNational(ch)}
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
                  onPinMiniPlayer={setMiniChannel}
                />
              ) : (
                <div className="aspect-video rounded-xl bg-black" />
              )}
            </div>
          </div>
        </div>

        <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-medium tracking-tight text-foreground">
              State Network
            </h3>
            <span className="font-mono text-micro text-muted-foreground tabular-nums">
              {activeState || 'All states'}
            </span>
          </div>

          <div className="mb-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <select
              value={activeState}
              onChange={(e) => setSelectedState(e.target.value)}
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

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredStateChannels.length > 0 ? (
              filteredStateChannels.map((ch) => (
                <WebcamCard
                  key={ch.channelId || ch.name}
                  channel={ch}
                  compact
                  onPinMiniPlayer={setMiniChannel}
                />
              ))
            ) : (
              <div className="col-span-full rounded-xl border border-border bg-background py-10 text-center text-caption text-muted-foreground">
                No active channels found for {activeState}
              </div>
            )}
          </div>
        </div>
      </div>

      {miniChannel ? (
        <div className="fixed bottom-4 left-4 z-50 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-2xl">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <ChannelAvatar channel={miniChannel} size="xs" />
              <span className="truncate font-mono text-[11px] font-medium text-foreground">
                {miniChannel.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMiniChannel(null)}
              className="font-mono text-caption text-muted-foreground hover:text-foreground"
              aria-label="Close mini-player"
            >
              ✕
            </button>
          </div>
          <div className="aspect-video bg-black">
            <iframe
              src={miniChannel.embedUrl}
              title={`Mini ${miniChannel.name}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="block size-full border-0"
            />
          </div>
        </div>
      ) : null}
    </section>
  )
}
