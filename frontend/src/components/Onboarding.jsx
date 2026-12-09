import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox } from './liquid-glass/controls/Checkbox'
import { GlassButton } from './liquid-glass/glass-button'
import { Button } from './ui/button'
import { column } from '../site/frame-tokens'
import useStore from '../store/useStore'

const FEATURES = [
  { id: 'map', label: 'Incident Map' },
  { id: 'liveNews', label: 'Live News' },
  { id: 'ai', label: 'AI Briefings' },
  { id: 'weather', label: 'Weather' },
  { id: 'webcams', label: 'Live Channels' },
  { id: 'news', label: 'State Feeds' },
  { id: 'economy', label: 'Economy' },
  { id: 'currentAffairs', label: 'Current Affairs' },
  { id: 'entertainment', label: 'Culture & Festivals' },
  { id: 'markets', label: 'Markets' },
]

export default function Onboarding({ onDone }) {
  const { t } = useTranslation()
  const { setOnboardingDone, setSelectedFeatures, theme } = useStore()
  const [selected, setSelected] = useState([])
  const toggle = (id) =>
    setSelected((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id],
    )
  const enter = () => {
    setSelectedFeatures(selected.length ? selected : FEATURES.map((feature) => feature.id))
    setOnboardingDone(true)
    onDone()
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-12 text-foreground">
      <div className={`${column} w-full max-w-2xl`}>
        <section className="rounded-[28px] border border-border bg-surface p-6 sm:p-10">
          <div className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
            Welcome to Bharat Monitor
          </div>
          <h1 className="mt-2 font-display text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-[1.08] tracking-[-0.03em] text-foreground">
            {t('onboarding.title', 'Customize your intelligence feed.')}
          </h1>
          <p className="mt-2.5 max-w-[50ch] text-body text-muted-foreground">
            {t(
              'onboarding.subtitle',
              'Choose the desks and regional signals you want highlighted across your workspace.',
            )}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <div
                key={feature.id}
                className="flex items-center rounded-xl border border-border bg-background/60 px-3.5 py-2.5"
              >
                <Checkbox
                  theme={theme}
                  checked={selected.includes(feature.id)}
                  onChange={() => toggle(feature.id)}
                  label={feature.label}
                />
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <GlassButton size="lg" material="tinted" onClick={enter}>
              {t('onboarding.cta', 'Enter Bharat Monitor')}
            </GlassButton>
            <Button variant="ghost" size="lg" onClick={enter}>
              {t('onboarding.skip', 'Skip for now')}
            </Button>
          </div>
        </section>
      </div>
    </main>
  )
}
