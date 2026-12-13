import { useEffect, useRef, useState } from 'react'
import useStore from '../store/useStore'

function MiniChannelAvatar({ channel }) {
  const [failed, setFailed] = useState(false)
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
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="size-4 shrink-0 rounded-full border border-border/80 object-cover"
      />
    )
  }
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-border bg-stage font-mono text-[8px] font-semibold text-foreground">
      {code}
    </span>
  )
}

export default function GlobalMiniPlayer() {
  const { pinnedChannel, setPinnedChannel } = useStore()
  const [expanded, setExpanded] = useState(false)
  const [dragging, setDragging] = useState(false)
  const width = expanded ? 420 : 320
  const estHeight = Math.round((width * 9) / 16) + 42

  const [pos, setPos] = useState(() => {
    if (typeof window === 'undefined') return { x: 24, y: 120 }
    return {
      x: Math.max(16, window.innerWidth - 344),
      y: Math.max(76, window.innerHeight - 290),
    }
  })

  const dragRef = useRef(null)

  const clampPos = (x, y, w, h) => {
    if (typeof window === 'undefined') return { x, y }
    const maxX = Math.max(12, window.innerWidth - w - 12)
    const maxY = Math.max(72, window.innerHeight - h - 12)
    return {
      x: Math.min(Math.max(12, x), maxX),
      y: Math.min(Math.max(72, y), maxY),
    }
  }

  useEffect(() => {
    if (!pinnedChannel) return
    const onResize = () => {
      setPos((prev) => clampPos(prev.x, prev.y, width, estHeight))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [pinnedChannel, width, estHeight])

  useEffect(() => {
    if (!dragging) return
    const onPointerMove = (e) => {
      const start = dragRef.current
      if (!start) return
      const next = clampPos(start.origX + (e.clientX - start.startX), start.origY + (e.clientY - start.startY), width, estHeight)
      setPos(next)
    }
    const onPointerUp = () => {
      setDragging(false)
      dragRef.current = null
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [dragging, width, estHeight])

  if (!pinnedChannel) return null

  const startDrag = (e) => {
    if (e.target.closest('button, a')) return
    e.preventDefault()
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    }
    setDragging(true)
  }

  const embedSrc = pinnedChannel.embedUrl || ''
  const ytLink = pinnedChannel.ytLink || `https://www.youtube.com/@${pinnedChannel.handle}/live`

  return (
    <aside
      aria-label={`Floating live player: ${pinnedChannel.name}`}
      className="fixed top-0 left-0 z-[1150] overflow-hidden rounded-2xl border border-border-strong bg-surface/95 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.45)] backdrop-blur-xl select-none"
      style={{
        width: `min(${width}px, calc(100vw - 24px))`,
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        transition: dragging ? 'none' : 'width 180ms cubic-bezier(0.23,1,0.32,1)',
      }}
    >
      <div
        onPointerDown={startDrag}
        title="Drag anywhere across screen"
        className={`flex items-center justify-between gap-2 border-b border-border bg-stage/75 px-3 py-2 ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className="font-mono text-xs leading-none tracking-tighter text-muted-foreground">
            ⋮⋮
          </span>
          <MiniChannelAvatar channel={pinnedChannel} />
          <span className="truncate font-mono text-[11px] font-medium text-foreground">
            {pinnedChannel.name}
          </span>
          {pinnedChannel.isLive ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              LIVE
            </span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <a
            href={ytLink}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground hover:bg-muted hover:text-foreground"
            title="Open stream on YouTube"
          >
            ↗
          </a>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="rounded-md px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={expanded ? 'Shrink player' : 'Expand player'}
            title={expanded ? 'Shrink mini-player' : 'Expand mini-player'}
          >
            {expanded ? '⤡' : '⤢'}
          </button>
          <button
            type="button"
            onClick={() => setPinnedChannel(null)}
            className="rounded-md px-1.5 py-0.5 font-mono text-caption text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close mini-player"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="relative aspect-video bg-black">
        {embedSrc ? (
          <iframe
            key={embedSrc}
            src={embedSrc}
            title={`PiP ${pinnedChannel.name}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className={`block size-full border-0 ${dragging ? 'pointer-events-none' : ''}`}
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center p-4 text-center text-white">
            <p className="text-caption font-medium">{pinnedChannel.name}</p>
            <p className="mt-1 text-[11px] text-white/70">Embed unavailable for this broadcast.</p>
            <a
              href={ytLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 rounded-full bg-red-600 px-3 py-1 font-mono text-[10px] font-medium text-white"
            >
              Watch on YouTube ↗
            </a>
          </div>
        )}
      </div>
    </aside>
  )
}
