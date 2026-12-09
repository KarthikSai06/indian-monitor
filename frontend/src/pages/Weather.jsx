import NumberFlow from '@number-flow/react'
import { useQuery } from '@tanstack/react-query'
import L from 'leaflet'
import { useEffect, useMemo, useState } from 'react'
import { GeoJSON, MapContainer, Marker, Pane, Popup, TileLayer, useMap } from 'react-leaflet'
import { Area, AreaChart, ResponsiveContainer, Tooltip as RTooltip } from 'recharts'
import { GlassCard } from '../components/liquid-glass/glass-card'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { fetchAllStatesWeather, fetchWeather } from '../lib/api'
import useStore from '../store/useStore'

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

const INDIA_STATES = [
  { state: 'Andhra Pradesh', region: 'South', condition: 'Light Rain', temp: 27, humidity: 72, wind: 18, news: 'Light showers continue across coastal AP; Visakhapatnam receives 12mm in 24hrs. IMD warns of rough sea conditions.' },
  { state: 'Arunachal Pradesh', region: 'Northeast', condition: 'Heavy Rain', temp: 18, humidity: 90, wind: 14, news: 'Heavy rainfall triggers landslides near Tawang. Rivers in spate; NDRF teams deployed in 3 districts.' },
  { state: 'Assam', region: 'Northeast', condition: 'Thunderstorm', temp: 24, humidity: 85, wind: 22, news: 'Pre-monsoon thunderstorms lash Guwahati; orange alert issued for Brahmaputra valley districts.' },
  { state: 'Bihar', region: 'East', condition: 'Heatwave', temp: 40, humidity: 35, wind: 10, news: 'Severe heatwave grips Patna; temperature touches 42°C. Schools shut in 12 districts; government advisory issued.' },
  { state: 'Chhattisgarh', region: 'Central', condition: 'Partly Cloudy', temp: 32, humidity: 50, wind: 12, news: 'Comfortable weather in Raipur. Moderate temps expected through weekend; mild showers possible by Sunday.' },
  { state: 'Goa', region: 'West', condition: 'Clear', temp: 29, humidity: 78, wind: 16, news: 'Clear skies over Panaji with pleasant sea breeze. Excellent beach weather; UV index moderate at noon.' },
  { state: 'Gujarat', region: 'West', condition: 'Sunny', temp: 35, humidity: 30, wind: 20, news: 'Sunny and hot across Gujarat. Ahmedabad records 37°C; heat advisory for elderly and outdoor workers.' },
  { state: 'Haryana', region: 'North', condition: 'Foggy', temp: 21, humidity: 80, wind: 6, news: 'Dense fog blankets NH-48 near Gurugram; 200+ flights delayed. IMD predicts clearing by afternoon.' },
  { state: 'Himachal Pradesh', region: 'North', condition: 'Snowfall', temp: 2, humidity: 88, wind: 30, news: 'Fresh snowfall in Manali and Rohtang; Shimla receives 8cm. Tourists advised to avoid Rohtang Pass.' },
  { state: 'Jharkhand', region: 'East', condition: 'Heatwave', temp: 41, humidity: 28, wind: 8, news: 'Ranchi sizzles at 41°C; hottest April in 15 years. Water crisis feared in Hazaribagh and Dhanbad.' },
  { state: 'Karnataka', region: 'South', condition: 'Heavy Rain', temp: 22, humidity: 88, wind: 24, news: 'Bengaluru drenched by heavy overnight rain; 65mm in 12 hours. Waterlogging in Koramangala and BTM Layout.' },
  { state: 'Kerala', region: 'South', condition: 'Thunderstorm', temp: 28, humidity: 92, wind: 28, news: 'Red alert in Wayanad and Idukki; landslide risk high. IMD warns of extremely heavy rainfall for next 48 hours.' },
  { state: 'Madhya Pradesh', region: 'Central', condition: 'Sunny', temp: 38, humidity: 25, wind: 15, news: 'Bhopal records hottest day of the season at 40°C. Dust storms expected in evening; residents advised to stay indoors.' },
  { state: 'Maharashtra', region: 'West', condition: 'Light Rain', temp: 26, humidity: 70, wind: 20, news: 'Light showers bring relief to Mumbai; Pune sees pleasant 22°C. Pre-monsoon activity picking up along western ghats.' },
  { state: 'Manipur', region: 'Northeast', condition: 'Drizzle', temp: 20, humidity: 80, wind: 10, news: 'Intermittent drizzle in Imphal; hill districts receive moderate rainfall. Iril river rising near Thoubal.' },
  { state: 'Meghalaya', region: 'Northeast', condition: 'Heavy Rain', temp: 17, humidity: 95, wind: 18, news: 'Cherrapunji receives 312mm in 24hrs; among highest India-wide this year. Sohra circuit roads partially blocked.' },
  { state: 'Mizoram', region: 'Northeast', condition: 'Cloudy', temp: 22, humidity: 82, wind: 12, news: 'Overcast skies over Aizawl; light to moderate rain expected through evening. Visibility good at Lengpui airport.' },
  { state: 'Nagaland', region: 'Northeast', condition: 'Partly Cloudy', temp: 19, humidity: 75, wind: 8, news: 'Comfortable weather in Kohima. Partly cloudy skies; mild temperatures making it a pleasant spring day.' },
  { state: 'Odisha', region: 'East', condition: 'Cyclone Alert', temp: 30, humidity: 85, wind: 45, news: 'Cyclone warning for coastal districts; ODRAF teams on standby. Ports at Paradip and Gopalpur closed.' },
  { state: 'Punjab', region: 'North', condition: 'Sunny', temp: 33, humidity: 38, wind: 18, news: 'Warm and sunny in Amritsar and Ludhiana. Northwest winds provide slight relief; comfortable evenings expected.' },
  { state: 'Rajasthan', region: 'West', condition: 'Heatwave', temp: 44, humidity: 12, wind: 25, news: 'Extreme heatwave continues in Barmer; 46°C recorded. Dust storm warning for western Rajasthan; NDMA alert issued.' },
  { state: 'Sikkim', region: 'Northeast', condition: 'Snowfall', temp: -2, humidity: 79, wind: 35, news: 'Fresh snowfall at Nathula and Gangtok outskirts; 15cm accumulation. Kalimpong road blocked near 10th mile.' },
  { state: 'Tamil Nadu', region: 'South', condition: 'Partly Cloudy', temp: 31, humidity: 68, wind: 16, news: 'Partly cloudy in Chennai; sea breeze keeps temps moderate. IMD forecasts light rain for Nilgiris this weekend.' },
  { state: 'Telangana', region: 'South', condition: 'Thunderstorm', temp: 33, humidity: 62, wind: 30, news: 'Severe thunderstorm with hail hits Hyderabad; 80mm in 4 hours. Power outages in Secunderabad and Banjara Hills.' },
  { state: 'Tripura', region: 'Northeast', condition: 'Light Rain', temp: 25, humidity: 80, wind: 12, news: 'Light rain in Agartala; humidity high but temperatures pleasant. No disruptions to road or rail services.' },
  { state: 'Uttar Pradesh', region: 'North', condition: 'Foggy', temp: 22, humidity: 75, wind: 7, news: 'Morning fog in Lucknow and Kanpur; visibilty down to 50m on Yamuna Expressway. Advisory for morning commuters.' },
  { state: 'Uttarakhand', region: 'North', condition: 'Snowfall', temp: 0, humidity: 85, wind: 28, news: 'Kedarnath and Badrinath receive fresh snow; Char Dham Yatra route to open next week after clearance.' },
  { state: 'West Bengal', region: 'East', condition: 'Thunderstorm', temp: 29, humidity: 82, wind: 35, news: "Nor'wester storm lashes Kolkata; 70km/h winds uproot trees in Salt Lake. Yellow alert for next 24 hours." },
]

const REGIONS = ['All', 'North', 'South', 'East', 'West', 'Central', 'Northeast']

function aqiBadgeClass(aqi) {
  if (aqi == null) return 'border-border text-muted-foreground'
  if (aqi <= 50) return 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
  if (aqi <= 100) return 'border-amber-500/40 text-amber-600 dark:text-amber-400'
  return 'border-red-500/40 text-red-600 dark:text-red-400'
}

function StateDetailCard({ s, onBack }) {
  const color = COND_COLOR[s.condition] || '#94a3b8'
  const emoji = COND_EMOJI[s.condition] || '🌡️'
  const severe = ['Cyclone Alert', 'Thunderstorm', 'Heavy Rain', 'Heatwave', 'Snowfall'].includes(
    s.condition,
  )

  return (
    <div className="overflow-hidden rounded-[24px] border border-border bg-surface">
      <div className="flex flex-wrap items-start gap-5 border-b border-border bg-stage/60 p-6 sm:p-7">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-border bg-surface text-3xl">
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
            {s.region} India · Regional Bulletin
          </div>
          <div className="font-display text-5xl font-medium leading-none tracking-tight text-foreground tabular-nums">
            <NumberFlow value={s.temp} suffix="°C" />
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={onBack}>
          ← All states
        </Button>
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
                  ? 'text-red-600 dark:text-red-400'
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

        <div
          className={`rounded-xl border p-4 ${
            severe
              ? 'border-red-500/30 bg-red-500/8'
              : 'border-border bg-stage/50'
          }`}
        >
          <div
            className={`mb-1 font-mono text-micro font-semibold uppercase tracking-[0.08em] ${
              severe ? 'text-red-600 dark:text-red-400' : 'text-foreground'
            }`}
          >
            IMD Advisory
          </div>
          <p className="text-caption leading-relaxed text-muted-foreground">
            {['Cyclone Alert', 'Thunderstorm', 'Heavy Rain'].includes(s.condition)
              ? 'Citizens advised to remain indoors. Avoid coastal belts and low-lying stretches.'
              : s.condition === 'Heatwave'
                ? 'Stay hydrated and avoid direct sun between 12:00 and 16:00 local time.'
                : s.condition === 'Snowfall'
                  ? 'Check highway advisories before travel across high mountain passes.'
                  : 'Conditions remain stable across reporting districts. No special advisory active.'}
          </p>
        </div>
      </div>
    </div>
  )
}

function StateWeatherNews() {
  const [selectedState, setSelectedState] = useState(null)
  const [selectedRegion, setSelectedRegion] = useState('All')
  const [searchText, setSearchText] = useState('')

  const { data: batchWeather } = useQuery({
    queryKey: ['all-states-weather'],
    queryFn: fetchAllStatesWeather,
    staleTime: 15 * 60 * 1000,
    retry: 1,
  })

  const stateList = useMemo(
    () => (batchWeather?.states?.length ? batchWeather.states : INDIA_STATES),
    [batchWeather]
  )

  const stateData = selectedState ? stateList.find((s) => s.state === selectedState) : null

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

  const handleSelectState = (stateName) => {
    setSelectedState(stateName)
    setSearchText('')
  }

  return (
    <section className="mt-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[clamp(1.25rem,1.05rem+0.9vw,1.625rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
            India State Weather Monitor
          </h2>
          <p className="mt-1 text-body-sm text-muted-foreground">
            Select any state or union territory to inspect regional conditions and alerts.
          </p>
        </div>
        {selectedState ? (
          <Button variant="outline" size="sm" onClick={() => setSelectedState(null)}>
            ← All states
          </Button>
        ) : null}
      </div>

      <div className="mb-5 rounded-2xl border border-border bg-surface p-4">
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            placeholder="Search state or condition…"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value)
              setSelectedState(null)
            }}
            className="h-9 w-full rounded-full border border-border bg-background px-3.5 text-caption text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:w-56"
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
                  className={`rounded-full border px-3 py-1 text-micro font-medium transition-colors ${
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

        <div className="flex min-w-0 gap-1.5 overflow-x-auto pb-1">
          {stateList.map((s) => {
            const isActive = selectedState === s.state
            return (
              <button
                key={s.state}
                type="button"
                onClick={() => handleSelectState(s.state)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-micro font-medium transition-colors ${
                  isActive
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                {s.state}
              </button>
            )
          })}
        </div>
      </div>

      {stateData ? (
        <StateDetailCard s={stateData} onBack={() => setSelectedState(null)} />
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const color = COND_COLOR[s.condition] || '#94a3b8'
            return (
              <button
                key={s.state}
                type="button"
                onClick={() => handleSelectState(s.state)}
                className="flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 text-left transition-colors hover:border-foreground/30 hover:bg-accent/45"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-stage text-xl">
                  {COND_EMOJI[s.condition] || '🌡️'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-body-sm font-medium text-foreground">{s.state}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span
                      className="rounded-full border px-2 py-0.5 font-mono text-[10px]"
                      style={{
                        borderColor: `${color}55`,
                        color,
                      }}
                    >
                      {s.condition}
                    </span>
                    {s.usAqi != null ? (
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${aqiBadgeClass(s.usAqi)}`}
                      >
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

function StatMini({ label, value, unit }) {
  return (
    <div className="flex-1 rounded-xl border border-border/80 bg-background/55 px-2 py-2.5 text-center backdrop-blur-sm">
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
  useEffect(() => {
    if (activeCity === 'delhi' && lat === 28.6139) {
      map.setView([22.6, 82.8], 4.5)
      return
    }
    if (lat && lon) {
      map.flyTo([lat, lon], 5.6, { duration: 0.65 })
    }
  }, [map, lat, lon, activeCity])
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
  const [mapMode, setMapMode] = useState('native')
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

  return (
    <div className="flex min-h-[420px] w-full flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-surface lg:min-h-[680px]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <span className="font-mono text-micro uppercase tracking-[0.08em] text-foreground">
          {mapMode === 'native' ? 'Live India Temp & AQI Map' : 'Windy ECMWF Radar'}
        </span>
        <div className="inline-flex rounded-full border border-border bg-stage p-0.5 font-mono text-[10px]">
          <button
            type="button"
            onClick={() => setMapMode('native')}
            className={`rounded-full px-2.5 py-0.5 transition-colors ${
              mapMode === 'native'
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Temp &amp; AQI
          </button>
          <button
            type="button"
            onClick={() => setMapMode('windy')}
            className={`rounded-full px-2.5 py-0.5 transition-colors ${
              mapMode === 'windy'
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Windy Radar
          </button>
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
            attributionControl={false}
            whenReady={(m) => setTimeout(() => m.target.invalidateSize(), 100)}
          >
            <WeatherFly lat={coords.lat} lon={coords.lon} activeCity={activeCity} />
            <TileLayer
              zIndex={1}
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
                key={`wx-geo-${isDark ? 'd' : 'l'}`}
                data={indiaStatesGeo}
                interactive={false}
                style={{
                  fillColor: isDark ? '#38bdf8' : '#0284c7',
                  fillOpacity: 0.05,
                  color: isDark ? '#64748b' : '#475569',
                  weight: 1,
                }}
              />
            ) : null}
            {statesData.map((s) => (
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
  )
}

export default function Weather() {
  const [city, setCity] = useState('delhi')
  const [searchQuery, setSearchQuery] = useState('')
  const { theme } = useStore()
  const isDark = theme === 'dark'

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      setCity(searchQuery.trim().toLowerCase())
      setSearchQuery('')
    }
  }

  const { data, isLoading } = useQuery({
    queryKey: ['weather', city],
    queryFn: () => fetchWeather(city),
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
    ? 'from-amber-500/80 via-orange-600/80 to-stone-900'
    : [2, 3, 45, 48].includes(weatherCode)
      ? 'from-slate-600 via-slate-700 to-slate-900'
      : 'from-sky-700 via-blue-800 to-slate-950'

  return (
    <div className="min-w-0">
      <div className="sticky top-16 z-20 border-b border-rail bg-background/85 backdrop-blur-md">
        <div className="flex min-w-0 flex-col gap-2.5 px-4 py-3 sm:px-8 md:flex-row md:items-center">
          <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {CITIES.map((c) => {
              const active = city === c.key
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCity(c.key)}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-caption font-medium transition-colors ${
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

          <form onSubmit={handleSearch} className="shrink-0">
            <input
              type="text"
              placeholder="Search any city…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-full rounded-full border border-border bg-surface px-3.5 text-caption text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none md:w-48"
            />
          </form>
        </div>
      </div>

      <div className="page">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
            <div className="skeleton h-[380px] rounded-2xl" />
            <div className="skeleton h-[380px] rounded-2xl" />
          </div>
        ) : data ? (
          <div className="grid min-w-0 grid-cols-1 items-stretch gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-5">
              <div className={`rounded-[28px] bg-gradient-to-br ${stageGradient} p-4`}>
                <GlassCard
                  variant="clear"
                  tint={0.78}
                  optics={{ frostMix: 0.96, bendDepth: 0.15 }}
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
                  {(data.current.sunrise || data.current.pm25 != null) ? (
                    <div className="mt-2.5 flex flex-wrap justify-center gap-3 font-mono text-[10px] text-muted-foreground">
                      {data.current.pm25 != null ? <span>PM2.5 {data.current.pm25} µg/m³ ({data.current.aqiLabel})</span> : null}
                      {data.current.uvMax != null ? <span>UV {data.current.uvMax}</span> : null}
                      {data.current.sunrise ? <span>☀ {data.current.sunrise}–{data.current.sunset}</span> : null}
                    </div>
                  ) : null}
                </GlassCard>
              </div>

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
              onSelectCity={(c) => setCity(String(c).toLowerCase())}
            />
          </div>
        ) : null}

        <StateWeatherNews />
      </div>
    </div>
  )
}
