import { Link } from 'react-router-dom'
import { Rivets } from './chrome'
import { column } from './frame-tokens'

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

export function TickerBand({ items = [], to = '/news' }) {
  const fallback = [
    'LIVE · Real-time dispatches across 36 Indian states & UTs',
    'MARKETS · Sensex, Nifty 50 & global indices tracked live',
    'WEATHER · Regional conditions, rainfall & wind alerts in IST',
    'TRANSLATION · Switch instantaneously across 16 Indian languages',
  ]
  const titles = items.length ? items.map((i) => (typeof i === 'string' ? i : i.title)).filter(Boolean) : fallback
  const half = titles.map((t, i) => (
    <span key={i} className="flex shrink-0 items-center">
      <span className="px-5">{t}</span>
      <i className="size-1 shrink-0 rounded-full bg-faint" />
    </span>
  ))

  const Inner = (
    <>
      <span className="sr-only">Live wire dispatches</span>
      <span aria-hidden className="band-window flex w-full overflow-hidden">
        <span className="band-track flex w-max min-w-[200%] shrink-0">
          <span className="flex flex-[1_0_auto] items-center justify-around">{half}</span>
          <span className="flex flex-[1_0_auto] items-center justify-around">{half}</span>
        </span>
      </span>
      <span aria-hidden className="band-still w-full items-center justify-center truncate px-4">
        {titles[0]}
      </span>
      <EdgeBlur side="left" />
      <EdgeBlur side="right" />
    </>
  )

  return (
    <div className="relative z-[41] border-b border-rail">
      <div className={column}>
        <Rivets at={['bl', 'br']} />
        {to.startsWith('#') ? (
          <a
            href={to}
            data-sweep-above=""
            className="band relative flex h-(--band) items-center overflow-hidden text-caption font-medium whitespace-nowrap text-foreground -outline-offset-2 [--edge:3rem] sm:[--edge:5rem]"
          >
            {Inner}
          </a>
        ) : (
          <Link
            to={to}
            data-sweep-above=""
            className="band relative flex h-(--band) items-center overflow-hidden text-caption font-medium whitespace-nowrap text-foreground -outline-offset-2 [--edge:3rem] sm:[--edge:5rem]"
          >
            {Inner}
          </Link>
        )}
      </div>
    </div>
  )
}
