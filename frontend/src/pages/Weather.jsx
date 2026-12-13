import EditionLandscape from '../components/EditionLandscape'
import NumberFlow from '@number-flow/react'
import { useQuery } from '@tanstack/react-query'
import L from 'leaflet'
import { useEffect, useMemo, useState } from 'react'
import { GeoJSON, MapContainer, Marker, Pane, Popup, TileLayer, useMap } from 'react-leaflet'
import { Area, AreaChart, ResponsiveContainer, Tooltip as RTooltip } from 'recharts'
import { AshokaChakraMotif, KhadiTricolorBar, LotusMedallion, TricolorTriad } from '../components/IndianMotifs'
import { GlassCard } from '../components/liquid-glass/glass-card'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { fetchAllStatesWeather, fetchWeather, fetchWeatherByCoords } from '../lib/api'
import useStore from '../store/useStore'

const NO_BEND_OPTICS = { frostMix: 1, frostEdge: 1, bendDepth: 0 }

const COND_EMOJI = {
  Sunny: '☀️',
  'Partly Cloudy': '⛅',
  Cloudy: '☁️',
  'Heavy Rain': '🌧️',
  'Light Rain': '🌦️',
  Thunderstorm: '⛈️',
  Foggy: '🌫️',
  Clear: '🌙',
  Heatwave: '🔥',
  Drizzle: '🌂',
  Snowfall: '❄️',
  'Cyclone Alert': '🌀',
}

const COND_COLOR = {
  Sunny: '#f59e0b',
  'Partly Cloudy': '#94a3b8',
  Cloudy: '#64748b',
  'Heavy Rain': '#3b82f6',
  'Light Rain': '#60a5fa',
  Thunderstorm: '#8b5cf6',
  Foggy: '#78716c',
  Clear: '#e2e8f0',
  Heatwave: '#ef4444',
  Drizzle: '#7dd3fc',
  Snowfall: '#bfdbfe',
  'Cyclone Alert': '#ec4899',
}

const REGIONS = ['All', 'North', 'South', 'East', 'West', 'Central', 'Northeast']

const CITIES = [
  { key: 'delhi', label: 'New Delhi', pos: [28.61, 77.21] },
  { key: 'mumbai', label: 'Mumbai', pos: [19.07, 72.87] },
  { key: 'bengaluru', label: 'Bengaluru', pos: [12.97, 77.59] },
  { key: 'chennai', label: 'Chennai', pos: [13.08, 80.27] },
  { key: 'kolkata', label: 'Kolkata', pos: [22.57, 88.36] },
  { key: 'hyderabad', label: 'Hyderabad', pos: [17.38, 78.48] },
  { key: 'pune', label: 'Pune', pos: [18.52, 73.86] },
  { key: 'ahmedabad', label: 'Ahmedabad', pos: [23.04, 72.56] },
  { key: 'jaipur', label: 'Jaipur', pos: [26.92, 75.78] },
  { key: 'srinagar', label: 'Srinagar', pos: [34.08, 74.79] },
]

function normalizeStateName(raw = '') {
  const s = String(raw).replace(/^NCT of /i, '').trim()
  if (/jammu.*kashmir/i.test(s)) return 'Jammu & Kashmir'
  return s
}

function aqiBadgeClass(aqi) {
  if (aqi == null) return 'border-border text-muted-foreground'
  if (aqi <= 50) return 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
  if (aqi <= 100) return 'border-amber-500/40 text-amber-600 dark:text-amber-400'
  return 'border-red-500/40 text-red-600 dark:text-red-400'
}

function tempFillColor(temp) {
  if (temp == null) return '#64748b'
  if (temp >= 38) return '#ef4444'
  if (temp >= 31) return '#f97316'
  if (temp >= 23) return '#22c55e'
  if (temp >= 14) return '#06b6d4'
  return '#3b82f6'
}

function aqiFillColor(aqi) {
  if (aqi == null) return '#64748b'
  if (aqi <= 50) return '#22c55e'
  if (aqi <= 100) return '#eab308'
  if (aqi <= 150) return '#f97316'
  return '#ef4444'
}

function computeAdvisories(current, dailyZero) {
  if (!current) return []
  const items = []

  const aqi = current.usAqi
  if (aqi != null) {
    if (aqi <= 50) items.push({ title: 'Clean Air', desc: `US AQI ${aqi} · Ideal for outdoor exercise.`, tone: 'border-emerald-500/35 bg-emerald-500/8 text-kind-new' })
    else if (aqi <= 100) items.push({ title: 'Moderate Air', desc: `US AQI ${aqi} · Sensitive groups watch fatigue.`, tone: 'border-amber-500/35 bg-amber-500/8 text-amber-600 dark:text-amber-400' })
    else items.push({ title: 'Air Advisory', desc: `US AQI ${aqi} · Reduce heavy exertion outdoors; mask advised.`, tone: 'border-red-500/35 bg-red-500/8 text-kind-removed' })
  }

  const uv = current.uvMax
  if (uv != null) {
    if (uv >= 7) items.push({ title: 'High UV Index', desc: `UV ${uv} · Use SPF 30+ & shade between 11:00–15:30.`, tone: 'border-amber-500/35 bg-amber-500/8 text-amber-600 dark:text-amber-400' })
    else items.push({ title: 'Mild Solar UV', desc: `UV ${uv} · Daytime outdoor travel comfortable.`, tone: 'border-border bg-stage/60 text-foreground' })
  }

  const precip = dailyZero?.precip ?? 0
  if (precip >= 45 || current.wind >= 30) {
    items.push({ title: 'Commute Watch', desc: `${precip}% rain probability · Wind ${current.wind} km/h.`, tone: 'border-sky-500/35 bg-sky-500/8 text-sky-600 dark:text-sky-400' })
  } else if (current.temp >= 37) {
    items.push({ title: 'Heat Caution', desc: `${current.temp}°C (Feels ${current.feelsLike}°C) · Hydrate regularly.`, tone: 'border-red-500/35 bg-red-500/8 text-kind-removed' })
  } else {
    items.push({ title: 'Clear Transit', desc: `${precip}% rain chance · Wind ${current.wind} km/h.`, tone: 'border-border bg-stage/60 text-foreground' })
  }

  return items
}

function StateDetailCard({ s, onBack, onInspectCity }) {
  const color = COND_COLOR[s.condition] || '#94a3b8'
  const emoji = s.emoji || COND_EMOJI[s.condition] || '🌡️'
  const severe = ['Cyclone Alert', 'Thunderstorm', 'Heavy Rain', 'Heatwave', 'Snowfall'].includes(
    s.condition,
  )

  return (
    <div className="overflow-hidden rounded-[24px] border border-border bg-surface/95 backdrop-blur-xl">
      <div className="flex flex-wrap items-start gap-5 border-b border-border bg-stage/60 p-6 sm:p-7">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-border bg-surface text-3xl shadow-xs">
          {emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2.5">
            <h3 className="font-display text-2xl font-medium tracking-tight text-foreground">
              {s.state}
            </h3>
            <Badge variant={severe ? 'removed' : 'outline'} size="sm">
              {s.condition}
            </Badge>
          </div>
          <div className="mb-3 font-mono text-caption text-muted-foreground">
            {s.capital} · {s.region} India · Regional Bulletin
          </div>
          <div className="font-display text-5xl font-medium leading-none tracking-tight text-foreground tabular-nums">
            <NumberFlow value={s.temp} suffix="°C" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {s.capital ? (
            <Button size="sm" onClick={() => onInspectCity?.(s.capital)}>
              Load {s.capital} 7-day →
            </Button>
          ) : null}
          <Button variant="outline" size="sm" onClick={onBack}>
            ← All states
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 border-b border-border sm:grid-cols-6">
        {[
          { label: 'Humidity', val: `${s.humidity}%` },
          { label: 'Wind Speed', val: `${s.wind} km/h` },
          { label: 'Temperature', val: `${s.temp}°C` },
          { label: 'US AQI', val: s.usAqi != null ? `${s.usAqi} (${s.aqiLabel})` : '—' },
          { label: 'PM2.5', val: s.pm25 != null ? `${s.pm25} µg` : '—' },
          { label: 'Alert Level', val: severe ? 'HIGH' : 'NORMAL' },
        ].map((stat) => (
          <div key={stat.label} className="border-r border-border/70 p-4 text-center last:border-r-0">
            <div
              className={`font-mono text-body font-semibold tabular-nums ${
                stat.label === 'Alert Level' && stat.val === 'HIGH'
                  ? 'text-kind-removed'
                  : 'text-foreground'
              }`}
            >
              {stat.val}
            </div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4 p-6 sm:p-7">
        <div>
          <div className="mb-2 flex items-center gap-2 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
            <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
            Today&apos;s Weather Bulletin
          </div>
          <p className="rounded-xl border border-border bg-background/60 p-4 text-body-sm leading-relaxed text-foreground">
            {s.news}
          </p>
        </div>
      </div>
    </div>
  )
}

function StateWeatherNews({ stateList, onInspectCity }) {
  const [selectedState, setSelectedState] = useState(null)
  const [selectedRegion, setSelectedRegion] = useState('All')
  const [searchText, setSearchText] = useState('')
  const [compareOpen, setCompareOpen] = useState(false)
  const [compareA, setCompareA] = useState('Delhi')
  const [compareB, setCompareB] = useState('Karnataka')

  const stateData = selectedState ? stateList.find((s) => s.state === selectedState) : null
  const cmpObjA = stateList.find((s) => s.state === compareA) || stateList[0]
  const cmpObjB = stateList.find((s) => s.state === compareB) || stateList[1]

  const extremes = useMemo(() => {
    if (!stateList.length) return null
    const byTempDesc = [...stateList].sort((a, b) => b.temp - a.temp)
    const withAqi = stateList.filter((s) => s.usAqi != null).sort((a, b) => a.usAqi - b.usAqi)
    return {
      hottest: byTempDesc[0],
      coolest: byTempDesc[byTempDesc.length - 1],
      cleanest: withAqi[0] || null,
      worstAir: withAqi[withAqi.length - 1] || null,
    }
  }, [stateList])

  const filtered = useMemo(() => {
    return stateList.filter((s) => {
      const regionOk = selectedRegion === 'All' || s.region === selectedRegion
      const searchOk =
        !searchText ||
        s.state.toLowerCase().includes(searchText.toLowerCase()) ||
        s.condition.toLowerCase().includes(searchText.toLowerCase()) ||
        (s.capital || '').toLowerCase().includes(searchText.toLowerCase())
      return regionOk && searchOk
    })
  }, [stateList, selectedRegion, searchText])

  return (
    <section className="mt-10 border-t border-rail pt-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="bm-eyebrow mb-1 flex items-center gap-2">
            <LotusMedallion className="size-3.5 text-foreground/75" />
            <span>National Meteorology Grid · भारत मौसम</span>
          </div>
          <h2 className="font-display text-[clamp(1.25rem,1.05rem+0.9vw,1.625rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
            All-India State Monitor &amp; Comparison
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={compareOpen ? 'default' : 'outline'}
            size="sm"
            onClick={() => setCompareOpen((v) => !v)}
          >
            {compareOpen ? 'Hide Comparison' : 'Compare 2 States'}
          </Button>
          {selectedState ? (
            <Button variant="outline" size="sm" onClick={() => setSelectedState(null)}>
              ← All states
            </Button>
          ) : null}
        </div>
      </div>

      {/* Live National Extremes Ribbon */}
      {extremes ? (
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Warmest', item: extremes.hottest, metric: `${extremes.hottest.temp}°C`, badge: 'removed' },
            { label: 'Coolest', item: extremes.coolest, metric: `${extremes.coolest.temp}°C`, badge: 'improved' },
            extremes.cleanest && { label: 'Cleanest Air', item: extremes.cleanest, metric: `AQI ${extremes.cleanest.usAqi}`, badge: 'new' },
            extremes.worstAir && { label: 'Elevated AQI', item: extremes.worstAir, metric: `AQI ${extremes.worstAir.usAqi}`, badge: 'removed' },
          ]
            .filter(Boolean)
            .map((ext) => (
              <button
                key={ext.label}
                type="button"
                onClick={() => setSelectedState(ext.item.state)}
                className="press flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface/90 p-3.5 text-left backdrop-blur-xl transition-colors hover:border-border-strong"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                    {ext.label}
                  </div>
                  <div className="mt-0.5 truncate text-body-sm font-medium text-foreground">
                    {ext.item.state}
                  </div>
                </div>
                <Badge variant={ext.badge} size="sm" className="shrink-0 font-mono tabular-nums">
                  {ext.metric}
                </Badge>
              </button>
            ))}
        </div>
      ) : null}

      {/* Side-by-Side 2-State Comparison Panel */}
      {compareOpen && cmpObjA && cmpObjB ? (
        <div className="mb-6 rounded-[28px] bg-stage p-3 sm:p-4">
          <div className="rounded-[22px] border border-border bg-surface/95 p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                Side-by-Side State Comparison
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="First state"
                  value={compareA}
                  onChange={(e) => setCompareA(e.target.value)}
                  className="h-8 rounded-full border border-border bg-background px-3 font-mono text-micro text-foreground"
                >
                  {stateList.map((s) => (
                    <option key={s.state} value={s.state}>{s.state}</option>
                  ))}
                </select>
                <span className="font-mono text-micro text-muted-foreground">vs</span>
                <select
                  aria-label="Second state"
                  value={compareB}
                  onChange={(e) => setCompareB(e.target.value)}
                  className="h-8 rounded-full border border-border bg-background px-3 font-mono text-micro text-foreground"
                >
                  {stateList.map((s) => (
                    <option key={s.state} value={s.state}>{s.state}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {[cmpObjA, cmpObjB].map((st) => (
                <div key={st.state} className="rounded-2xl border border-border bg-background/65 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <div className="font-display text-xl font-medium text-foreground">{st.state}</div>
                      <div className="font-mono text-[10px] text-muted-foreground">{st.capital} · {st.condition}</div>
                    </div>
                    <div className="font-display text-3xl font-medium tabular-nums">
                      {st.emoji} {st.temp}°C
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-mono text-micro tabular-nums">
                    <div className="rounded-lg bg-stage/70 p-2">
                      <div className="text-[10px] text-muted-foreground">Humidity</div>
                      <div className="font-medium text-foreground">{st.humidity}%</div>
                    </div>
                    <div className="rounded-lg bg-stage/70 p-2">
                      <div className="text-[10px] text-muted-foreground">US AQI</div>
                      <div className="font-medium text-foreground">{st.usAqi ?? '—'}</div>
                    </div>
                    <div className="rounded-lg bg-stage/70 p-2">
                      <div className="text-[10px] text-muted-foreground">Wind</div>
                      <div className="font-medium text-foreground">{st.wind} km/h</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className="mb-5 rounded-2xl border border-border bg-surface/90 p-4 backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            placeholder="Search state, capital or condition…"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value)
              setSelectedState(null)
            }}
            className="h-9 w-full rounded-full border border-border bg-background px-3.5 text-caption text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:w-64"
          />
          <div className="flex flex-wrap gap-1.5">
            {REGIONS.map((r) => {
              const active = !selectedState && selectedRegion === r
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setSelectedRegion(r)
                    setSelectedState(null)
                  }}
                  className={`press rounded-full border px-3 py-1 text-micro font-medium transition-colors ${
                    active
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {r}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {stateData ? (
        <StateDetailCard
          s={stateData}
          onBack={() => setSelectedState(null)}
          onInspectCity={onInspectCity}
        />
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const color = COND_COLOR[s.condition] || '#94a3b8'
            return (
              <button
                key={s.state}
                type="button"
                onClick={() => setSelectedState(s.state)}
                className="press flex items-center gap-3.5 rounded-2xl border border-border bg-surface/90 p-4 text-left backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-stage text-xl">
                  {s.emoji || COND_EMOJI[s.condition] || '🌡️'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-body-sm font-medium text-foreground">{s.state}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span
                      className="rounded-full border px-2 py-0.5 font-mono text-[10px]"
                      style={{ borderColor: `${color}55`, color }}
                    >
                      {s.condition}
                    </span>
                    {s.usAqi != null ? (
                      <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${aqiBadgeClass(s.usAqi)}`}>
                        AQI {s.usAqi}
                      </span>
                    ) : null}
                    <span className="font-mono text-micro text-muted-foreground tabular-nums">
                      {s.humidity}% · {s.wind}km/h
                    </span>
                  </div>
                  <div className="mt-1 truncate text-caption text-muted-foreground">{s.news}</div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-display text-xl font-medium text-foreground tabular-nums">
                    {s.temp}°C
                  </div>
                  <div className="font-mono text-[10px] text-muted-foreground">Details →</div>
                </div>
              </button>
            )
          })}
          {filtered.length === 0 ? (
            <div className="col-span-full py-12 text-center font-mono text-caption text-muted-foreground">
              No states match your search
            </div>
          ) : null}
        </div>
      )}
    </section>
  )
}

function StatMini({ label, value, unit }) {
  return (
    <div className="flex-1 rounded-xl border border-border/80 bg-background/60 px-2 py-2.5 text-center backdrop-blur-sm">
      <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-mono text-body font-semibold text-foreground tabular-nums">
        {value}
        <span className="text-micro font-normal text-muted-foreground">{unit}</span>
      </div>
    </div>
  )
}

function WeatherFly({ lat, lon, activeCity }) {
  const map = useMap()
  const reduced = useStore(s => s.reducedMotion === 'reduce')
  useEffect(() => {
    if (activeCity === 'delhi' && lat === 28.6139) {
      map.setView([22.6, 82.8], 4.5)
      return
    }
    if (lat && lon) {
      map.flyTo([lat, lon], 5.6, { duration: 0.65, animate: !reduced && !matchMedia('(prefers-reduced-motion: reduce)').matches })
    }
  }, [map, lat, lon, activeCity, reduced])
  return null
}

function makeTempPin(temp, usAqi, isSelected = false) {
  const aqiBg =
    usAqi == null ? '#3b82f6' : usAqi <= 50 ? '#16a34a' : usAqi <= 100 ? '#d97706' : '#dc2626'
  return L.divIcon({
    className: '',
    iconSize: [54, 24],
    iconAnchor: [27, 12],
    html: `<div style="display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;background:${isSelected ? '#0b0b0c' : 'rgba(255,255,255,0.92)'};color:${isSelected ? '#ffffff' : '#0b0b0c'};border:1.5px solid ${aqiBg};font:600 11px/1.2 'Geist Mono',monospace;box-shadow:0 2px 6px rgba(0,0,0,0.22);white-space:nowrap;"><span>${temp}°</span><span style="width:6px;height:6px;border-radius:999px;background:${aqiBg};display:inline-block;"></span></div>`,
  })
}

function WeatherMap({ activeCity, apiCoords, statesData = [], isDark = false, onSelectCity }) {
  const [mapMode, setMapMode] = useState('temp')
  const cityObj = CITIES.find((c) => c.key === activeCity)
  const coords = {
    lat: apiCoords?.lat || cityObj?.pos[0] || 22.6,
    lon: apiCoords?.lon || cityObj?.pos[1] || 80.5,
    zoom: 5.5,
  }

  const { data: indiaStatesGeo } = useQuery({
    queryKey: ['india-states-geojson'],
    queryFn: () => fetch('/india-states.geojson').then((r) => (r.ok ? r.json() : null)),
    staleTime: Infinity,
  })

  const stateWxByKey = useMemo(() => {
    const m = {}
    for (const s of statesData) m[normalizeStateName(s.state).toLowerCase()] = s
    return m
  }, [statesData])

  return (
    <div className="rounded-[28px] bg-stage p-2.5 sm:p-3 flex-1 flex flex-col">
      <div className="flex min-h-[420px] w-full flex-1 flex-col overflow-hidden rounded-[22px] border border-border bg-surface lg:min-h-[680px]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <span className="font-mono text-micro uppercase tracking-[0.08em] text-foreground">
            {mapMode === 'windy'
              ? 'Windy ECMWF Radar'
              : mapMode === 'aqi'
                ? 'India Air Quality (US AQI)'
                : 'India Live Temperature Map'}
          </span>
          <div className="inline-flex rounded-full border border-border bg-stage p-0.5 font-mono text-[10px]">
            {[
              ['temp', 'Temperature'],
              ['aqi', 'Air Quality'],
              ['windy', 'Windy Radar'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMapMode(id)}
                className={`rounded-full px-2.5 py-0.5 transition-colors ${
                  mapMode === id
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {mapMode === 'windy' ? (
          <div className="flex-1 bg-stage">
            <iframe
              width="100%"
              height="100%"
              src={`https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=%C2%B0C&metricWind=km%2Fh&zoom=${Math.round(coords.zoom)}&overlay=wind&product=ecmwf&level=surface&lat=${coords.lat}&lon=${coords.lon}&detailLat=${coords.lat}&detailLon=${coords.lon}&detail=true&marker=true`}
              title="Interactive Weather Map"
              className="block size-full min-h-[380px] border-0 lg:min-h-[630px]"
            />
          </div>
        ) : (
          <div className="relative min-h-[380px] flex-1 lg:min-h-[630px]">
            <MapContainer
              center={[22.6, 82.8]}
              zoom={4.5}
              zoomSnap={0.25}
              style={{ height: '100%', width: '100%', minHeight: 380 }}
              minZoom={4}
              maxZoom={10}
              attributionControl
              scrollWheelZoom={false}
            >
              <WeatherFly lat={coords.lat} lon={coords.lon} activeCity={activeCity} />
              <TileLayer
                zIndex={1} attribution="Esri"
                url={
                  isDark
                    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
                    : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
                }
              />
              <Pane name="wx-labels" style={{ zIndex: 420, pointerEvents: 'none' }}>
                <TileLayer
                  url={
                    isDark
                      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
                      : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
                  }
                />
              </Pane>
              {indiaStatesGeo ? (
                <GeoJSON
                  key={`wx-geo-${isDark ? 'd' : 'l'}-${mapMode}-${statesData.length}`}
                  data={indiaStatesGeo}
                  style={(feature) => {
                    const key = normalizeStateName(feature?.properties?.name || '').toLowerCase()
                    const st = stateWxByKey[key]
                    const fill = mapMode === 'aqi' ? aqiFillColor(st?.usAqi) : tempFillColor(st?.temp)
                    return {
                      fillColor: fill,
                      fillOpacity: st ? 0.34 : 0.08,
                      color: isDark ? '#475569' : '#64748b',
                      weight: 0.9,
                    }
                  }}
                  onEachFeature={(feature, layer) => {
                    const name = normalizeStateName(feature?.properties?.name || '')
                    const st = stateWxByKey[name.toLowerCase()]
                    if (name) {
                      const tip = st
                        ? `${name} · ${st.emoji} ${st.temp}°C${st.usAqi != null ? ` · AQI ${st.usAqi}` : ''}`
                        : name
                      layer.bindTooltip(tip, { sticky: true, direction: 'top' })
                      layer.on({
                        click: () => {
                          if (st?.capital) onSelectCity?.(st.capital)
                        },
                      })
                    }
                  }}
                />
              ) : null}
              {statesData.filter(s => Number.isFinite(s.lat) && Number.isFinite(s.lon)).map((s) => (
                <Marker
                  key={s.state}
                  position={[s.lat, s.lon]}
                  icon={makeTempPin(
                    s.temp,
                    s.usAqi,
                    Math.abs(s.lat - coords.lat) < 0.35 && Math.abs(s.lon - coords.lon) < 0.35
                  )}
                  eventHandlers={{
                    click: () => onSelectCity?.(s.capital || s.state),
                  }}
                >
                  <Popup>
                    <div className="min-w-[160px] font-sans">
                      <div className="text-caption font-semibold">
                        {s.capital} ({s.state})
                      </div>
                      <div className="mt-1 font-mono text-micro">
                        {s.emoji} {s.temp}°C · {s.condition}
                      </div>
                      {s.usAqi != null ? (
                        <div className="mt-0.5 font-mono text-micro text-muted-foreground">
                          US AQI: {s.usAqi} ({s.aqiLabel}) · PM2.5 {s.pm25}
                        </div>
                      ) : null}
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Weather() {
  const [city, setCity] = useState('delhi')
  const [customCoords, setCustomCoords] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [locating, setLocating] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const { theme, homeState } = useStore()
  const isDark = theme === 'dark'

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const selectNamedCity = (name) => {
    setCustomCoords(null)
    setCity(String(name).trim().toLowerCase())
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      selectNamedCity(searchQuery)
      setSearchQuery('')
    }
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude, label: 'My Location (GPS)' })
        setLocating(false)
      },
      () => setLocating(false),
      { timeout: 6000 }
    )
  }

  const { data, isLoading } = useQuery({
    queryKey: customCoords ? ['weather-coords', customCoords.lat.toFixed(2), customCoords.lon.toFixed(2)] : ['weather', city],
    queryFn: () =>
      customCoords
        ? fetchWeatherByCoords(customCoords.lat, customCoords.lon, customCoords.label)
        : fetchWeather(city),
    staleTime: 10 * 60 * 1000,
  })

  const { data: batchStatesWeather } = useQuery({
    queryKey: ['all-states-weather'],
    queryFn: fetchAllStatesWeather,
    staleTime: 15 * 60 * 1000,
  })

  const tempRange = data?.daily?.length
    ? Math.max(10, Math.max(...data.daily.map((d) => d.max)) - Math.min(...data.daily.map((d) => d.min)))
    : 20

  const weatherCode = data?.current?.code ?? 0
  const stageGradient = [0, 1].includes(weatherCode)
    ? 'from-amber-400/80 via-orange-500/75 to-amber-800/85 dark:from-amber-500/75 dark:via-orange-700/80 dark:to-stone-950'
    : [2, 3, 45, 48].includes(weatherCode)
      ? 'from-slate-400/80 via-slate-500/80 to-slate-700/90 dark:from-slate-700 dark:via-slate-800 dark:to-slate-950'
      : 'from-sky-500/80 via-blue-600/80 to-indigo-800/90 dark:from-sky-800 dark:via-blue-900 dark:to-slate-950'

  const advisories = computeAdvisories(data?.current, data?.daily?.[0])

  const toggleListenWeather = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !data) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    window.speechSynthesis.cancel()
    const msg = `${data.city} weather update: ${data.current.temp} degrees Celsius, feels like ${data.current.feelsLike}. ${data.current.label}. Humidity ${data.current.humidity} percent, wind ${data.current.wind} kilometers per hour. ${data.current.usAqi != null ? `US Air Quality Index is ${data.current.usAqi}, rated ${data.current.aqiLabel}.` : ''}`
    const utter = new SpeechSynthesisUtterance(msg)
    utter.lang = 'en-IN'
    utter.onend = () => setSpeaking(false)
    utter.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utter)
  }

  return (
    <div className="min-w-0">
      <div className="edition-mast">
        <EditionLandscape scene="/weather" format="strip" weather={data?.current} />
        <div className="edition-heading">
          <h1 className="edition-title">Weather across India</h1>
          <p aria-live="polite">{data?.current ? [data.city, data.current.label, data.current.temp + '°C'].filter(Boolean).join(' · ') : 'Local forecasts and regional bulletins.'}</p>
        </div>
      </div>
      <div className="sticky top-16 z-20 border-b border-rail bg-background/85 backdrop-blur-md">
        <div className="flex min-w-0 flex-col gap-2.5 px-4 py-3 sm:px-8 md:flex-row md:items-center">
          <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {homeState ? (
              <button
                type="button"
                onClick={() => selectNamedCity(homeState)}
                className={`press shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-caption font-medium transition-colors ${
                  !customCoords && city === homeState.toLowerCase()
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border-strong bg-stage text-foreground hover:border-foreground'
                }`}
              >
                ★ {homeState}
              </button>
            ) : null}
            {CITIES.map((c) => {
              const active = !customCoords && city === c.key
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => selectNamedCity(c.key)}
                  className={`press shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-caption font-medium transition-colors ${
                    active
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-surface text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {c.label}
                </button>
              )
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={useMyLocation}
              disabled={locating}
              className={`press h-9 rounded-full border px-3 font-mono text-[11px] transition-colors ${
                customCoords
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-surface text-foreground hover:border-foreground/40'
              }`}
            >
              {locating ? 'Locating…' : 'Use GPS'}
            </button>
            <form onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Search any city…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 w-full rounded-full border border-border bg-surface px-3.5 text-caption text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none md:w-44"
              />
            </form>
          </div>
        </div>
      </div>

      <div className="page">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
            <div className="skeleton h-[420px] rounded-2xl" />
            <div className="skeleton h-[420px] rounded-2xl" />
          </div>
        ) : data ? (
          <div className="grid min-w-0 grid-cols-1 items-stretch gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-5">
              {/* Liquid Glass Current Weather Card */}
              <div className={`relative overflow-hidden rounded-[28px] bg-gradient-to-br ${stageGradient} p-4`}>
                <AshokaChakraMotif spin={false} className="pointer-events-none absolute -top-12 -right-12 size-44 text-white opacity-10" />
                <GlassCard
                  variant="clear"
                  tint={0.78}
                  optics={NO_BEND_OPTICS}
                  className="p-5 text-center text-foreground"
                >
                  <div className="mb-1 text-5xl leading-none">{data.current.emoji}</div>
                  <div className="mt-2 font-display text-6xl leading-none tracking-tight text-foreground tabular-nums">
                    <NumberFlow value={data.current.temp} suffix="°C" />
                  </div>
                  <div className="mt-2 text-body font-medium text-foreground">{data.city}</div>
                  <div className="mt-0.5 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                    {data.current.label}
                  </div>
                  <div className="mt-5 flex gap-2">
                    <StatMini label="Feels" value={data.current.feelsLike} unit="°C" />
                    <StatMini label="Humid" value={data.current.humidity} unit="%" />
                    <StatMini label="Wind" value={data.current.wind} unit="km/h" />
                    {data.current.usAqi != null ? (
                      <StatMini label="US AQI" value={data.current.usAqi} unit="" />
                    ) : null}
                  </div>
                  {(data.current.sunrise || data.current.usAqi != null) ? (
                    <div className="mt-4 space-y-2.5 rounded-2xl border border-border/70 bg-background/55 p-3 text-left">
                      {data.current.usAqi != null ? (() => {
                        const aqiVal = Number(data.current.usAqi)
                        const aqiPos = Math.min(97, Math.max(3, (aqiVal / 300) * 100))
                        return (
                          <div aria-label={`Air quality index ${aqiVal}, ${data.current.aqiLabel}`}>
                            <div className="mb-1 flex items-center justify-between font-mono text-[10px]">
                              <span className="uppercase tracking-[0.06em] text-muted-foreground">Spectral AQI</span>
                              <span className="font-semibold text-foreground tabular-nums">
                                {aqiVal} · {data.current.aqiLabel}
                              </span>
                            </div>
                            <div className="relative h-2 w-full overflow-hidden rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 via-orange-500 to-rose-600">
                              <span
                                className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-foreground shadow-sm"
                                style={{ left: `${aqiPos}%` }}
                              />
                            </div>
                          </div>
                        )
                      })() : null}
                      {data.current.sunrise ? (() => {
                        const nowIst = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false })
                        const toMin = (str) => {
                          const [hh, mm] = String(str || '').split(':').map(Number)
                          return Number.isFinite(hh) ? hh * 60 + (mm || 0) : 360
                        }
                        const startMin = toMin(data.current.sunrise)
                        const endMin = Math.max(startMin + 60, toMin(data.current.sunset || '18:15'))
                        const t = Math.min(1, Math.max(0, (toMin(nowIst) - startMin) / (endMin - startMin)))
                        const cx = (1 - t) * (1 - t) * 14 + 2 * (1 - t) * t * 110 + t * t * 206
                        const cy = (1 - t) * (1 - t) * 44 + 2 * (1 - t) * t * 6 + t * t * 44
                        const isDay = t > 0 && t < 1
                        return (
                          <div>
                            <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                              <span className="inline-flex items-center gap-1"><TricolorTriad /> Solar Arc (IST)</span>
                              <span>{isDay ? 'Daylight' : 'Night phase'}</span>
                            </div>
                            <svg viewBox="0 0 220 52" className="mt-1 h-10 w-full overflow-visible" aria-hidden="true">
                              <line x1="10" y1="44" x2="210" y2="44" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
                              <path d="M 14 44 Q 110 6 206 44" fill="none" stroke="currentColor" strokeOpacity="0.32" strokeDasharray="3 3" strokeWidth="1.2" />
                              <circle cx={cx} cy={cy} r="6.5" fill={isDay ? '#f59e0b' : '#818cf8'} opacity="0.26" />
                              <circle cx={cx} cy={cy} r="3.6" fill={isDay ? '#f59e0b' : '#818cf8'} />
                            </svg>
                            <div className="flex justify-between font-mono text-[10px] text-muted-foreground tabular-nums">
                              <span>↑ {data.current.sunrise}</span>
                              <span>↓ {data.current.sunset}</span>
                            </div>
                          </div>
                        )
                      })() : null}
                    </div>
                  ) : null}
                  {data.current.pm25 != null || data.current.uvMax != null ? (
                    <div className="mt-2.5 flex flex-wrap justify-center gap-3 font-mono text-[10px] text-muted-foreground">
                      {data.current.pm25 != null ? <span>PM2.5 {data.current.pm25} µg/m³</span> : null}
                      {data.current.uvMax != null ? <span>UV Index {data.current.uvMax}</span> : null}
                    </div>
                  ) : null}
                  <div className="mt-4 flex justify-center gap-2 border-t border-border/60 pt-3">
                    <button
                      type="button"
                      onClick={toggleListenWeather}
                      className="press rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-[10px] text-foreground hover:border-foreground/40"
                    >
                      {speaking ? 'Stop Audio' : 'Listen Brief'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        window.dispatchEvent(
                          new CustomEvent('bm-ask-ai', {
                            detail: {
                              prompt: `Give a crisp practical weather & health advisory for ${data.city} right now (${data.current.temp}°C, ${data.current.label}, Humidity ${data.current.humidity}%, US AQI ${data.current.usAqi ?? 'N/A'}).`,
                            },
                          })
                        )
                      }
                      className="press rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-[10px] text-foreground hover:border-foreground/40"
                    >
                      Ask Bharat AI
                    </button>
                  </div>
                </GlassCard>
              </div>

              {/* Health & Travel Guidance */}
              {advisories.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {advisories.map((adv) => (
                    <div key={adv.title} className={`rounded-2xl border px-4 py-3 ${adv.tone}`}>
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
                        {adv.title}
                      </div>
                      <div className="mt-0.5 text-caption text-foreground">{adv.desc}</div>
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Next 24h Hourly Timeline */}
              {data.hourly?.length > 0 ? (
                <div className="rounded-2xl border border-border bg-surface p-4">
                  <div className="mb-2.5 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                    Next 24 Hours
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {data.hourly.filter((_, idx) => idx % 2 === 0).slice(0, 12).map((hr, idx) => (
                      <div
                        key={hr.time || idx}
                        className="flex shrink-0 flex-col items-center gap-1 rounded-xl border border-border bg-background/60 px-2.5 py-2 font-mono text-micro tabular-nums"
                      >
                        <span className="text-[10px] text-muted-foreground">{hr.time}</span>
                        <span className="text-base">{hr.emoji}</span>
                        <span className="font-semibold text-foreground">{hr.temp}°</span>
                        {hr.precip > 0 ? (
                          <span className="text-[9px] text-sky-600 dark:text-sky-400">{hr.precip}%</span>
                        ) : (
                          <span className="text-[9px] text-muted-foreground/60">—</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* 7-Day Trend */}
              <div className="flex flex-1 flex-col rounded-2xl border border-border bg-surface p-5">
                <div className="mb-3 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  7-Day Temperature Trend
                </div>

                <div className="mb-4 h-24 w-full">
                  <ResponsiveContainer>
                    <AreaChart data={data.daily}>
                      <defs>
                        <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <RTooltip
                        contentStyle={{
                          background: isDark ? '#121315' : '#ffffff',
                          border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.12)',
                          borderRadius: 8,
                          padding: '4px 8px',
                          fontSize: 12,
                        }}
                        labelStyle={{ display: 'none' }}
                      />
                      <Area
                        type="monotone"
                        dataKey="max"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        fill="url(#colorTemp)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex flex-col gap-2">
                  {(data.daily || []).map((day, i) => {
                    const minAll = Math.min(...data.daily.map((d) => d.min))
                    const pctWidth = Math.min(100, Math.max(20, ((day.max - minAll) / tempRange) * 100))
                    return (
                      <div
                        key={day.date || i}
                        className="flex items-center gap-2.5 rounded-xl border border-border bg-background/60 px-3 py-2"
                      >
                        <span className="w-9 shrink-0 font-mono text-micro text-muted-foreground">
                          {i === 0
                            ? 'Today'
                            : new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                        </span>
                        <span className="shrink-0 text-base">{day.emoji}</span>
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <span className="min-w-7 font-mono text-caption font-medium text-foreground tabular-nums">
                            {day.max}°
                          </span>
                          <div className="h-1 flex-1 overflow-hidden rounded-full bg-border">
                            <div
                              className="h-full rounded-full bg-foreground"
                              style={{ width: `${pctWidth}%` }}
                            />
                          </div>
                          <span className="min-w-7 text-right font-mono text-caption text-muted-foreground tabular-nums">
                            {day.min}°
                          </span>
                        </div>
                        {day.precip > 0 ? (
                          <span className="shrink-0 font-mono text-micro text-sky-600 dark:text-sky-400 tabular-nums">
                            {day.precip}%
                          </span>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <WeatherMap
              activeCity={city}
              apiCoords={{ lat: data?.lat, lon: data?.lon }}
              statesData={batchStatesWeather?.states || []}
              isDark={isDark}
              onSelectCity={selectNamedCity}
            />
          </div>
        ) : null}

        <KhadiTricolorBar className="mt-10 rounded-full opacity-70" />
        <StateWeatherNews stateList={batchStatesWeather?.states || []} onInspectCity={selectNamedCity} />
      </div>
    </div>
  )
}
