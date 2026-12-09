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
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

function SearchModalBody({ initialTab = 'search', onClose }) {
  const [tab, setTab] = useState(initialTab)
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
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
    const q = query.trim().toLowerCase()
    if (!q) return DESKS
    return DESKS.filter(
      (d) => d.label.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q)
    )
  }, [query])

  const matchedStates = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return STATES_QUICK.filter((s) => s.toLowerCase().includes(q)).slice(0, 6)
  }, [query])

  const matchedChannels = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return (streamsData?.channels || [])
      .filter((c) => c.name?.toLowerCase().includes(q) || c.state?.toLowerCase().includes(q))
      .slice(0, 5)
  }, [query, streamsData])

  const matchedExamsAndHolidays = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const ex = EXAMS_QUICK.filter(
      (e) => e.label.toLowerCase().includes(q) || e.tag.toLowerCase().includes(q)
    ).map((e) => ({ title: e.label, badge: e.tag, to: e.to }))
    const hols = (holidaysData?.holidays || [])
      .filter((h) => h.name?.toLowerCase().includes(q) || h.date?.includes(q))
      .slice(0, 4)
      .map((h) => ({ title: `${h.name} (${h.date})`, badge: `In ${h.daysUntil}d`, to: '/festivals' }))
    return [...ex, ...hols].slice(0, 6)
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
      <GlassDialogTitle>Command Search &amp; Saved List</GlassDialogTitle>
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

export default function GlobalSearchModal({ open, initialTab = 'search', onClose }) {
  return (
    <GlassDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      {open && <SearchModalBody initialTab={initialTab} onClose={onClose} />}
    </GlassDialog>
  )
}
