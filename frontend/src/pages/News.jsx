import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { GlassButton } from '../components/liquid-glass/glass-button'
import { GlassTabs } from '../components/liquid-glass/glass-tabs'
import { KhadiTricolorBar, LotusMedallion, TricolorTriad } from '../components/IndianMotifs'
import LiveChannelsGrid from '../components/ui/LiveChannelsGrid'
import NewsCard from '../components/ui/NewsCard'
import TickerBar from '../components/ui/TickerBar'
import { fetchLiveStreams, fetchNews, fetchTelemetry } from '../lib/api'

const ALL_STATES = [
  { key: 'andaman', label: 'Andaman and Nicobar' },
  { key: 'andhra', label: 'Andhra Pradesh' },
  { key: 'arunachal', label: 'Arunachal Pradesh' },
  { key: 'assam', label: 'Assam' },
  { key: 'bihar', label: 'Bihar' },
  { key: 'chandigarh', label: 'Chandigarh' },
  { key: 'chhattisgarh', label: 'Chhattisgarh' },
  { key: 'dadra', label: 'Dadra & Nagar Haveli' },
  { key: 'delhi', label: 'Delhi' },
  { key: 'goa', label: 'Goa' },
  { key: 'gujarat', label: 'Gujarat' },
  { key: 'haryana', label: 'Haryana' },
  { key: 'himachal', label: 'Himachal Pradesh' },
  { key: 'jammu', label: 'Jammu and Kashmir' },
  { key: 'jharkhand', label: 'Jharkhand' },
  { key: 'karnataka', label: 'Karnataka' },
  { key: 'kerala', label: 'Kerala' },
  { key: 'ladakh', label: 'Ladakh' },
  { key: 'lakshadweep', label: 'Lakshadweep' },
  { key: 'madhya-pradesh', label: 'Madhya Pradesh' },
  { key: 'maharashtra', label: 'Maharashtra' },
  { key: 'manipur', label: 'Manipur' },
  { key: 'meghalaya', label: 'Meghalaya' },
  { key: 'mizoram', label: 'Mizoram' },
  { key: 'nagaland', label: 'Nagaland' },
  { key: 'odisha', label: 'Odisha' },
  { key: 'puducherry', label: 'Puducherry' },
  { key: 'punjab', label: 'Punjab' },
  { key: 'rajasthan', label: 'Rajasthan' },
  { key: 'sikkim', label: 'Sikkim' },
  { key: 'tamilnadu', label: 'Tamil Nadu' },
  { key: 'telangana', label: 'Telangana' },
  { key: 'tripura', label: 'Tripura' },
  { key: 'uttar-pradesh', label: 'Uttar Pradesh' },
  { key: 'uttarakhand', label: 'Uttarakhand' },
  { key: 'west-bengal', label: 'West Bengal' },
]

function useDebounce(val, ms) {
  const [debounced, setDebounced] = useState(val)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(val), ms)
    return () => clearTimeout(t)
  }, [val, ms])
  return debounced
}

function NewsListContainer({ articles, isLoading, isFetching, onLoadMore, hasMore }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface">
      {isLoading ? (
        <div className="flex flex-col gap-3 p-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="px-4 py-12 text-center font-mono text-caption text-muted-foreground">
          No articles found
        </div>
      ) : (
        <>
          {articles.map((a, i) => (
            <NewsCard key={`${a.id || a.link || 'art'}-${i}`} article={a} />
          ))}
          {hasMore ? (
            <div className="flex justify-center border-t border-border p-4">
              <GlassButton material="tinted" size="sm" onClick={onLoadMore} disabled={isFetching}>
                {isFetching ? 'Loading…' : 'Load more →'}
              </GlassButton>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}

function StateSelector({ activeState, setActiveState }) {
  const [stateSearch, setStateSearch] = useState('')

  const filtered = stateSearch.trim()
    ? ALL_STATES.filter((s) => s.label.toLowerCase().includes(stateSearch.toLowerCase()))
    : ALL_STATES

  return (
    <div className="flex min-w-0 flex-col gap-2.5 border-t border-border pt-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <input
          value={stateSearch}
          onChange={(e) => setStateSearch(e.target.value)}
          placeholder="Filter state or UT…"
          className="h-9 w-full rounded-full border border-border bg-surface px-3.5 text-caption text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:w-52"
        />
        <span className="font-mono text-micro text-muted-foreground tabular-nums">
          {filtered.length} of {ALL_STATES.length} regions
        </span>
        {stateSearch ? (
          <button
            type="button"
            onClick={() => setStateSearch('')}
            className="font-mono text-micro text-foreground underline underline-offset-4"
          >
            Clear
          </button>
        ) : null}
      </div>

      <div className="flex min-w-0 gap-1.5 overflow-x-auto pb-1">
        {filtered.length === 0 ? (
          <span className="py-1 font-mono text-caption text-muted-foreground">
            No states match &ldquo;{stateSearch}&rdquo;
          </span>
        ) : (
          filtered.map((s) => {
            const active = activeState === s.key
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => {
                  setActiveState(s.key)
                  setStateSearch('')
                }}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-caption font-medium transition-colors ${
                  active
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-surface text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                }`}
              >
                {s.label}
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

const VALID_DESKS = new Set([
  'national',
  'state',
  'sports',
  'cinema',
  'technology',
  'defence',
  'crime',
  'currentAffairs',
])

export default function News() {
  const [searchParams, setSearchParams] = useSearchParams()
  const deskParam = searchParams.get('desk')
  const stateParam = searchParams.get('state')
  const qParam = searchParams.get('q')

  const subTab = VALID_DESKS.has(deskParam) ? deskParam : 'national'
  const activeState = ALL_STATES.some((s) => s.key === stateParam) ? stateParam : 'andhra'

  const setSubTab = (nextDesk) => {
    const next = new URLSearchParams(searchParams)
    next.set('desk', nextDesk)
    if (nextDesk !== 'state') next.delete('state')
    setSearchParams(next, { replace: true })
  }

  const setActiveState = (nextState) => {
    const next = new URLSearchParams(searchParams)
    next.set('desk', 'state')
    next.set('state', nextState)
    setSearchParams(next, { replace: true })
  }

  const [search, setSearch] = useState(qParam || '')
  const [moodFilter, setMoodFilter] = useState('all')
  const [page, setPage] = useState(1)
  const q = useDebounce(search, 350)
  const { t } = useTranslation()

  const { data: telemetryStats } = useQuery({
    queryKey: ['news-telemetry-counts'],
    queryFn: fetchTelemetry,
    staleTime: 5 * 60 * 1000,
  })
  const counts = telemetryStats?.stats?.categoryCounts || {}

  const SUB_NAVS = [
    { id: 'national', label: counts.national ? `National (${counts.national})` : 'National' },
    { id: 'state', label: 'States' },
    { id: 'sports', label: counts.sports ? `Sports (${counts.sports})` : 'Sports' },
    { id: 'cinema', label: counts.entertainment ? `Cinema (${counts.entertainment})` : 'Cinema' },
    { id: 'technology', label: counts.technology ? `Technology (${counts.technology})` : 'Technology' },
    { id: 'defence', label: counts.defence ? `Defence (${counts.defence})` : 'Defence' },
    { id: 'crime', label: counts.crime ? `Crime (${counts.crime})` : 'Crime' },
    { id: 'currentAffairs', label: counts.currentaffairs ? `Current Affairs (${counts.currentaffairs})` : 'Current Affairs' },
  ]

  const cat =
    subTab === 'state'
      ? activeState
      : subTab === 'currentAffairs'
        ? 'currentaffairs'
        : subTab === 'cinema'
          ? 'entertainment'
          : subTab

  const { data, isLoading, isFetching, dataUpdatedAt } = useQuery({
    queryKey: ['news', cat, page, q],
    queryFn: () => fetchNews(cat, page, q),
    placeholderData: (prev) => prev,
    refetchInterval: 5 * 60 * 1000,
  })

  const { data: liveData } = useQuery({
    queryKey: ['live-streams'],
    queryFn: fetchLiveStreams,
    staleTime: 10 * 60 * 1000,
    refetchInterval: 10 * 60 * 1000,
  })
  const liveChannels = liveData?.channels || []

  const rawArticles = data?.articles || []
  const articles = rawArticles.filter((a) => {
    if (moodFilter === 'priority') return (a.importance || 3) >= 4
    if (moodFilter === 'positive') return a.sentiment === 'positive'
    if (moodFilter === 'negative') return a.sentiment === 'negative'
    if (moodFilter === '6h') {
      const ts = new Date(a.pubDate || a.publishedAt || 0).getTime()
      const refNow = dataUpdatedAt || ts
      return ts > 0 && refNow - ts <= 6 * 3600 * 1000
    }
    return true
  })
  const splitIndex = Math.ceil((articles.length - 1) / 2) + 1
  const colOneArticles = articles.slice(1, splitIndex)
  const colTwoArticles = articles.slice(splitIndex)

  return (
    <div className="min-w-0">
      <TickerBar items={articles.slice(0, 10)} />

      {liveChannels.length > 0 ? (
        <div className="page pb-4 pt-6">
          <LiveChannelsGrid channels={liveChannels} />
        </div>
      ) : null}

      <div className="sticky top-16 z-20 border-y border-rail bg-background/85 backdrop-blur-md">
        <KhadiTricolorBar className="opacity-70" />
        <div className="flex min-w-0 flex-col gap-3 px-4 py-3 sm:px-8">
          <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 max-w-full overflow-x-auto pb-1 md:pb-0">
              <GlassTabs
                size="sm"
                aria-label="News desk"
                value={subTab}
                onValueChange={(value) => {
                  setSubTab(value)
                  setPage(1)
                }}
                options={SUB_NAVS.map((tab) => ({ value: tab.id, label: tab.label }))}
              />
            </div>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('common.search', 'Search stories…')}
              className="h-10 w-full shrink-0 rounded-full border border-border bg-surface px-4 text-body-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none md:w-60"
            />
          </div>

          {subTab === 'state' ? (
            <StateSelector activeState={activeState} setActiveState={setActiveState} />
          ) : null}

          <div className="flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-2.5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
              Filter:
            </span>
            {[
              ['all', 'All Stories'],
              ['priority', 'High Priority'],
              ['6h', 'Last 6h'],
              ['positive', 'Positive'],
              ['negative', 'Critical'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMoodFilter(id)}
                className={`press rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition-colors ${
                  moodFilter === id
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-surface text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="page pt-6">
        {!isLoading && articles[0] ? (
          <div className="edition-lead mb-6">
            <div className="mb-2.5 flex items-center gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              <TricolorTriad />
              <LotusMedallion className="size-3.5 text-foreground/80" />
              <span>Lead Story · प्रमुख समाचार</span>
            </div>
            <NewsCard article={articles[0]} featured />
          </div>
        ) : null}

        <div className="bm-defer-band grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
          <NewsListContainer
            articles={isLoading ? [] : colOneArticles}
            isLoading={isLoading}
            isFetching={isFetching}
            onLoadMore={() => setPage((p) => p + 1)}
            hasMore={false}
          />
          {!isLoading && colTwoArticles.length > 0 ? (
            <NewsListContainer
              articles={colTwoArticles}
              isLoading={false}
              isFetching={false}
              onLoadMore={() => {}}
              hasMore={false}
            />
          ) : null}
        </div>

        {data?.hasMore && !isLoading ? (
          <div className="mt-6 flex justify-center">
            <GlassButton
              material="tinted"
              size="md"
              onClick={() => setPage((p) => p + 1)}
              disabled={isFetching}
            >
              {isFetching ? 'Loading…' : 'Load more stories →'}
            </GlassButton>
          </div>
        ) : null}
      </div>
    </div>
  )
}
