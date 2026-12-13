import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox } from './liquid-glass/controls/Checkbox'
import { GlassButton } from './liquid-glass/glass-button'
import { Button } from './ui/button'
import { Wordmark } from '../site/chrome'
import EditionLandscape from './EditionLandscape'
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

export default function Onboarding() {
  const { t } = useTranslation()
  const { setOnboardingDone, setSelectedFeatures, theme } = useStore()
  const [selected, setSelected] = useState([])
  const toggle = (id) =>
    setSelected((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id],
    )
  const enter = (all = false) => {
    setSelectedFeatures(!all && selected.length ? selected : FEATURES.map((feature) => feature.id))
    setOnboardingDone(true)
  }

  return (
    <main className="edition-start">
      <div className="edition-cover">
        <EditionLandscape format="portrait" />
        <div className="edition-inscription">
          <span>भारत मॉनिटर</span>
          <p>India, in perspective.</p>
        </div>
      </div>
      <section className="edition-choices">
        <Wordmark />
        <h1 className="edition-title">{t('onboarding.title')}</h1>
        <p className="text-muted-foreground">{t('onboarding.subtitle')}</p>
        <div className="edition-options">
          {FEATURES.map((feature) => (
            <div key={feature.id} className="edition-option">
              <Checkbox
                theme={theme}
                color="#137468"
                checked={selected.includes(feature.id)}
                onChange={() => toggle(feature.id)}
                label={feature.label}
              />
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <GlassButton size="lg" material="tinted" className="edition-primary" onClick={() => enter()}>
            {t('onboarding.cta', 'Enter Bharat Monitor')}
          </GlassButton>
          <Button variant="ghost" size="lg" onClick={() => enter(true)}>
            {t('onboarding.skip', 'Skip for now')}
          </Button>
        </div>
      </section>
    </main>
  )
}
