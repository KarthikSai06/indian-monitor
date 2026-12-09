import { useEffect, useState } from 'react'

export default function StatCard({
  label,
  value,
  suffix = '',
  prefix = '',
  icon = '',
  color = 'var(--foreground)',
}) {
  const target = parseFloat(String(value).replace(/,/g, '')) || 0
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    let start = 0
    const steps = 30
    const step = target / steps
    let count = 0
    const timer = setInterval(() => {
      count++
      start += step
      if (count >= steps) {
        setDisplay(target)
        clearInterval(timer)
      } else {
        setDisplay(start)
      }
    }, 18)
    return () => clearInterval(timer)
  }, [target])

  const formatted =
    target >= 1000
      ? Math.round(display).toLocaleString('en-IN')
      : display.toFixed(target > 0 && target < 10 ? 1 : 0)

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 text-center transition-colors hover:bg-accent/50">
      {icon ? <div className="mb-2 text-2xl">{icon}</div> : null}
      <div
        className="font-display text-2xl font-medium tracking-tight tabular-nums md:text-3xl"
        style={{ color }}
      >
        {prefix}
        {formatted}
        {suffix}
      </div>
      <div className="mt-1.5 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
        {label}
      </div>
    </div>
  )
}
