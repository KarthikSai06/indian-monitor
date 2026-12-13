import { Rivets } from '@/site/chrome'

const LAYERS = [0.5, 1, 2, 4, 8]

function EdgeBlur({ side }) {
  const angle = side === 'left' ? 270 : 90
  const slice = 100 / (LAYERS.length + 1)
  return (
    <span aria-hidden className={`band-blur pointer-events-none absolute inset-y-0 w-(--edge) ${side === 'left' ? 'left-0' : 'right-0'}`}>
      {LAYERS.map((px, i) => {
        const stops = [0, 1, 1, 0].map((alpha, j) => `rgb(0 0 0 / ${alpha}) ${(i + j) * slice}%`).join(', ')
        const mask = `linear-gradient(${angle}deg, ${stops})`
        return (
          <span
            key={px}
            className="absolute inset-0"
            style={{ maskImage: mask, WebkitMaskImage: mask, backdropFilter: `blur(${px}px)`, WebkitBackdropFilter: `blur(${px}px)` }}
          />
        )
      })}
    </span>
  )
}

export default function TickerBar({ items = [], label = 'LIVE WIRE' }) {
  if (!items.length) return null
  const titles = items.map((i) => (typeof i === 'string' ? i : i.title)).filter(Boolean)
  if (!titles.length) return null

  const half = titles.map((t, i) => (
    <span key={i} className="flex shrink-0 items-center">
      <span className="px-4">{t}</span>
      <i className="size-1 shrink-0 rounded-full bg-faint" />
    </span>
  ))

  return (
    <div className="relative border-b border-rail bg-background/80 backdrop-blur-md">
      <Rivets at={['bl', 'br']} />
      <div className="band relative flex h-9 items-center overflow-hidden text-caption text-foreground [--edge:2.5rem] sm:[--edge:4rem]">
        <span className="z-10 flex h-full shrink-0 items-center gap-2 border-r border-rail bg-background/90 px-3 font-mono text-micro font-medium text-kind-removed">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-70" />
            <span className="relative inline-flex size-2 rounded-full bg-red-500" />
          </span>
          {label}
        </span>
        <span aria-hidden className="band-window relative flex min-w-0 flex-1 overflow-hidden">
          <span className="band-track flex w-max min-w-[200%] shrink-0">
            <span className="flex flex-[1_0_auto] items-center justify-around text-muted-foreground">{half}</span>
            <span className="flex flex-[1_0_auto] items-center justify-around text-muted-foreground">{half}</span>
          </span>
        </span>
        <span className="band-still flex-1 truncate px-3 text-muted-foreground">{titles[0]}</span>
        <span className="z-10 hidden h-full shrink-0 items-center border-l border-rail bg-background px-3 font-mono text-micro text-faint sm:flex">
          {new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })} IST
        </span>
        <EdgeBlur side="left" />
        <EdgeBlur side="right" />
      </div>
    </div>
  )
}
