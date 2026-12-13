import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { LotusMedallion } from './IndianMotifs'
import { useAuth } from '../context/auth-context'
import { fetchNews } from '../lib/api'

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

function openSearchWith(query) {
  window.dispatchEvent(new CustomEvent('bm-open-search', { detail: { tab: 'search', query } }))
}

function askBharatAi(prompt) {
  window.dispatchEvent(new CustomEvent('bm-ask-ai', { detail: { prompt } }))
}

function SparklesIcon({ className = 'size-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" strokeLinejoin="round" />
      <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" strokeLinejoin="round" />
    </svg>
  )
}

function SentimentBar({ positive = 0, negative = 0, neutral = 0 }) {
  const total = Math.max(1, positive + negative + neutral)
  const pPct = Math.round((positive / total) * 100)
  const nPct = Math.round((negative / total) * 100)
  const uPct = Math.max(0, 100 - pPct - nPct)

  return (
    <div className="rounded-2xl border border-border bg-surface/85 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
          National Headline Mood
        </span>
        <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-kind-new">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            {pPct}% Positive
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span className="size-1.5 rounded-full bg-slate-400/70" />
            {uPct}% Neutral
          </span>
          <span className="inline-flex items-center gap-1.5 text-kind-removed">
            <span className="size-1.5 rounded-full bg-rose-500" />
            {nPct}% Critical
          </span>
        </div>
      </div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-stage p-0.5">
        <div className="rounded-l-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500" style={{ width: `${pPct}%` }} />
        <div className="bg-slate-400/45 transition-all duration-500" style={{ width: `${uPct}%` }} />
        <div className="rounded-r-full bg-gradient-to-r from-rose-500 to-red-500 transition-all duration-500" style={{ width: `${nPct}%` }} />
      </div>
    </div>
  )
}

function KeylessSignalPanel() {
  const { data: nationalFeed, isLoading } = useQuery({
    queryKey: ['home-national-pulse'],
    queryFn: () => fetchNews('national', 1, ''),
    staleTime: 5 * 60 * 1000,
  })

  const stats = useMemo(() => {
    const articles = nationalFeed?.articles || []
    let pos = 0
    let neg = 0
    let neu = 0
    const catMap = {}
    const highPriority = []

    for (const a of articles) {
      if (a.sentiment === 'positive') pos++
      else if (a.sentiment === 'negative') neg++
      else neu++

      const cat = a.category || 'India'
      catMap[cat] = (catMap[cat] || 0) + 1
      if ((a.importance || 3) >= 4 && highPriority.length < 3) {
        highPriority.push(a)
      }
    }

    const deskSpread = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)

    return { pos, neg, neu, deskSpread, highPriority, count: articles.length }
  }, [nationalFeed])

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-24 rounded-2xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SentimentBar positive={stats.pos} negative={stats.neg} neutral={stats.neu} />

        <div className="rounded-2xl border border-border bg-surface/85 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
              Active Focus Beats ({stats.count} dispatches)
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">Click beat to search</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {stats.deskSpread.map(([name, cnt]) => (
              <button
                key={name}
                type="button"
                onClick={() => openSearchWith(name)}
                className="press inline-flex items-center gap-1.5 rounded-full border border-border bg-background/75 px-3 py-1 text-caption font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-background"
              >
                <span>{name}</span>
                <span className="rounded-full bg-stage px-1.5 py-0.2 font-mono text-[10px] text-muted-foreground tabular-nums">
                  {cnt}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {stats.highPriority.length > 0 ? (
        <div className="rounded-2xl border border-border bg-surface/85 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
              High-Importance Watchlist
            </span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('bm-open-settings'))}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
            >
              <SparklesIcon className="size-3" />
              Add Gemini / Groq / OpenRouter key for AI Fact-Check →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {stats.highPriority.map((art) => (
              <a
                key={art.id || art.link}
                href={art.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-border bg-background/70 p-3.5 no-underline transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:bg-background"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground">
                  <span className="truncate">{art.source}</span>
                  <span className="rounded-full border border-border px-1.5 py-0.5 text-[9px] text-foreground">
                    P{art.importance || 4}
                  </span>
                </div>
                <div className="line-clamp-2 text-caption font-medium leading-snug text-foreground group-hover:underline">
                  {art.title}
                </div>
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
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
          <div key={i} className="skeleton h-12 rounded-2xl" />
        ))}
        <p className="text-center font-mono text-caption text-muted-foreground">
          Loading VIP insights…
        </p>
      </div>
    )
  }

  if (error || insights.length === 0) {
    return <KeylessSignalPanel />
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
              className={`press rounded-full border px-3.5 py-1.5 text-caption font-medium transition-colors ${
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
        <div className="rounded-2xl border border-border bg-surface/85 p-5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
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
              {active.hashtags.slice(0, 5).map((tag, i) => {
                const normalized = tag.replace(/^#/, '')
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => openSearchWith(normalized)}
                    className="press rounded-full border border-border bg-background/70 px-2.5 py-0.5 font-mono text-micro text-foreground transition-colors hover:border-foreground/40"
                  >
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </button>
                )
              })}
            </div>
          ) : null}

          {active.keyThemes?.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {active.keyThemes.slice(0, 4).map((theme, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => openSearchWith(theme)}
                  className="press rounded-md border border-border bg-background/70 px-2 py-0.5 font-mono text-micro text-muted-foreground transition-colors hover:text-foreground"
                >
                  {theme}
                </button>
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

  const { data, isLoading, isError } = useQuery({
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
      if (!res.ok) throw new Error('Failed to load AI dashboard')
      return res.json()
    },
    staleTime: 30 * 60 * 1000,
    retry: 0,
  })

  if (!hasKey || isError) {
    return <KeylessSignalPanel />
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-12 rounded-2xl" />
        ))}
        <p className="text-center font-mono text-caption text-muted-foreground">
          Synthesizing trends, sentiment &amp; fact-checks…
        </p>
      </div>
    )
  }

  const insights = data?.insights
  const hashtags = data?.hashtags || []
  const trending = insights?.trending || []
  const sentiment = insights?.sentiment
  const factCheck = insights?.factCheck || []
  const predicted = insights?.predicted || []

  if (!insights) {
    return <KeylessSignalPanel />
  }

  return (
    <div className="flex flex-col gap-4">
      {sentiment ? (
        <SentimentBar
          positive={sentiment.positive || 0}
          negative={sentiment.negative || 0}
          neutral={sentiment.neutral || 0}
        />
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {trending.length > 0 ? (
          <div className="rounded-2xl border border-border bg-surface/85 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div className="mb-3 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
              Trending Narratives
            </div>
            <div className="flex flex-col gap-2">
              {trending.slice(0, 5).map((topic, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/70 px-3 py-2 transition-colors hover:border-border-strong"
                >
                  <button
                    type="button"
                    onClick={() => openSearchWith(topic)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left hover:underline"
                  >
                    <span className="min-w-6 font-mono text-caption text-muted-foreground tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate text-body-sm font-medium text-foreground">{topic}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => askBharatAi(`Explain this trending India news topic concisely: "${topic}"`)}
                    className="press shrink-0 rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-muted-foreground hover:text-foreground"
                  >
                    Explain
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {factCheck.length > 0 || predicted.length > 0 ? (
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface/85 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            {factCheck.length > 0 ? (
              <div>
                <div className="mb-2.5 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  Claim Watch &amp; Fact Check
                </div>
                <div className="flex flex-col gap-2">
                  {factCheck.slice(0, 3).map((fc, i) => {
                    const verdict = String(fc.verdict || 'mixed').toLowerCase()
                    const vVariant = verdict === 'true' ? 'new' : verdict === 'false' ? 'removed' : 'improved'
                    return (
                      <div
                        key={i}
                        className="flex items-start justify-between gap-2.5 rounded-xl border border-border bg-background/70 px-3 py-2.5"
                      >
                        <span className="text-caption leading-snug text-foreground">{fc.claim}</span>
                        <Badge variant={vVariant} size="sm" className="shrink-0 uppercase">
                          {verdict}
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : null}

            {predicted.length > 0 ? (
              <div>
                <div className="mb-2 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  What To Watch Next
                </div>
                <ul className="space-y-1.5 rounded-xl border border-border bg-background/70 p-3 text-caption text-muted-foreground">
                  {predicted.slice(0, 3).map((p, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-foreground">→</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {hashtags.length > 0 ? (
        <div className="rounded-2xl border border-border bg-surface/85 p-4 backdrop-blur-xl">
          <div className="mb-2 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
            Active Tags
          </div>
          <div className="flex flex-wrap gap-1.5">
            {hashtags.slice(0, 10).map((tag, i) => {
              const normalized = tag.replace(/^#/, '')
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => openSearchWith(normalized)}
                  className="press rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-micro text-foreground transition-colors hover:border-foreground/40"
                >
                  {tag.startsWith('#') ? tag : `#${tag}`}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default function AiInsightsSection() {
  const { user } = useAuth()
  const isVip = user?.tier === 'vip'
  const hasKey = !!(localStorage.getItem('ai_key') || localStorage.getItem('gemini_key'))

  return (
    <section className="py-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="bm-eyebrow mb-1 flex items-center gap-2">
            <LotusMedallion className="size-3.5 text-foreground/75" />
            <span>Intelligence &amp; Sentiment · संकलन</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-[clamp(1.375rem,1.1rem+0.9vw,1.75rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
              Editorial Signal Overview
            </h2>
            <Badge variant={isVip || hasKey ? 'new' : 'outline'} size="sm">
              {isVip ? 'VIP · Ollama' : hasKey ? 'AI Synthesis Active' : 'Live NLP Signal'}
            </Badge>
          </div>
        </div>

        {!isVip && !hasKey ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.dispatchEvent(new CustomEvent('bm-open-settings'))}
          >
            <SparklesIcon className="mr-1.5 size-3.5" />
            Connect AI Key
          </Button>
        ) : null}
      </div>

      <div className="rounded-[28px] bg-stage p-3 sm:p-4">
        {isVip ? <VipInsightsPanel /> : <NormalInsightsPanel />}
      </div>
    </section>
  )
}
