import NumberFlow from '@number-flow/react'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { GlassTabs } from '../components/liquid-glass/glass-tabs'
import {
  AshokaChakraMotif,
  JaaliLatticeLayer,
  KhadiTricolorBar,
  LotusMedallion,
  TricolorTriad,
} from '../components/IndianMotifs'
import { Badge } from '../components/ui/badge'
import NewsCard from '../components/ui/NewsCard'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table'
import { fetchLiveMarkets, fetchMarketHistory, fetchMarkets, fetchNews } from '../lib/api'
import useStore from '../store/useStore'

const generateTrend = (base, points, volatility = 0.02) => {
  let val = base
  return Array.from({ length: points }, (_, i) => {
    val = val * (1 + (Math.random() - 0.5) * volatility)
    return { time: `T-${points - i}`, value: val }
  })
}

const COUNTRIES = ['All', 'USA', 'India', 'UK', 'Japan', 'China']

const generateMonthLabels = () => {
  const now = new Date()
  const labels = []
  for (let i = 8; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    labels.push(d.toLocaleString('en-US', { month: 'short', year: 'numeric' }))
  }
  return labels
}

let _s = 78000
let _sp = 5800
let _ft = 8200
let _nk = 40500
const MONTHS = generateMonthLabels()
const TREND_DATA = Array.from({ length: 150 }, (_, i) => {
  _s += (Math.random() - 0.48) * 1200
  _sp += (Math.random() - 0.48) * 80
  _ft += (Math.random() - 0.48) * 120
  _nk += (Math.random() - 0.48) * 600
  return {
    time: MONTHS[Math.floor((i / 150) * MONTHS.length)] || MONTHS[MONTHS.length - 1],
    Sensex: _s,
    'S&P 500': _sp,
    FTSE: _ft,
    Nikkei: _nk,
  }
})

const SECTOR_DATA = [
  { name: 'Tech', value: 3.2 },
  { name: 'Energy', value: -1.5 },
  { name: 'Pharma', value: 1.8 },
  { name: 'Banking', value: -0.4 },
  { name: 'Auto', value: 2.1 },
]

const INITIAL_INDEXES = [
  { id: 'S&P 500', country: 'USA', val: 5845.2, pct: 0.52, history: generateTrend(5800, 20) },
  { id: 'Nasdaq', country: 'USA', val: 18420.75, pct: 0.95, history: generateTrend(18200, 20) },
  { id: 'Sensex', country: 'India', val: 78534.6, pct: 0.38, history: generateTrend(78000, 20) },
  { id: 'Nifty 50', country: 'India', val: 23685.4, pct: 0.42, history: generateTrend(23500, 20) },
  { id: 'FTSE 100', country: 'UK', val: 8245.8, pct: -0.18, history: generateTrend(8200, 20) },
  { id: 'Nikkei 225', country: 'Japan', val: 41250.3, pct: 1.15, history: generateTrend(40500, 20) },
  { id: 'Shanghai', country: 'China', val: 3185.4, pct: 0.22, history: generateTrend(3150, 20) },
]

const COMMODITIES = [
  { id: 'Gold (XAU)', val: 2385.6, pct: 0.55, unit: 'USD/oz', history: generateTrend(2380, 20) },
  { id: 'Brent Crude', val: 88.4, pct: 0.85, unit: 'USD/bbl', history: generateTrend(87, 20) },
  { id: 'Nat Gas', val: 2.15, pct: -1.8, unit: 'USD/MMBtu', history: generateTrend(2.2, 20) },
]

const CURRENCIES = [
  { id: 'INR', flag: '🇮🇳', name: 'Indian Rupee', val: 86.75, pct: -0.08 },
  { id: 'EUR', flag: '🇪🇺', name: 'Euro', val: 0.8815, pct: 0.12 },
  { id: 'GBP', flag: '🇬🇧', name: 'British Pound', val: 0.762, pct: 0.18 },
  { id: 'JPY', flag: '🇯🇵', name: 'Japanese Yen', val: 155.3, pct: -0.25 },
  { id: 'CNY', flag: '🇨🇳', name: 'Chinese Yuan', val: 7.295, pct: -0.03 },
  { id: 'CHF', flag: '🇨🇭', name: 'Swiss Franc', val: 0.864, pct: 0.15 },
  { id: 'CAD', flag: '🇨🇦', name: 'Canadian Dollar', val: 1.389, pct: -0.06 },
  { id: 'AUD', flag: '🇦🇺', name: 'Australian Dollar', val: 1.568, pct: 0.11 },
  { id: 'SGD', flag: '🇸🇬', name: 'Singapore Dollar', val: 1.325, pct: 0.05 },
  { id: 'AED', flag: '🇦🇪', name: 'UAE Dirham', val: 3.6725, pct: 0.0 },
  { id: 'SAR', flag: '🇸🇦', name: 'Saudi Riyal', val: 3.7502, pct: 0.0 },
  { id: 'BRL', flag: '🇧🇷', name: 'Brazilian Real', val: 5.124, pct: -0.42 },
  { id: 'KRW', flag: '🇰🇷', name: 'South Korean Won', val: 1385.2, pct: -0.18 },
  { id: 'MXN', flag: '🇲🇽', name: 'Mexican Peso', val: 17.52, pct: 0.28 },
]

const ECONOMIC_INDICATORS = [
  { country: 'India', gdp: '6.8%', inf: '4.5%', rate: '6.25%', unemp: '6.8%' },
  { country: 'USA', gdp: '2.1%', inf: '2.6%', rate: '4.75%', unemp: '4.1%' },
  { country: 'UK', gdp: '1.2%', inf: '2.8%', rate: '4.50%', unemp: '4.2%' },
  { country: 'Japan', gdp: '1.5%', inf: '2.8%', rate: '0.25%', unemp: '2.5%' },
  { country: 'China', gdp: '4.8%', inf: '0.4%', rate: '3.10%', unemp: '5.1%' },
]

function Sparkline({ idKey, data, color, height = 30 }) {
  const safeData =
    Array.isArray(data) && data.length >= 2
      ? data
      : Array.isArray(data) && data.length === 1
        ? [{ ...data[0], time: 'Prev' }, { ...data[0], time: 'Now' }]
        : [
            { time: 'T-1', value: 0 },
            { time: 'Now', value: 0 },
          ]

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={safeData} margin={{ top: 3, right: 1, bottom: 2, left: 1 }}>
        <defs>
          <linearGradient id={`spark-${idKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.38} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <YAxis hide domain={['dataMin', 'dataMax']} />
        <Tooltip
          cursor={{ stroke: color, strokeOpacity: 0.35, strokeWidth: 1 }}
          contentStyle={{
            background: 'var(--popover)',
            border: '1px solid var(--border-strong)',
            borderRadius: 8,
            padding: '2px 7px',
            fontSize: 11,
            color: 'var(--foreground)',
          }}
          labelStyle={{ display: 'none' }}
          formatter={(val) => [Number(val).toLocaleString('en-IN', { maximumFractionDigits: 2 }), 'Level']}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.75}
          fill={`url(#spark-${idKey})`}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export default function GlobalEconomy() {
  const [filter, setFilter] = useState('All')
  const [historyRange, setHistoryRange] = useState('3mo')
  const [spotlightKey, setSpotlightKey] = useState('Sensex')
  const { theme } = useStore()
  const isDark = theme === 'dark'

  const { data: mkt } = useQuery({
    queryKey: ['markets'],
    queryFn: fetchMarkets,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 60 * 1000,
  })
  const { data: liveData } = useQuery({
    queryKey: ['markets-live'],
    queryFn: fetchLiveMarkets,
    refetchInterval: 30 * 1000,
  })
  const { data: historyData } = useQuery({
    queryKey: ['markets-history', historyRange],
    queryFn: () => fetchMarketHistory(historyRange),
    staleTime: 15 * 60 * 1000,
  })
  const { data: news, isLoading: newsLoading } = useQuery({
    queryKey: ['news', 'economy'],
    queryFn: () => fetchNews('economy'),
    refetchInterval: 10 * 60 * 1000,
  })

  const liveIndices = useMemo(
    () => (liveData?.indices?.length ? liveData.indices : mkt?.indices || []),
    [liveData, mkt]
  )

  const indexes = useMemo(() => {
    const src = liveIndices.length ? liveIndices : INITIAL_INDEXES
    return src.map((raw) => {
      const label = raw.label || raw.id
      const normalizedHistory = Array.isArray(raw.history)
        ? raw.history.map((pt, i) =>
            typeof pt === 'number' ? { time: `D${i + 1}`, value: pt } : pt
          )
        : [{ time: 'Now', value: Number(raw.price ?? raw.val ?? 0) }]
      return {
        id: label,
        country: raw.country || 'Global',
        val: Number(raw.price ?? raw.val ?? 0),
        pct: Number(raw.pct ?? 0),
        history: normalizedHistory,
      }
    })
  }, [liveIndices])

  const commodities = useMemo(() => {
    if (mkt?.commodities?.length) {
      return mkt.commodities.map((c) => ({
        ...c,
        history: Array.isArray(c.history)
          ? c.history.map((pt, i) => (typeof pt === 'number' ? { time: `D${i + 1}`, value: pt } : pt))
          : [{ time: 'Now', value: Number(c.val ?? 0) }],
      }))
    }
    return COMMODITIES
  }, [mkt])

  const currencies = useMemo(() => {
    const pairs = mkt?.forex?.pairs
    if (pairs?.length) {
      const flags = { 'USD/INR': '🇺🇸', 'EUR/INR': '🇪🇺', 'GBP/INR': '🇬🇧', 'AED/INR': '🇦🇪', 'SGD/INR': '🇸🇬', 'JPY/INR': '🇯🇵' }
      return pairs.map((p) => ({
        id: p.id,
        flag: flags[p.id] || '💱',
        name: p.base || p.name,
        val: p.val,
        pct: 0,
      }))
    }
    return CURRENCIES
  }, [mkt])

  const chartTimeline = useMemo(() => {
    if (historyData?.timeline?.length) return historyData.timeline
    return TREND_DATA
  }, [historyData])

  const sectorData = useMemo(() => {
    if (mkt?.heatmap?.length) {
      return mkt.heatmap.map((h) => ({ name: h.sector, value: h.pct }))
    }
    return SECTOR_DATA
  }, [mkt])

  const spotlightOptions = useMemo(() => {
    const sensex = indexes.find((i) => /sensex/i.test(i.id)) || INITIAL_INDEXES[2]
    const nifty = indexes.find((i) => /nifty 50/i.test(i.id)) || INITIAL_INDEXES[3]
    const inr = currencies[0] || CURRENCIES[0]
    const gold = commodities[0] || COMMODITIES[0]
    return {
      Sensex: { label: 'BSE Sensex', val: sensex.val, pct: sensex.pct, unit: 'INR points', digits: 1 },
      Nifty: { label: 'NSE Nifty 50', val: nifty.val, pct: nifty.pct, unit: 'INR points', digits: 1 },
      USDINR: { label: 'USD / INR', val: inr.val, pct: inr.pct, unit: '₹ per US Dollar', digits: 2 },
      Gold: { label: 'Gold (XAU)', val: gold.val, pct: gold.pct, unit: 'USD / oz', digits: 2 },
    }
  }, [indexes, currencies, commodities])

  const usingExamples = !liveIndices.length || !mkt?.commodities?.length ||
    !mkt?.forex?.pairs?.length || !mkt?.macroBenchmarks?.length ||
    !mkt?.heatmap?.length || !historyData?.timeline?.length
  const activeSpot = spotlightOptions[spotlightKey] || spotlightOptions.Sensex

  const topCards = useMemo(() => {
    if (mkt?.macroBenchmarks?.length) {
      return mkt.macroBenchmarks.map((m) => ({
        label: m.label,
        val: m.value,
        pct: null,
        note: m.note,
      }))
    }
    return [
      { label: 'Global Market', val: 12450.8, pct: 0.85 },
      { label: 'Gold / USD', val: commodities[0].val, pct: commodities[0].pct },
      { label: 'Brent Crude', val: commodities[1]?.val ?? 74.5, pct: commodities[1]?.pct ?? 0 },
      { label: 'India GDP YoY', val: '6.8%', pct: null },
    ]
  }, [mkt, commodities])

  const displayedIndexes = filter === 'All' ? indexes : indexes.filter((i) => i.country === filter)
  const articles = news?.articles || []
  const half = Math.ceil(articles.length / 2)

  return (
    <div className="min-w-0">
      {usingExamples && (
        <p role="status" className="border-b border-rail bg-stage px-6 py-2 text-ui text-muted-foreground">
          Some market feeds are unavailable. Sample figures appear where data is missing.
        </p>
      )}
      {liveIndices.length > 0 ? (
        <div className="flex h-10 items-center overflow-hidden border-b border-rail bg-surface/65">
          <div className="flex h-full shrink-0 items-center gap-2 border-r border-rail px-4 font-mono text-micro uppercase tracking-[0.08em] text-foreground">
            <span className="size-1.5 rounded-full bg-green-500" />
            Live Markets
          </div>
          <div
            className="relative flex-1 overflow-hidden"
            style={{
              maskImage: 'linear-gradient(to right, transparent, #000 24px, #000 calc(100% - 24px), transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, #000 24px, #000 calc(100% - 24px), transparent)',
            }}
          >
            <div className="bm-marquee-track">
              {[...liveIndices, ...liveIndices].map((idx, i) => {
                const up = idx.pct >= 0
                return (
                  <span
                    key={i}
                    className="inline-flex shrink-0 items-center gap-2 pr-8 font-mono text-caption whitespace-nowrap"
                  >
                    <span className="text-muted-foreground">{idx.label}</span>
                    <span className="font-medium text-foreground tabular-nums">
                      {typeof idx.price === 'number'
                        ? idx.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })
                        : idx.price}
                    </span>
                    <span
                      className={`tabular-nums ${
                        up ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {up ? '+' : ''}
                      {Number(idx.pct).toFixed(2)}%
                    </span>
                  </span>
                )
              })}
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-col lg:flex-row">
        <div className="min-w-0 flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="relative overflow-hidden rounded-[28px] border border-border-strong bg-stage p-5 sm:p-7">
            <JaaliLatticeLayer className="opacity-[0.045] dark:opacity-[0.06]" />
            <AshokaChakraMotif className="pointer-events-none absolute -right-12 -bottom-12 size-48 text-foreground opacity-[0.04] dark:opacity-[0.06]" />
            <KhadiTricolorBar className="pointer-events-none absolute top-0 right-0 left-0" />
            <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="bm-eyebrow mb-2 flex items-center gap-2 text-foreground/80">
                  <TricolorTriad />
                  <LotusMedallion className="size-3.5 text-foreground/80" />
                  <span>India &amp; Global Markets · अर्थशास्त्र</span>
                </div>
                <div className="mb-2 flex items-center gap-2 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  <span>{activeSpot.label}</span>
                  <span>·</span>
                  <span>{activeSpot.unit}</span>
                </div>
                <div className="font-display text-[clamp(2rem,1.4rem+2vw,3rem)] leading-none tracking-[-0.03em] text-foreground tabular-nums">
                  <NumberFlow
                    value={activeSpot.val}
                    format={{
                      minimumFractionDigits: activeSpot.digits,
                      maximumFractionDigits: activeSpot.digits,
                    }}
                  />
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <Badge variant={activeSpot.pct >= 0 ? 'new' : 'removed'} size="sm">
                    {activeSpot.pct >= 0 ? '+' : ''}
                    {activeSpot.pct.toFixed(2)}% session
                  </Badge>
                  <span className="font-mono text-micro text-muted-foreground">Market snapshot</span>
                </div>
              </div>

              <div className="min-w-0 overflow-x-auto pb-1 sm:pb-0">
                <GlassTabs
                  size="sm"
                  aria-label="Spotlight benchmark"
                  value={spotlightKey}
                  onValueChange={setSpotlightKey}
                  options={[
                    { value: 'Sensex', label: 'Sensex' },
                    { value: 'Nifty', label: 'Nifty 50' },
                    { value: 'USDINR', label: 'USD / INR' },
                    { value: 'Gold', label: 'Gold' },
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="bm-stagger grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {topCards.map((c, i) => (
              <div
                key={i}
                className="rounded-2xl border border-border bg-surface/90 p-4 backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong sm:p-5"
              >
                <div className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  {c.label}
                </div>
                <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                  <div className="font-display text-2xl font-medium tracking-tight text-foreground tabular-nums">
                    {typeof c.val === 'number'
                      ? c.val > 1000
                        ? c.val.toLocaleString('en-IN', { maximumFractionDigits: 1 })
                        : c.val.toFixed(2)
                      : c.val}
                  </div>
                  {c.pct !== null ? (
                    <span
                      className={`font-mono text-micro font-medium tabular-nums ${
                        c.pct >= 0
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {c.pct >= 0 ? '+' : ''}
                      {c.pct.toFixed(2)}%
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-lg font-medium tracking-tight text-foreground">
                  Global Index Trends
                </h2>
                <div className="flex gap-1 rounded-full border border-border bg-stage p-0.5 font-mono text-[10px]">
                  {['1mo', '3mo', '6mo', '1y'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setHistoryRange(r)}
                      className={`rounded-full px-2 py-0.5 uppercase transition-colors ${
                        historyRange === r
                          ? 'bg-foreground text-background'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div className="min-w-0 overflow-x-auto pb-1 sm:pb-0">
                <GlassTabs
                  size="sm"
                  aria-label="Market country"
                  value={filter}
                  onValueChange={setFilter}
                  options={COUNTRIES.map((country) => ({ value: country, label: country }))}
                />
              </div>
            </div>

            <div className="h-[320px] rounded-xl bg-stage/60 py-4 sm:h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartTimeline} margin={{ top: 10, right: 24, left: 6, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="time"
                    stroke={isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)'}
                    fontSize={10}
                    tickLine={false}
                    axisLine
                    minTickGap={30}
                  />
                  <YAxis
                    orientation="right"
                    stroke={isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)'}
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    domain={['auto', 'auto']}
                    tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: isDark ? '#121315' : '#ffffff',
                      border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.12)',
                      borderRadius: 10,
                      color: isDark ? '#f4f4f6' : '#0b0c0e',
                      fontSize: 12,
                    }}
                  />
                  {(filter === 'All' || filter === 'India') && (
                    <Line
                      type="linear"
                      dataKey="Sensex"
                      stroke="#FF6B1A"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                  {(filter === 'All' || filter === 'USA') && (
                    <Line
                      type="linear"
                      dataKey="S&P 500"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                  {(filter === 'All' || filter === 'UK') && (
                    <Line
                      type="linear"
                      dataKey="FTSE 100"
                      stroke="#10b981"
                      strokeWidth={1.5}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                  {(filter === 'All' || filter === 'Japan') && (
                    <Line
                      type="linear"
                      dataKey="Nikkei 225"
                      stroke="#a855f7"
                      strokeWidth={1.5}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="min-w-0 rounded-2xl border border-border bg-surface p-5 sm:p-6">
              <h2 className="mb-4 font-display text-lg font-medium tracking-tight text-foreground">
                NSE Sector Averages (1M)
              </h2>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sectorData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      stroke={isDark ? '#94a3b8' : '#64748b'}
                      fontSize={11}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      stroke={isDark ? '#94a3b8' : '#64748b'}
                      fontSize={11}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `${val}%`}
                    />
                    <Tooltip
                      cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }}
                      contentStyle={{
                        background: isDark ? '#121315' : '#ffffff',
                        border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.12)',
                        borderRadius: 10,
                        color: isDark ? '#f4f4f6' : '#0b0c0e',
                      }}
                      formatter={(val) => [`${val}%`, 'Performance']}
                    />
                    <ReferenceLine
                      y={0}
                      stroke={isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.18)'}
                    />
                    <Bar dataKey="value" maxBarSize={30} radius={[4, 4, 0, 0]}>
                      {sectorData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.value >= 0 ? '#16a34a' : '#dc2626'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-surface p-5 sm:p-6">
              <h2 className="mb-4 font-display text-lg font-medium tracking-tight text-foreground">
                Macro Indicators
              </h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Country</TableHead>
                    <TableHead>GDP</TableHead>
                    <TableHead>Inflation</TableHead>
                    <TableHead>Policy Rate</TableHead>
                    <TableHead>Unemp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ECONOMIC_INDICATORS.map((ind) => (
                    <TableRow key={ind.country}>
                      <TableCell className="font-medium text-foreground">{ind.country}</TableCell>
                      <TableCell className="font-mono text-caption tabular-nums text-green-600 dark:text-green-400">
                        {ind.gdp}
                      </TableCell>
                      <TableCell className="font-mono text-caption tabular-nums text-muted-foreground">
                        {ind.inf}
                      </TableCell>
                      <TableCell className="font-mono text-caption tabular-nums text-foreground">
                        {ind.rate}
                      </TableCell>
                      <TableCell className="font-mono text-caption tabular-nums text-muted-foreground">
                        {ind.unemp}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {mkt?.mutualFunds?.length > 0 ? (
            <div className="bm-defer-band rounded-2xl border border-border bg-surface p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-medium tracking-tight text-foreground">
                  AMFI India Mutual Fund NAVs
                </h2>
                <span className="font-mono text-micro text-muted-foreground">Live Direct Plans</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {mkt.mutualFunds.map((mf) => (
                  <div
                    key={mf.code}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="line-clamp-2 text-caption font-medium text-foreground">{mf.name}</div>
                      <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                        {mf.date || 'Latest NAV'}
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono text-body-sm font-semibold text-foreground tabular-nums">
                      ₹{mf.nav}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="bm-defer-band rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="mb-4 font-display text-lg font-medium tracking-tight text-foreground">
              Economy Dispatch
            </h2>
            <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-border bg-background/50">
                {newsLoading
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="skeleton m-3 h-16 rounded-lg" />
                    ))
                  : articles.slice(0, half).map((a, i) => (
                      <NewsCard key={`${a.id || a.link || 'eco1'}-${i}`} article={a} />
                    ))}
              </div>
              {!newsLoading && articles.slice(half).length > 0 ? (
                <div className="overflow-hidden rounded-xl border border-border bg-background/50">
                  {articles.slice(half).map((a, i) => (
                    <NewsCard key={`${a.id || a.link || 'eco2'}-${i}`} article={a} />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <aside className="flex w-full shrink-0 flex-col gap-6 border-t border-rail bg-surface/50 p-5 lg:w-[320px] lg:border-t-0 lg:border-l">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                Market Watch
              </span>
              <span className="size-1.5 rounded-full bg-green-500" />
            </div>
            <div className="flex flex-col gap-2.5">
              {displayedIndexes.map((idx) => (
                <div
                  key={idx.id}
                  className="rounded-xl border border-border bg-surface p-3"
                >
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-body-sm font-medium text-foreground">{idx.id}</div>
                      <div className="font-mono text-micro text-muted-foreground">{idx.country}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-body-sm font-medium text-foreground tabular-nums">
                        {idx.val.toLocaleString('en-IN', { maximumFractionDigits: 1 })}
                      </div>
                      <div
                        className={`font-mono text-micro tabular-nums ${
                          idx.pct >= 0
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {idx.pct >= 0 ? '+' : ''}
                        {idx.pct.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                  <Sparkline
                    idKey={idx.id.replace(/[^a-z0-9]/gi, '')}
                    data={idx.history}
                    color={idx.pct >= 0 ? '#16a34a' : '#dc2626'}
                    height={30}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
              Commodities
            </div>
            <div className="flex flex-col gap-2">
              {commodities.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-border bg-surface p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-body-sm font-medium text-foreground">{c.id}</span>
                    <span className="font-mono text-body-sm font-medium text-foreground tabular-nums">
                      {c.val.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between font-mono text-micro">
                    <span className="text-muted-foreground">{c.unit}</span>
                    <span
                      className={`tabular-nums ${
                        c.pct >= 0
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {c.pct >= 0 ? '+' : ''}
                      {c.pct.toFixed(2)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                INR FX Monitor
              </span>
              <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                in INR (₹)
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {currencies.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3 py-2"
                >
                  <span className="text-base leading-none">{c.flag}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-caption font-medium text-foreground">{c.id}</div>
                    <div className="truncate font-mono text-[10px] text-muted-foreground">
                      {c.name}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-caption font-medium text-foreground">
                      {c.val < 10 ? c.val.toFixed(4) : c.val < 100 ? c.val.toFixed(2) : c.val.toFixed(1)}
                    </div>
                    <div
                      className={`text-[10px] ${
                        c.pct > 0
                          ? 'text-green-600 dark:text-green-400'
                          : c.pct < 0
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-muted-foreground'
                      }`}
                    >
                      {c.pct > 0 ? '+' : ''}
                      {c.pct.toFixed(2)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
