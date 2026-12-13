import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
} from './liquid-glass/glass-dialog'
import { GlassInput } from './liquid-glass/glass-input'
import { GlassTabs } from './liquid-glass/glass-tabs'
import { Badge } from './ui/badge'
import { fetchHolidays, fetchLiveStreams, fetchNews } from '../lib/api'
import useStore from '../store/useStore'

const EXAMS_QUICK = [
  { label: 'UPSC Civil Services (CSE)', to: '/education', tag: 'UPSC' },
  { label: 'JEE Main & Advanced', to: '/education', tag: 'Engineering' },
  { label: 'NEET UG Medical Entrance', to: '/education', tag: 'Medical' },
  { label: 'GATE Postgraduate & PSU', to: '/education', tag: 'Engineering' },
  { label: 'CAT IIM Management', to: '/education', tag: 'MBA' },
  { label: 'SSC CGL & Govt Jobs', to: '/education', tag: 'Govt' },
]

const DESKS = [
  { label: 'India Telemetry Map', to: '/', desc: '36-state map, USGS earthquakes, NASA events & Pulse' },
  { label: 'Newsroom & Live TV', to: '/news', desc: '135 verified feeds across desks, states & channels' },
  { label: 'Markets & Economy', to: '/economy', desc: 'Sensex, Nifty, INR FX, AMFI mutual funds & sectors' },
  { label: 'Weather & Air Quality', to: '/weather', desc: 'Live temperatures, rainfall & US AQI across states' },
  { label: 'Cultural Calendar & Holidays', to: '/festivals', desc: 'Live public holidays countdown & regional festivals' },
  { label: 'Education & Exams', to: '/education', desc: 'Exam alerts, UPSC/JEE/NEET pathways & admissions' },
]

const STATES_QUICK = [
  'Andaman & Nicobar',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra & Nagar Haveli',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

/**
 * Multi-signal fuzzy scorer: rewards exact match, prefix, word-start hits,
 * multi-token coverage, and ordered character subsequence matches.
 */
function fuzzyScore(rawQuery, ...fields) {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return 1
  const text = fields.filter(Boolean).join(' ').toLowerCase()
  if (!text) return 0
  if (text === q) return 120
  if (text.startsWith(q)) return 95

  const tokens = q.split(/\s+/).filter(Boolean)
  let score = 0
  let tokenHits = 0
  for (const tok of tokens) {
    const idx = text.indexOf(tok)
    if (idx !== -1) {
      tokenHits++
      const wordBoundary = idx === 0 || /[^a-z0-9]/.test(text[idx - 1])
      score += wordBoundary ? 35 : 18
    }
  }
  if (tokenHits === tokens.length) return 50 + score

  // Ordered subsequence fallback (handles abbreviations like "blore", "tn", "j&k")
  let qi = 0
  let consecutive = 0
  let maxConsec = 0
  for (let i = 0; i < text.length && qi < q.length; i++) {
    if (text[i] === q[qi]) {
      qi++
      consecutive++
      if (consecutive > maxConsec) maxConsec = consecutive
    } else {
      consecutive = 0
    }
  }
  if (qi === q.length) return 12 + maxConsec * 4 + tokenHits * 10
  return 0
}

function SearchModalBody({ initialTab = 'search', initialQuery = '', onClose }) {
  const [tab, setTab] = useState(initialTab)
  const [query, setQuery] = useState(initialQuery)
  const [debounced, setDebounced] = useState(initialQuery.trim())
  const navigate = useNavigate()
  const { bookmarks, toggleBookmark, clearBookmarks, setSelectedMapState } = useStore()

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 200)
    return () => clearTimeout(t)
  }, [query])

  const { data: articleData, isFetching: searchingNews } = useQuery({
    queryKey: ['global-search-news', debounced],
    enabled: tab === 'search' && debounced.length >= 1,
    queryFn: () => fetchNews('all', 1, debounced),
    staleTime: 60 * 1000,
  })

  const { data: streamsData } = useQuery({
    queryKey: ['live-streams'],
    enabled: tab === 'search',
    queryFn: fetchLiveStreams,
    staleTime: 10 * 60 * 1000,
  })

  const { data: holidaysData } = useQuery({
    queryKey: ['in-holidays'],
    enabled: tab === 'search',
    queryFn: fetchHolidays,
    staleTime: 6 * 60 * 60 * 1000,
  })

  const matchedDesks = useMemo(() => {
    const q = query.trim()
    if (!q) return DESKS
    return DESKS
      .map((d) => ({ item: d, score: fuzzyScore(q, d.label, d.desc) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item)
  }, [query])

  const matchedStates = useMemo(() => {
    const q = query.trim()
    if (!q) return []
    return STATES_QUICK
      .map((s) => ({ item: s, score: fuzzyScore(q, s) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((x) => x.item)
  }, [query])

  const matchedChannels = useMemo(() => {
    const q = query.trim()
    if (!q) return []
    return (streamsData?.channels || [])
      .map((c) => ({ item: c, score: fuzzyScore(q, c.name, c.state, c.lang) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || (b.item.isLive ? 1 : 0) - (a.item.isLive ? 1 : 0))
      .slice(0, 5)
      .map((x) => x.item)
  }, [query, streamsData])

  const matchedExamsAndHolidays = useMemo(() => {
    const q = query.trim()
    if (!q) return []
    const ex = EXAMS_QUICK
      .map((e) => ({ title: e.label, badge: e.tag, to: e.to, score: fuzzyScore(q, e.label, e.tag) }))
      .filter((x) => x.score > 0)
    const hols = (holidaysData?.holidays || [])
      .map((h) => ({
        title: `${h.name} (${h.date})`,
        badge: `In ${h.daysUntil}d`,
        to: '/festivals',
        score: fuzzyScore(q, h.name, h.date),
      }))
      .filter((x) => x.score > 0)
    return [...ex, ...hols]
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
  }, [query, holidaysData])

  const articles = debounced.length >= 1 ? (articleData?.articles || []).slice(0, 8) : []

  const goTo = (to) => {
    navigate(to)
    onClose()
  }

  return (
    <GlassDialogContent
      tint={0.97}
      blur={24}
      dim={0.55}
      optics={{ frostMix: 1, frostEdge: 1, bendDepth: 0 }}
      className="max-w-2xl overflow-hidden"
    >
      <GlassDialogTitle className="flex items-center gap-2.5">
        <span className="inline-flex size-7 items-center justify-center rounded-lg border border-border bg-stage text-foreground">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="size-4" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.8-3.8" strokeLinecap="round" />
          </svg>
        </span>
        <span>Command Search &amp; Saved List</span>
      </GlassDialogTitle>
      <GlassDialogDescription>
        Search across live headlines, Indian states, exams, public holidays &amp; TV channels (Ctrl+K).
      </GlassDialogDescription>

      <GlassTabs
        aria-label="Search view"
        value={tab}
        onValueChange={setTab}
        options={[
          { value: 'search', label: 'Search' },
          { value: 'saved', label: `Saved (${bookmarks.length})` },
        ]}
      />

      {tab === 'search' ? (
        <div className="flex min-h-0 flex-col gap-3">
          <div className="flex items-center gap-2">
            <GlassInput
              autoFocus
              material="tinted"
              className="w-full bg-background/90"
              placeholder="Search news, states (e.g. Karnataka), exams, channels…"
              value={query}
              onValueChange={setQuery}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && articles[0]?.link) {
                  window.open(articles[0].link, '_blank', 'noopener,noreferrer')
                }
              }}
            />
          </div>

          <div className="flex max-h-[380px] flex-col gap-3 overflow-x-hidden overflow-y-auto pr-1">
            {debounced.length >= 1 ? (
              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-micro uppercase tracking-[0.06em] text-muted-foreground">
                  <span>Live News Matches</span>
                  {searchingNews ? <span>Searching…</span> : <span>{articleData?.total || 0} total</span>}
                </div>
                {articles.length === 0 && !searchingNews ? (
                  <p className="rounded-xl border border-dashed border-border px-3 py-3 text-caption text-muted-foreground">
                    No matching live dispatches for “{debounced}”.
                  </p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {articles.map((art) => (
                      <div
                        key={art.id || art.link}
                        className="flex items-start justify-between gap-2 rounded-xl border border-border bg-background/70 px-3 py-2.5"
                      >
                        <a
                          href={art.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={onClose}
                          className="min-w-0 flex-1 no-underline hover:underline"
                        >
                          <div className="truncate text-body-sm font-medium text-foreground">
                            {art.title}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-micro text-muted-foreground">
                            <span>{art.source}</span>
                            {art.category ? <span>· {art.category}</span> : null}
                            {art.state && art.state !== 'India' ? <span>· {art.state}</span> : null}
                          </div>
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(art)}
                          className="shrink-0 rounded-md border border-border px-2 py-1 font-mono text-[10px] text-muted-foreground hover:text-foreground"
                        >
                          {bookmarks.some((b) => (b.id || b.link) === (art.id || art.link)) ? 'Saved' : 'Save'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {matchedStates.length > 0 ? (
              <div>
                <div className="mb-1.5 font-mono text-micro uppercase tracking-[0.06em] text-muted-foreground">
                  States &amp; UTs
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchedStates.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setSelectedMapState(st)
                        goTo('/')
                      }}
                      className="rounded-full border border-border bg-surface px-3 py-1 text-caption font-medium text-foreground hover:border-foreground/40"
                    >
                      {st} Pulse →
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {matchedChannels.length > 0 ? (
              <div>
                <div className="mb-1.5 font-mono text-micro uppercase tracking-[0.06em] text-muted-foreground">
                  Live Broadcast Channels
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchedChannels.map((ch) => (
                    <button
                      key={ch.id || ch.handle || ch.name}
                      type="button"
                      onClick={() => goTo('/news')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-caption text-foreground hover:border-foreground/40"
                    >
                      {ch.avatar ? (
                        <img
                          src={ch.avatar}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="size-4 rounded-full object-cover"
                        />
                      ) : null}
                      <span>{ch.name}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {ch.state}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {matchedExamsAndHolidays.length > 0 ? (
              <div>
                <div className="mb-1.5 font-mono text-micro uppercase tracking-[0.06em] text-muted-foreground">
                  Exams &amp; Holidays
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchedExamsAndHolidays.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => goTo(item.to)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-caption text-foreground hover:border-foreground/40"
                    >
                      <span>{item.title}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{item.badge}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div>
              <div className="mb-1.5 font-mono text-micro uppercase tracking-[0.06em] text-muted-foreground">
                Quick Desks
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {matchedDesks.map((d) => (
                  <button
                    key={d.to}
                    type="button"
                    onClick={() => goTo(d.to)}
                    className="flex flex-col items-start rounded-xl border border-border bg-background/60 px-3 py-2.5 text-left transition-colors hover:border-foreground/35 hover:bg-surface"
                  >
                    <span className="text-body-sm font-medium text-foreground">{d.label}</span>
                    <span className="mt-0.5 text-micro text-muted-foreground">{d.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-col gap-3">
          {bookmarks.length > 0 ? (
            <div className="flex items-center justify-between">
              <span className="font-mono text-micro text-muted-foreground">
                {bookmarks.length} saved items in this browser
              </span>
              <button
                type="button"
                onClick={clearBookmarks}
                className="font-mono text-micro text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Clear all
              </button>
            </div>
          ) : null}
          <div className="flex max-h-[380px] flex-col gap-2 overflow-y-auto pr-1">
            {bookmarks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-8 text-center">
                <p className="text-body-sm font-medium text-foreground">No saved stories yet</p>
                <p className="mt-1 text-caption text-muted-foreground">
                  Click Save on any news article, exam alert, or festival card to build your reading list.
                </p>
              </div>
            ) : (
              bookmarks.map((item) => (
                <div
                  key={item.id || item.link || item.title}
                  className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-1.5">
                      <Badge variant="outline" size="sm">
                        {item.kind || 'article'}
                      </Badge>
                      {item.subtitle ? (
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {item.subtitle}
                        </span>
                      ) : null}
                    </div>
                    {item.link ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate text-body-sm font-medium text-foreground no-underline hover:underline"
                      >
                        {item.title} ↗
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => goTo(item.route || '/')}
                        className="block truncate text-left text-body-sm font-medium text-foreground hover:underline"
                      >
                        {item.title}
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(item)}
                    className="shrink-0 rounded-md border border-border px-2 py-1 font-mono text-[10px] text-muted-foreground hover:text-foreground"
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </GlassDialogContent>
  )
}

export default function GlobalSearchModal({ open, initialTab = 'search', initialQuery = '', onClose }) {
  return (
    <GlassDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      {open && <SearchModalBody initialTab={initialTab} initialQuery={initialQuery} onClose={onClose} />}
    </GlassDialog>
  )
}
