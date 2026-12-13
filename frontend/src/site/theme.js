import useStore from '../store/useStore'

const BAR = { light: '#f8f7f3', dark: '#07080d' }

const TURN = {
  look: 'band',
  gather: 620,
  hold: 1,
  strike: 1,
  snap: 440,
  release: 220,
  run: 2700,
  tight: 28,
  curve: 0.12,
  alpha: 1.1,
  brightness: 1.15,
  dim: 1.15,
  swell: 0.15,
  tones: 0,
  soft: 1.2,
  dusk: 0.09,
}

const PALETTE = {
  dark: { a: [0.6845, 0.4668, 0.5485], b: [0.3523, 0.3275, 0.4449], c: [0.5, 0.5, 0.5], d: [0.8777, 0.2144, 0.525] },
  light: { a: [0.2145, 0.5587, 0.8347], b: [0.258, 0.2285, 0.173], c: [0.5, 0.5, 0.5], d: [0.3511, 0.9302, 0.6401] },
}

const sweep = () => import('../components/liquid-glass/glass-sweep')
export const warmTheme = () => void sweep().catch(() => {})

export function applyTheme(next) {
  document.documentElement.setAttribute('data-theme', next)
  document.documentElement.style.colorScheme = next
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) {
    m.setAttribute('content', BAR[next] || BAR.dark)
  }
  useStore.getState().setTheme(next)

  const swap = new ResizeObserver(() => {
    swap.disconnect()
    for (const a of document.getAnimations()) {
      if (a instanceof CSSTransition) a.finish()
    }
  })
  swap.observe(document.documentElement)
}

export function turnTheme(next, control) {
  if (useStore.getState().reducedMotion === 'reduce') {
    applyTheme(next)
    return
  }
  sweep().then(
    ({ sweepFrom, sweepPage }) => {
      const { at, keep, above } = sweepFrom(control, 'center')
      const played = sweepPage({
        at,
        keep,
        above,
        from: 'top',
        colors: null,
        tune: { ...TURN, palette: PALETTE[next] },
        work: Promise.resolve(),
        change: () => applyTheme(next),
      })
      if (!played) applyTheme(next)
    },
    () => applyTheme(next),
  )
}
