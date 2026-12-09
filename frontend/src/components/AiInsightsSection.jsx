import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Badge } from './ui/badge'
import { GlassButton } from './liquid-glass/glass-button'
import { useAuth } from '../context/auth-context'

const CATEGORY_META = {
  national: { label: 'National', tone: '#FF6B1A' },
  politics: { label: 'Politics', tone: '#a855f7' },
  economy: { label: 'Economy', tone: '#16a34a' },
  sports: { label: 'Sports', tone: '#d97706' },
  technology: { label: 'Technology', tone: '#0284c7' },
  entertainment: { label: 'Entertainment', tone: '#db2777' },
  defence: { label: 'Defence', tone: '#dc2626' },
  crime: { label: 'Crime', tone: '#ea580c' },
}

const SENTIMENT_VARIANT = {
  positive: 'new',
  bullish: 'new',
  negative: 'removed',
  bearish: 'removed',
  trending: 'improved',
  mixed: 'improved',
  neutral: 'outline',
}

function VipInsightsPanel() {
  const [activeCategory, setActiveCategory] = useState(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['vip-insights'],
    queryFn: () => fetch('/api/vip/insights', { credentials: 'include' }).then((r) => r.json()),
    staleTime: 15 * 60 * 1000,
    retry: 1,
  })

  const insights = data?.insights || []
  const active = activeCategory
    ? insights.find((i) => i.category === activeCategory)
    : insights[0]

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-12 rounded-xl" />
        ))}
        <p className="text-center font-mono text-caption text-muted-foreground">
          Loading VIP insights…
        </p>
      </div>
    )
  }

  if (error || insights.length === 0) {
    return (
      <div className="py-6 text-center">
        <p className="font-mono text-caption uppercase tracking-[0.06em] text-muted-foreground">
          Ollama standby
        </p>
        <p className="mt-2 text-body-sm text-muted-foreground">
          Local AI is generating fresh insights. Check back in a few minutes.
        </p>
      </div>
    )
  }

  const cat = CATEGORY_META[active?.category] || {
    label: active?.category || 'General',
    tone: 'var(--foreground)',
  }
  const sentimentKey = active?.sentiment?.toLowerCase()
  const sentimentVariant = SENTIMENT_VARIANT[sentimentKey] || 'outline'
  const lastUpdate = active?.generatedAt
    ? new Date(active.generatedAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {insights.map((ins) => {
          const meta = CATEGORY_META[ins.category] || { label: ins.category }
          const isActive = (activeCategory || insights[0]?.category) === ins.category
          return (
            <button
              key={ins.category}
              type="button"
              onClick={() => setActiveCategory(ins.category)}
              className={`rounded-full border px-3 py-1.5 text-caption font-medium transition-colors ${
                isActive
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-surface text-muted-foreground hover:border-foreground/30 hover:text-foreground'
              }`}
            >
              {meta.label}
            </button>
          )
        })}
      </div>

      {active ? (
        <div className="rounded-xl border border-border bg-background/60 p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: cat.tone }}
                aria-hidden="true"
              />
              <span className="text-body-sm font-medium text-foreground">{cat.label}</span>
            </div>
            {active.sentiment ? (
              <Badge variant={sentimentVariant} size="sm">
                {active.sentiment}
              </Badge>
            ) : null}
          </div>

          <p className="text-body-sm leading-relaxed text-muted-foreground">{active.summary}</p>

          {active.hashtags?.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {active.hashtags.slice(0, 5).map((tag, i) => (
                <Badge key={i} variant="outline" size="sm">
                  {tag.startsWith('#') ? tag : `#${tag}`}
                </Badge>
              ))}
            </div>
          ) : null}

          {active.keyThemes?.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {active.keyThemes.slice(0, 4).map((theme, i) => (
                <span
                  key={i}
                  className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-micro text-muted-foreground"
                >
                  {theme}
                </span>
              ))}
            </div>
          ) : null}

          {lastUpdate ? (
            <div className="mt-3 font-mono text-micro text-muted-foreground">
              Generated by Ollama · Updated {lastUpdate}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function NormalInsightsPanel() {
  const hasKey = !!(localStorage.getItem('ai_key') || localStorage.getItem('gemini_key'))
  const provider = localStorage.getItem('ai_provider') || 'gemini'
  const model = localStorage.getItem('ai_model') || ''

  const { data, isLoading } = useQuery({
    queryKey: ['ai-dashboard-insights'],
    enabled: hasKey,
    queryFn: async () => {
      const key = localStorage.getItem('ai_key') || localStorage.getItem('gemini_key') || ''
      const res = await fetch('/api/ai/dashboard', {
        headers: {
          'X-Gemini-Key': key,
          'X-AI-Key': key,
          'X-AI-Provider': provider,
          'X-AI-Model': model,
        },
      })
      if (!res.ok) return null
      return res.json()
    },
    staleTime: 30 * 60 * 1000,
    retry: 1,
  })

  if (!hasKey) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-background/50 p-6 text-center">
        <p className="text-body font-medium text-foreground">API Key Required</p>
        <p className="mx-auto mt-1.5 max-w-[44ch] text-body-sm text-muted-foreground">
          Add your Gemini, Groq, or OpenRouter key to enable AI-powered insights and trending topic
          digests.
        </p>
        <div className="mt-4 flex justify-center">
          <GlassButton
            material="tinted"
            size="sm"
            onClick={() => window.dispatchEvent(new CustomEvent('bm-open-settings'))}
          >
            Open API Settings
          </GlassButton>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-12 rounded-xl" />
        ))}
        <p className="text-center font-mono text-caption text-muted-foreground">
          Generating with your API key…
        </p>
      </div>
    )
  }

  const insights = data?.insights
  const hashtags = data?.hashtags || []
  const trending = insights?.trending || []

  if (!insights && !isLoading) {
    return (
      <div className="py-4 text-center">
        <p className="font-mono text-caption text-muted-foreground">
          Could not load insights. Verify your API key in Settings.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {trending.length > 0 ? (
        <div>
          <div className="mb-2.5 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
            Trending topics
          </div>
          <div className="flex flex-col gap-2">
            {trending.slice(0, 5).map((topic, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg border border-border bg-background/60 px-3 py-2"
              >
                <span className="min-w-6 font-mono text-caption text-muted-foreground tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-body-sm font-medium text-foreground">{topic}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {hashtags.length > 0 ? (
        <div>
          <div className="mb-2.5 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
            Active tags
          </div>
          <div className="flex flex-wrap gap-1.5">
            {hashtags.slice(0, 10).map((tag, i) => (
              <Badge key={i} variant="outline" size="sm">
                {tag.startsWith('#') ? tag : `#${tag}`}
              </Badge>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default function AiInsightsSection() {
  const { user } = useAuth()
  const isVip = user?.tier === 'vip'

  return (
    <section className="mb-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="font-display text-[clamp(1.25rem,1.05rem+0.9vw,1.625rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
          AI Briefings
        </h2>
        <Badge variant={isVip ? 'new' : 'outline'} size="sm">
          {isVip ? 'VIP · Ollama' : 'API key required'}
        </Badge>
        <span className="font-mono text-caption text-muted-foreground">
          {isVip
            ? 'Refreshed every 30 min via local Ollama'
            : 'Provide your own AI provider key'}
        </span>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        {isVip ? <VipInsightsPanel /> : <NormalInsightsPanel />}
      </div>
    </section>
  )
}
