import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import L from 'leaflet'
import { CircleMarker, GeoJSON, MapContainer, Marker, Pane, Popup, TileLayer, useMap } from 'react-leaflet'
import { useTranslation } from 'react-i18next'
import AiInsightsSection from '../components/AiInsightsSection'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { useAuth } from '../context/auth-context'
import { fetchAllStatesWeather, fetchNews, fetchTelemetry } from '../lib/api'
import useStore from '../store/useStore'

const nuclearIcon = L.divIcon({
  className: '',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -14],
  html: `<div style="width:24px;height:24px;border-radius:999px;background:#0891b2;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);">☢</div>`,
})

const militaryIcon = L.divIcon({
  className: '',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -14],
  html: `<div style="width:24px;height:24px;border-radius:999px;background:#dc2626;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);">★</div>`,
})

function makePin(bg, label) {
  return L.divIcon({
    className: '',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
    html: `<div style="width:22px;height:22px;border-radius:999px;background:${bg};color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;border:1.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.35);">${label}</div>`,
  })
}

const monumentIcon = makePin('#ca8a04', '🏛')
const spaceIcon = makePin('#7c3aed', '🚀')
const parkIcon = makePin('#16a34a', '🌿')
const infraIcon = makePin('#ea580c', '⚡')
const portIcon = makePin('#2563eb', '⚓')
const techIcon = makePin('#db2777', '💻')
const airportIcon = makePin('#4f46e5', '✈')

const STATIC_INCIDENTS = [
  { id: 1, name: 'Delhi — Protest', pos: [28.61, 77.21], type: 'alert', desc: 'Large-scale protest at India Gate. Traffic disrupted on key routes.' },
  { id: 2, name: 'Mumbai — Flood Advisory', pos: [19.07, 72.87], type: 'warn', desc: 'Heavy rainfall expected. Low-lying area flood advisory issued.' },
  { id: 3, name: 'Bengaluru — Tech Summit', pos: [12.97, 77.59], type: 'safe', desc: 'International Tech Summit underway at BIEC, Bengaluru.' },
  { id: 4, name: 'Chennai — Cyclone Watch', pos: [13.08, 80.27], type: 'alert', desc: 'IMD issues cyclone watch. Coastal areas on high alert.' },
  { id: 5, name: 'Jaipur — Festival', pos: [26.92, 75.78], type: 'safe', desc: 'Jaipur Literature Festival draws record 1.2 lakh attendees.' },
  { id: 6, name: 'Kolkata — Strike', pos: [22.57, 88.36], type: 'warn', desc: 'Trade union strike affects city transport.' },
  { id: 7, name: 'Patna — Flood', pos: [25.60, 85.11], type: 'alert', desc: 'River Ganga overflows; rescue teams deployed in 12 districts.' },
  { id: 8, name: 'Hyderabad — Event', pos: [17.38, 78.48], type: 'safe', desc: 'CII Partnership Summit inaugurated by CM.' },
]

const TYPE = { alert: '#ef4444', warn: '#eab308', safe: '#22c55e' }
const TYPE_VARIANT = { alert: 'removed', warn: 'improved', safe: 'new' }

const MONUMENTS = [
  { id: 1, name: 'Taj Mahal', pos: [27.175, 78.042], desc: 'Iconic Mughal mausoleum in Agra.' },
  { id: 2, name: 'Red Fort', pos: [28.656, 77.241], desc: 'Historic Mughal fort in Delhi.' },
  { id: 3, name: 'Qutub Minar', pos: [28.524, 77.185], desc: 'UNESCO World Heritage minaret.' },
  { id: 4, name: 'Gateway of India', pos: [18.922, 72.835], desc: 'Iconic arch monument in Mumbai.' },
  { id: 5, name: 'Charminar', pos: [17.361, 78.474], desc: 'Historic mosque and monument in Hyderabad.' },
  { id: 6, name: 'Hawa Mahal', pos: [26.923, 75.826], desc: 'Palace of Winds in Jaipur, Rajasthan.' },
  { id: 7, name: 'Victoria Memorial', pos: [22.544, 88.342], desc: 'Large marble building in Kolkata.' },
  { id: 8, name: 'Mysore Palace', pos: [12.305, 76.655], desc: 'Historical royal residence in Karnataka.' },
  { id: 9, name: 'Meenakshi Temple', pos: [9.919, 78.119], desc: 'Historic Hindu temple in Madurai.' },
  { id: 10, name: 'Golden Temple', pos: [31.620, 74.876], desc: 'Holiest Gurdwara of Sikhism in Amritsar.' },
  { id: 11, name: 'Sun Temple', pos: [19.887, 86.094], desc: '13th-century temple in Konark, Odisha.' },
  { id: 12, name: 'Sanchi Stupa', pos: [23.479, 77.739], desc: 'Buddhist complex in Madhya Pradesh.' },
  { id: 13, name: 'Hampi', pos: [15.335, 76.460], desc: 'Ancient village ruins in Karnataka.' },
]

const MILITARY_BASES = [
  { id: 1, name: 'Ambala Air Base', pos: [30.368, 76.816], desc: 'IAF strike corps base, home to Rafale jets.' },
  { id: 2, name: 'INS Karwar', pos: [14.80, 74.13], desc: "Indian Navy's largest western seaboard base." },
  { id: 3, name: 'Fort William', pos: [22.556, 88.343], desc: 'Headquarters of Eastern Command, Army.' },
  { id: 4, name: 'Jodhpur Air Base', pos: [26.251, 73.048], desc: 'Strategic IAF base in Rajasthan.' },
  { id: 5, name: 'Eastern Naval Cmd', pos: [17.686, 83.218], desc: 'Naval headquarters in Visakhapatnam.' },
  { id: 6, name: 'Southern Naval Cmd', pos: [9.963, 76.271], desc: 'Training command of Indian Navy in Kochi.' },
  { id: 7, name: 'Hindon Air Station', pos: [28.707, 77.355], desc: 'Major IAF station in Ghaziabad.' },
  { id: 8, name: 'Southern Command HQ', pos: [18.501, 73.880], desc: 'Indian Army command in Pune.' },
  { id: 9, name: 'Northern Command', pos: [32.926, 75.141], desc: 'Army command stationed in Udhampur (J&K).' },
  { id: 10, name: 'Tezpur Air Base', pos: [26.631, 92.784], desc: 'Forward airbase in Assam.' },
]

const NUCLEAR_SITES = [
  { id: 1, name: 'Tarapur TAPS', pos: [19.833, 72.717], desc: "India's first nuclear power station." },
  { id: 2, name: 'Kudankulam NPP', pos: [8.168, 77.706], desc: 'Russia-built reactor in Tamil Nadu.' },
  { id: 3, name: 'Rawatbhata RAPS', pos: [24.867, 75.583], desc: 'NPCIL nuclear plant in Rajasthan.' },
  { id: 4, name: 'Kaiga NPP', pos: [14.862, 74.449], desc: 'Nuclear power plant in Karnataka.' },
  { id: 5, name: 'Kakrapar Aps', pos: [21.236, 73.349], desc: 'Atomic power station in Gujarat.' },
  { id: 6, name: 'Kalpakkam Madras', pos: [12.557, 80.174], desc: 'Comprehensive nuclear facility in TN.' },
  { id: 7, name: 'Narora Aps', pos: [28.156, 78.384], desc: 'Nuclear power station in Uttar Pradesh.' },
  { id: 8, name: 'Gorakhpur NPP', pos: [29.431, 75.645], desc: 'Upcoming nuclear power plant in Haryana.' },
  { id: 9, name: 'BARC Trombay', pos: [19.006, 72.915], desc: "India's premier nuclear research facility." },
]

const SPACE_RESEARCH = [
  { id: 1, name: 'ISRO SDSC', pos: [13.720, 80.230], desc: 'Satish Dhawan Space Centre, Sriharikota.' },
  { id: 2, name: 'ISRO VSSC', pos: [8.532, 76.864], desc: 'Vikram Sarabhai Space Centre, Kerala.' },
  { id: 3, name: 'IDSN node', pos: [12.721, 77.382], desc: 'Indian Deep Space Network near Bengaluru.' },
  { id: 4, name: 'ISRO SAC', pos: [23.018, 72.511], desc: 'Space Applications Centre, Ahmedabad.' },
]

const NATIONAL_PARKS = [
  { id: 1, name: 'Kaziranga', pos: [26.577, 93.171], desc: 'Famed for the Great Indian One-Horned Rhinoceros.' },
  { id: 2, name: 'Jim Corbett', pos: [29.530, 78.774], desc: 'Oldest national park in India, Uttarakhand.' },
  { id: 3, name: 'Ranthambore', pos: [26.017, 76.502], desc: 'Major wildlife tiger reserve in Rajasthan.' },
  { id: 4, name: 'Sundarbans', pos: [21.949, 88.880], desc: 'Mangrove delta & tiger reserve.' },
  { id: 5, name: 'Kanha', pos: [22.334, 80.611], desc: 'Vast tiger reserve in Madhya Pradesh.' },
]

const MEGA_INFRA = [
  { id: 1, name: 'Bhadla Solar', pos: [27.538, 71.916], desc: "World's largest solar park in Rajasthan." },
  { id: 2, name: 'Chenab Bridge', pos: [33.150, 74.881], desc: "World's highest railway bridge in J&K." },
  { id: 3, name: 'Tehri Dam', pos: [30.378, 78.480], desc: 'Tallest dam in India, Uttarakhand.' },
  { id: 4, name: 'BWSL Mumbai', pos: [19.035, 72.816], desc: 'Cable-stayed sea link in Mumbai.' },
  { id: 5, name: 'Atal Tunnel', pos: [32.361, 77.194], desc: 'Longest highway tunnel above 10,000 feet.' },
]

const SEAPORTS = [
  { id: 1, name: 'Nhava Sheva', pos: [18.949, 72.951], desc: 'Largest container port in India, Navi Mumbai.' },
  { id: 2, name: 'Mundra Port', pos: [22.738, 69.704], desc: 'Largest private port in India, Gujarat.' },
  { id: 3, name: 'Chennai Port', pos: [13.084, 80.297], desc: 'Second largest container port in India.' },
  { id: 4, name: 'Visakhapatnam', pos: [17.697, 83.284], desc: 'Major deep-water port on the Eastern coast.' },
  { id: 5, name: 'Kochi Port', pos: [9.963, 76.264], desc: 'Major Arabian Sea port in Kerala.' },
]

const TECH_HUBS = [
  { id: 1, name: 'GIFT City', pos: [23.160, 72.684], desc: 'Smart city and financial hub in Gujarat.' },
  { id: 2, name: 'Electronic City', pos: [12.845, 77.660], desc: 'Major IT corridor in Bengaluru.' },
  { id: 3, name: 'HITEC City', pos: [17.447, 78.376], desc: 'Tech and biotech hub in Hyderabad.' },
  { id: 4, name: 'Bandra Kurla', pos: [19.066, 72.865], desc: 'Commercial and financial hub in Mumbai.' },
  { id: 5, name: 'Cyber City', pos: [28.490, 77.088], desc: 'Major corporate center in Gurugram.' },
]

const AIRPORTS = [
  { id: 1, name: 'IGI Airport', pos: [28.556, 77.100], desc: 'Primary international airport of Delhi.' },
  { id: 2, name: 'CSMIA Mumbai', pos: [19.089, 72.865], desc: 'Chhatrapati Shivaji Maharaj International Airport.' },
  { id: 3, name: 'KIA Bengaluru', pos: [13.198, 77.706], desc: 'Kempegowda International Airport.' },
  { id: 4, name: 'RGI Hyderabad', pos: [17.240, 78.429], desc: 'Rajiv Gandhi International Airport.' },
  { id: 5, name: 'CCU Kolkata', pos: [22.652, 88.446], desc: 'Netaji Subhas Chandra Bose International Airport.' },
]

const STATE_META = {
  'Andhra Pradesh': { slug: 'andhra', pos: [15.9, 79.7] },
  'Arunachal Pradesh': { slug: 'arunachal', pos: [28.2, 94.7] },
  Assam: { slug: 'assam', pos: [26.2, 92.9] },
  Bihar: { slug: 'bihar', pos: [25.6, 85.1] },
  Chhattisgarh: { slug: 'chhattisgarh', pos: [21.3, 81.9] },
  Delhi: { slug: 'delhi', pos: [28.61, 77.21] },
  Goa: { slug: 'goa', pos: [15.49, 73.83] },
  Gujarat: { slug: 'gujarat', pos: [22.3, 71.2] },
  Haryana: { slug: 'haryana', pos: [29.1, 76.1] },
  'Himachal Pradesh': { slug: 'himachal', pos: [31.9, 77.2] },
  'Jammu & Kashmir': { slug: 'jammu', pos: [33.8, 75.0] },
  Jharkhand: { slug: 'jharkhand', pos: [23.6, 85.3] },
  Karnataka: { slug: 'karnataka', pos: [14.5, 75.7] },
  Kerala: { slug: 'kerala', pos: [10.5, 76.3] },
  Ladakh: { slug: 'ladakh', pos: [34.2, 77.6] },
  'Madhya Pradesh': { slug: 'madhya-pradesh', pos: [23.3, 78.0] },
  Maharashtra: { slug: 'maharashtra', pos: [19.4, 75.3] },
  Manipur: { slug: 'manipur', pos: [24.8, 93.9] },
  Meghalaya: { slug: 'meghalaya', pos: [25.5, 91.4] },
  Mizoram: { slug: 'mizoram', pos: [23.3, 92.9] },
  Nagaland: { slug: 'nagaland', pos: [26.0, 94.5] },
  Odisha: { slug: 'odisha', pos: [20.5, 84.4] },
  Puducherry: { slug: 'puducherry', pos: [11.9, 79.8] },
  Punjab: { slug: 'punjab', pos: [31.1, 75.3] },
  Rajasthan: { slug: 'rajasthan', pos: [26.8, 73.8] },
  Sikkim: { slug: 'sikkim', pos: [27.5, 88.5] },
  'Tamil Nadu': { slug: 'tamilnadu', pos: [11.1, 78.7] },
  Telangana: { slug: 'telangana', pos: [17.9, 79.1] },
  Tripura: { slug: 'tripura', pos: [23.8, 91.6] },
  'Uttar Pradesh': { slug: 'uttar-pradesh', pos: [27.1, 80.5] },
  Uttarakhand: { slug: 'uttarakhand', pos: [30.1, 79.2] },
  'West Bengal': { slug: 'west-bengal', pos: [23.5, 87.8] },
}

function normalizeStateName(raw = '') {
  const s = String(raw).replace(/^NCT of /i, '').trim()
  if (/jammu.*kashmir/i.test(s)) return 'Jammu & Kashmir'
  if (/dadra|daman/i.test(s)) return 'Dadra & Nagar Haveli'
  if (/andaman/i.test(s)) return 'Andaman & Nicobar'
  return s
}

function stateToSlug(stateName = '') {
  const norm = normalizeStateName(stateName)
  if (STATE_META[norm]) return STATE_META[norm].slug
  return norm.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function MapFlyController({ targetState }) {
  const map = useMap()
  useEffect(() => {
    if (!targetState) {
      map.flyTo([22.6, 82.8], 4.5, { duration: 0.65 })
      return
    }
    const meta = STATE_META[normalizeStateName(targetState)]
    if (meta?.pos) {
      map.flyTo(meta.pos, 6.4, { duration: 0.7 })
    }
  }, [map, targetState])
  return null
}

const LAYER_OPTIONS = [
  { key: 'earthquakes', label: 'Earthquakes (USGS)', color: '#eab308' },
  { key: 'natural', label: 'NASA Events', color: '#f97316' },
  { key: 'newsAlerts', label: 'News Alerts', color: '#ef4444' },
  { key: 'monuments', label: 'Monuments', color: '#ca8a04' },
  { key: 'space', label: 'Space & R&D', color: '#7c3aed' },
  { key: 'military', label: 'Military', color: '#dc2626' },
  { key: 'nuclear', label: 'Nuclear', color: '#0891b2' },
  { key: 'parks', label: 'National Parks', color: '#16a34a' },
  { key: 'infra', label: 'Mega Infra', color: '#ea580c' },
  { key: 'ports', label: 'Ports', color: '#2563eb' },
  { key: 'tech', label: 'Tech Hubs', color: '#db2777' },
  { key: 'airports', label: 'Airports', color: '#4f46e5' },
]

export default function Home() {
  const [selected, setSelected] = useState(null)
  const [hoveredState, setHoveredState] = useState('')
  const [mapStyle, setMapStyle] = useState('gray')
  const [layers, setLayers] = useState({
    earthquakes: true,
    natural: true,
    newsAlerts: true,
    monuments: true,
    military: true,
    nuclear: true,
    space: true,
    parks: true,
    infra: true,
    ports: true,
    tech: true,
    airports: true,
  })
  const { t } = useTranslation()
  const { theme, selectedMapState, setSelectedMapState } = useStore()
  const { user } = useAuth()
  const isDark = theme === 'dark'
  const isVip = user?.tier === 'vip'

  const toggleLayer = (key) => setLayers((prev) => ({ ...prev, [key]: !prev[key] }))

  const { data: indiaStatesGeo } = useQuery({
    queryKey: ['india-states-geojson'],
    queryFn: () => fetch('/india-states.geojson').then((r) => (r.ok ? r.json() : null)),
    staleTime: Infinity,
  })

  const { data: indiaOutlineGeo } = useQuery({
    queryKey: ['india-soi-geojson'],
    queryFn: () => fetch('/india-soi.geojson').then((r) => (r.ok ? r.json() : null)),
    staleTime: Infinity,
  })

  const normalHasKey =
    !isVip && !!(localStorage.getItem('ai_key') || localStorage.getItem('gemini_key'))

  const { data: dashboard, isLoading: loadingEvents, isError: isApiError } = useQuery({
    queryKey: ['ai-dashboard'],
    enabled: normalHasKey,
    queryFn: async () => {
      const key = localStorage.getItem('ai_key') || localStorage.getItem('gemini_key') || ''
      const provider = localStorage.getItem('ai_provider') || 'gemini'
      const model = localStorage.getItem('ai_model') || ''
      const res = await fetch('/api/ai/dashboard', {
        headers: {
          'X-Gemini-Key': key,
          'X-AI-Key': key,
          'X-AI-Provider': provider,
          'X-AI-Model': model,
        },
      })
      if (!res.ok) throw new Error('Invalid API Key or Service Unavailable')
      return res.json()
    },
    staleTime: 0,
    retry: 0,
  })

  const { data: vipIncidentData } = useQuery({
    queryKey: ['vip-incidents'],
    enabled: isVip,
    queryFn: () => fetch('/api/vip/incidents', { credentials: 'include' }).then((r) => r.json()),
    staleTime: 15 * 60 * 1000,
    retry: 1,
  })

  const { data: telemetryData } = useQuery({
    queryKey: ['live-telemetry'],
    queryFn: fetchTelemetry,
    staleTime: 10 * 60 * 1000,
    retry: 1,
  })

  const { data: nationalFeed } = useQuery({
    queryKey: ['home-national-pulse'],
    queryFn: () => fetchNews('national', 1, ''),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  const activeStateSlug = selectedMapState ? stateToSlug(selectedMapState) : ''
  const { data: selectedStateNews, isFetching: loadingStateNews } = useQuery({
    queryKey: ['map-state-news', activeStateSlug],
    enabled: Boolean(activeStateSlug),
    queryFn: () => fetchNews(activeStateSlug, 1, ''),
    staleTime: 5 * 60 * 1000,
  })

  const { data: batchStatesWeather } = useQuery({
    queryKey: ['all-states-weather'],
    queryFn: fetchAllStatesWeather,
    staleTime: 15 * 60 * 1000,
  })

  const selectedStateWx = useMemo(() => {
    if (!selectedMapState || !batchStatesWeather?.states) return null
    const norm = normalizeStateName(selectedMapState).toLowerCase()
    return batchStatesWeather.states.find((s) => s.state.toLowerCase() === norm) || null
  }, [selectedMapState, batchStatesWeather])

  const showPrompt = !isVip && (!normalHasKey || isApiError)

  const freeIncidents = telemetryData?.incidents?.length > 0 ? telemetryData.incidents : STATIC_INCIDENTS
  const rawIncidents = isVip
    ? vipIncidentData?.incidents?.length > 0
      ? vipIncidentData.incidents
      : freeIncidents
    : !showPrompt && dashboard?.incidents?.length > 0
      ? dashboard.incidents
      : freeIncidents

  const INCIDENTS = rawIncidents.filter((inc) => {
    const idStr = String(inc.id || '')
    const srcStr = String(inc.source || '')
    if (idStr.startsWith('usgs-') || /USGS/i.test(srcStr)) return layers.earthquakes
    if (idStr.startsWith('eonet-') || /NASA/i.test(srcStr)) return layers.natural
    return layers.newsAlerts
  })

  const liveEvents = dashboard?.events || []
  const isAiLive = isVip ? vipIncidentData?.incidents?.length > 0 : !!(dashboard?.incidents?.length > 0)
  const isLive = isAiLive || (telemetryData?.incidents?.length || 0) > 0

  const fallbackTopics = (nationalFeed?.articles || []).slice(0, 6).map((a) => a.title)
  const fallbackHashtags = [
    ...new Set(
      (nationalFeed?.articles || [])
        .flatMap((a) => [a.category, a.state, ...(a.tags || [])])
        .filter((tag) => tag && tag !== 'India')
        .map((tag) => `#${String(tag).replace(/[^a-zA-Z0-9]/g, '')}`)
        .filter((t) => t.length > 2)
    ),
  ].slice(0, 12)

  const { data: vipInsightsData } = useQuery({
    queryKey: ['vip-insights'],
    enabled: isVip,
    queryFn: () => fetch('/api/vip/insights', { credentials: 'include' }).then((r) => r.json()),
    staleTime: 15 * 60 * 1000,
    retry: 1,
  })

  const vipHashtags = isVip
    ? [...new Set((vipInsightsData?.insights || []).flatMap((ins) => ins.hashtags || []))].slice(0, 12)
    : []
  const vipTrending = isVip
    ? [...new Set((vipInsightsData?.insights || []).flatMap((ins) => ins.keyThemes || []))].slice(0, 6)
    : []

  const { data: cricketData } = useQuery({
    queryKey: ['cricket-live'],
    queryFn: () => fetch('/api/cricket/live').then((r) => r.json()),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  const stateBaseStyle = {
    fillColor: isDark ? '#38bdf8' : '#0284c7',
    fillOpacity: isDark ? 0.06 : 0.05,
    color: isDark ? '#64748b' : '#475569',
    weight: 1,
    opacity: 0.65,
  }

  return (
    <div className="min-w-0">
      <div className="page pb-6">
        <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex flex-wrap items-center gap-2.5 border-b border-border px-4 py-3">
              <h2 className="font-display text-lg font-medium tracking-tight text-foreground">
                {t('sections.incidentMap', 'India Telemetry Map')}
              </h2>
              {hoveredState ? (
                <Badge variant="outline" size="sm">
                  {hoveredState}
                </Badge>
              ) : null}
              {isLive ? (
                <Badge variant="new" size="sm">
                  {isVip ? 'VIP · Ollama' : isAiLive ? 'AI + Live Telemetry' : 'USGS · NASA Live'}
                </Badge>
              ) : null}
              {showPrompt ? (
                <Badge variant={isApiError ? 'removed' : 'outline'} size="sm">
                  {isApiError ? 'AI Key Error' : 'AI Optional'}
                </Badge>
              ) : null}

              <div className="ml-auto flex flex-wrap items-center gap-2">
                <select
                  aria-label="Fly to Indian state"
                  value={selectedMapState}
                  onChange={(e) => setSelectedMapState(e.target.value)}
                  className="h-7 rounded-full border border-border bg-stage px-2.5 font-mono text-[11px] text-foreground focus:border-foreground focus:outline-none"
                >
                  <option value="">Fly to State…</option>
                  {Object.keys(STATE_META).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <span className="font-mono text-micro text-muted-foreground tabular-nums">
                  {INCIDENTS.filter((i) => i.type === 'alert').length} {t('common.alerts', 'alerts')} ·{' '}
                  {INCIDENTS.filter((i) => i.type === 'warn').length} {t('common.warnings', 'warnings')}
                </span>
                <div className="inline-flex rounded-full border border-border bg-stage p-0.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setMapStyle('gray')}
                    className={`rounded-full px-2.5 py-0.5 transition-colors ${
                      mapStyle === 'gray'
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Minimal
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapStyle('street')}
                    className={`rounded-full px-2.5 py-0.5 transition-colors ${
                      mapStyle === 'street'
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Detailed
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-border bg-stage/60 px-4 py-2.5">
              {LAYER_OPTIONS.map(({ key, label, color }) => {
                const active = layers[key]
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleLayer(key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-caption font-medium transition-colors ${
                      active
                        ? 'border-foreground/30 bg-surface text-foreground shadow-xs'
                        : 'border-border bg-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span
                      className="size-1.5 rounded-full"
                      style={{
                        backgroundColor: active ? color : 'currentColor',
                        opacity: active ? 1 : 0.35,
                      }}
                      aria-hidden="true"
                    />
                    {label}
                  </button>
                )
              })}
            </div>

            <div className="relative h-[380px] w-full overflow-hidden lg:h-[500px]">
              <MapContainer
                center={[22.6, 82.8]}
                zoom={4.5}
                zoomSnap={0.25}
                zoomDelta={0.5}
                style={{ height: '100%', width: '100%' }}
                minZoom={4}
                maxZoom={11}
                zoomControl
                attributionControl={false}
                whenReady={(m) => setTimeout(() => m.target.invalidateSize(), 100)}
              >
                <MapFlyController targetState={selectedMapState} />
                {mapStyle === 'street' ? (
                  <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
                ) : (
                  <>
                    <TileLayer
                      zIndex={1}
                      url={
                        isDark
                          ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
                          : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
                      }
                    />
                    <Pane name="labels" style={{ zIndex: 420, pointerEvents: 'none' }}>
                      <TileLayer
                        url={
                          isDark
                            ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
                            : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
                        }
                      />
                    </Pane>
                  </>
                )}

                {indiaStatesGeo ? (
                  <GeoJSON
                    key={`states-${isDark ? 'd' : 'l'}`}
                    data={indiaStatesGeo}
                    style={() => stateBaseStyle}
                    onEachFeature={(feature, layer) => {
                      const stateName = feature.properties?.name || ''
                      if (stateName) {
                        layer.bindTooltip(stateName, { sticky: true, direction: 'top' })
                      }
                      layer.on({
                        mouseover: (e) => {
                          setHoveredState(stateName)
                          e.target.setStyle({
                            fillOpacity: isDark ? 0.18 : 0.15,
                            weight: 1.8,
                            color: isDark ? '#38bdf8' : '#0284c7',
                          })
                        },
                        mouseout: (e) => {
                          setHoveredState('')
                          e.target.setStyle(stateBaseStyle)
                        },
                        click: () => {
                          if (stateName) setSelectedMapState(normalizeStateName(stateName))
                        },
                      })
                    }}
                  />
                ) : null}

                {indiaOutlineGeo ? (
                  <GeoJSON
                    key={`outline-${isDark ? 'd' : 'l'}`}
                    data={indiaOutlineGeo}
                    interactive={false}
                    style={{
                      fillOpacity: 0,
                      color: isDark ? '#94a3b8' : '#0f172a',
                      weight: 1.6,
                      opacity: isDark ? 0.65 : 0.75,
                    }}
                  />
                ) : null}

                {INCIDENTS.map((inc) => (
                  <CircleMarker
                    key={inc.id}
                    center={inc.pos}
                    radius={9}
                    pathOptions={{
                      className: `pulse-svg-${inc.type}`,
                      color: TYPE[inc.type],
                      fillColor: TYPE[inc.type],
                      fillOpacity: 0.88,
                      weight: 2,
                    }}
                    eventHandlers={{
                      click: () => setSelected(selected?.id === inc.id ? null : inc),
                    }}
                  >
                    <Popup>
                      <div className="min-w-[180px] font-sans">
                        <div className="text-caption font-semibold" style={{ color: TYPE[inc.type] }}>
                          {inc.name}
                        </div>
                        <div className="mt-1 text-micro text-muted-foreground">{inc.desc}</div>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}

                {liveEvents
                  .filter(
                    (e) => e.pos && Array.isArray(e.pos) && e.pos.length === 2 && e.pos[0] !== 22.0,
                  )
                  .map((ev, i) => (
                    <CircleMarker
                      key={`ev-${i}`}
                      center={ev.pos}
                      radius={12}
                      pathOptions={{
                        className: 'pulse-svg-alert',
                        color: ev.color,
                        fillColor: ev.color,
                        fillOpacity: 0.9,
                        weight: 2.5,
                        dashArray: '2 4',
                      }}
                    >
                      <Popup>
                        <div className="min-w-[200px] font-sans">
                          <div className="flex items-center gap-2 border-b border-border pb-1.5">
                            <span className="text-lg">{ev.emoji}</span>
                            <div className="text-body-sm font-semibold" style={{ color: ev.color }}>
                              {ev.festival}
                            </div>
                          </div>
                          <div className="mt-1.5 text-micro text-muted-foreground">{ev.desc}</div>
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}

                {layers.monuments &&
                  MONUMENTS.map((m) => (
                    <Marker key={m.id} position={m.pos} icon={monumentIcon}>
                      <Popup>
                        <div className="min-w-[180px] font-sans">
                          <div className="text-caption font-semibold">{m.name}</div>
                          <div className="mt-1 text-micro text-muted-foreground">{m.desc}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                {layers.military &&
                  MILITARY_BASES.map((b) => (
                    <Marker key={b.id} position={b.pos} icon={militaryIcon}>
                      <Popup>
                        <div className="min-w-[180px] font-sans">
                          <div className="text-caption font-semibold">{b.name}</div>
                          <div className="mt-1 text-micro text-muted-foreground">{b.desc}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                {layers.nuclear &&
                  NUCLEAR_SITES.map((n) => (
                    <Marker key={n.id} position={n.pos} icon={nuclearIcon}>
                      <Popup>
                        <div className="min-w-[180px] font-sans">
                          <div className="text-caption font-semibold">{n.name}</div>
                          <div className="mt-1 text-micro text-muted-foreground">{n.desc}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                {layers.space &&
                  SPACE_RESEARCH.map((n) => (
                    <Marker key={n.id} position={n.pos} icon={spaceIcon}>
                      <Popup>
                        <div className="min-w-[180px] font-sans">
                          <div className="text-caption font-semibold">{n.name}</div>
                          <div className="mt-1 text-micro text-muted-foreground">{n.desc}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                {layers.parks &&
                  NATIONAL_PARKS.map((n) => (
                    <Marker key={n.id} position={n.pos} icon={parkIcon}>
                      <Popup>
                        <div className="min-w-[180px] font-sans">
                          <div className="text-caption font-semibold">{n.name}</div>
                          <div className="mt-1 text-micro text-muted-foreground">{n.desc}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                {layers.infra &&
                  MEGA_INFRA.map((n) => (
                    <Marker key={n.id} position={n.pos} icon={infraIcon}>
                      <Popup>
                        <div className="min-w-[180px] font-sans">
                          <div className="text-caption font-semibold">{n.name}</div>
                          <div className="mt-1 text-micro text-muted-foreground">{n.desc}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                {layers.ports &&
                  SEAPORTS.map((n) => (
                    <Marker key={n.id} position={n.pos} icon={portIcon}>
                      <Popup>
                        <div className="min-w-[180px] font-sans">
                          <div className="text-caption font-semibold">{n.name}</div>
                          <div className="mt-1 text-micro text-muted-foreground">{n.desc}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                {layers.tech &&
                  TECH_HUBS.map((n) => (
                    <Marker key={n.id} position={n.pos} icon={techIcon}>
                      <Popup>
                        <div className="min-w-[180px] font-sans">
                          <div className="text-caption font-semibold">{n.name}</div>
                          <div className="mt-1 text-micro text-muted-foreground">{n.desc}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                {layers.airports &&
                  AIRPORTS.map((n) => (
                    <Marker key={n.id} position={n.pos} icon={airportIcon}>
                      <Popup>
                        <div className="min-w-[180px] font-sans">
                          <div className="text-caption font-semibold">{n.name}</div>
                          <div className="mt-1 text-micro text-muted-foreground">{n.desc}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
              </MapContainer>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-4">
                {[
                  ['alert', t('common.alert', 'Alert')],
                  ['warn', t('common.warning', 'Warning')],
                  ['safe', t('common.safe', 'Safe')],
                ].map(([k, label]) => (
                  <div
                    key={k}
                    className="flex items-center gap-2 font-mono text-micro text-muted-foreground"
                  >
                    <span className="size-2 rounded-full" style={{ backgroundColor: TYPE[k] }} />
                    {label}
                  </div>
                ))}
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">
                36 States &amp; UTs · Survey boundaries
              </span>
            </div>
          </div>

          <aside className="flex flex-col gap-2.5 lg:sticky lg:top-20 lg:max-h-[620px] lg:overflow-y-auto lg:pr-1">
            {selectedMapState ? (
              <div className="rounded-2xl border border-foreground/30 bg-surface p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                      State Pulse Inspector
                    </div>
                    <div className="font-display text-lg font-medium text-foreground">
                      {selectedMapState}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMapState('')}
                    className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground hover:text-foreground"
                  >
                    Reset ✕
                  </button>
                </div>

                {selectedStateWx ? (
                  <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-2 font-mono text-[11px]">
                    <span>{selectedStateWx.emoji} {selectedStateWx.temp}°C</span>
                    <span className="text-muted-foreground">· {selectedStateWx.condition}</span>
                    {selectedStateWx.usAqi != null ? (
                      <Badge variant="outline" size="sm">
                        AQI {selectedStateWx.usAqi}
                      </Badge>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex flex-col gap-2">
                  {loadingStateNews ? (
                    <div className="skeleton h-16 rounded-xl" />
                  ) : (selectedStateNews?.articles || []).length > 0 ? (
                    selectedStateNews.articles.slice(0, 4).map((art) => (
                      <a
                        key={art.id || art.link}
                        href={art.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl border border-border bg-background/60 px-3 py-2 text-left no-underline transition-colors hover:border-foreground/30"
                      >
                        <div className="line-clamp-2 text-caption font-medium text-foreground">
                          {art.title}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                          {art.source}
                        </div>
                      </a>
                    ))
                  ) : (
                    <p className="text-caption text-muted-foreground">
                      No direct local feed matches right now.
                    </p>
                  )}
                </div>
              </div>
            ) : null}

            {showPrompt ? (
              <div className="rounded-2xl border border-dashed border-border bg-surface p-4 text-center">
                <p className="font-display text-body font-medium text-foreground">
                  {isApiError ? 'AI Key Connection Issue' : 'AI Synthesis Inactive'}
                </p>
                <p className="mt-1 text-caption leading-relaxed text-muted-foreground">
                  {isApiError
                    ? 'Your AI key appears invalid or rate-limited. Live USGS, NASA & news pins remain active below.'
                    : 'Live USGS, NASA & news pins are active. Add a Gemini, Groq, or OpenRouter key for AI briefings.'}
                </p>
                <div className="mt-3 flex justify-center">
                  <Button
                    size="sm"
                    onClick={() => window.dispatchEvent(new CustomEvent('bm-open-settings'))}
                  >
                    Update API Key
                  </Button>
                </div>
              </div>
            ) : null}

            {INCIDENTS.map((inc) => {
              const isSelected = selected?.id === inc.id
              return (
                <div
                  key={inc.id}
                  onClick={() => setSelected(isSelected ? null : inc)}
                  className={`cursor-pointer rounded-xl border bg-surface p-4 transition-colors ${
                    isSelected ? 'border-foreground' : 'border-border hover:border-foreground/25'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge variant={TYPE_VARIANT[inc.type] || 'outline'} size="sm">
                        {inc.type === 'alert'
                          ? t('common.alert', 'ALERT')
                          : inc.type === 'warn'
                            ? t('common.warning', 'WARNING')
                            : t('common.safe', 'SAFE')}
                      </Badge>
                      {inc.source ? (
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {inc.source}
                        </span>
                      ) : null}
                    </div>
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: TYPE[inc.type] }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="text-body-sm font-medium text-foreground">{inc.name}</div>
                  <div className="mt-1 text-caption leading-relaxed text-muted-foreground">
                    {inc.desc}
                  </div>
                </div>
              )
            })}
          </aside>
        </div>
      </div>

      <div className="page py-0">
        <AiInsightsSection />
      </div>

      <div className="page pt-0">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="size-2 rounded-full bg-green-500" aria-hidden="true" />
          <h2 className="font-display text-[clamp(1.25rem,1.05rem+0.9vw,1.625rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
            Live Pulse
          </h2>
          <span className="font-mono text-caption text-muted-foreground">
            Trending topics, tags &amp; live cricket
          </span>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-3.5 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
              Trending Topics
            </div>
            {((isVip ? vipTrending : dashboard?.insights?.trending)?.length > 0
              ? isVip
                ? vipTrending
                : dashboard.insights.trending
              : fallbackTopics
            ).length > 0 ? (
              <div className="flex flex-col gap-2.5">
                {((isVip ? vipTrending : dashboard?.insights?.trending)?.length > 0
                  ? isVip
                    ? vipTrending
                    : dashboard.insights.trending
                  : fallbackTopics
                )
                  .slice(0, 6)
                  .map((topic, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 border-b border-border pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="font-mono text-caption text-muted-foreground tabular-nums">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="text-body-sm font-medium text-foreground">{topic}</span>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="skeleton h-8 rounded-lg" />
                ))}
                <p className="mt-2 font-mono text-micro text-muted-foreground">
                  {loadingEvents ? 'Loading topics…' : 'Syncing live headlines…'}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-3.5 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
              Active Hashtags
            </div>
            {((isVip ? vipHashtags : dashboard?.hashtags)?.length > 0
              ? isVip
                ? vipHashtags
                : dashboard.hashtags
              : fallbackHashtags
            ).length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {((isVip ? vipHashtags : dashboard?.hashtags)?.length > 0
                  ? isVip
                    ? vipHashtags
                    : dashboard.hashtags
                  : fallbackHashtags
                )
                  .slice(0, 12)
                  .map((tag, i) => (
                    <Badge key={i} variant={i < 3 ? 'solid' : 'outline'} size="sm">
                      {tag.startsWith('#') ? tag : `#${tag}`}
                    </Badge>
                  ))}
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap gap-2">
                  {[76, 60, 88, 68, 54, 82].map((w, i) => (
                    <div key={i} className="skeleton h-6 rounded-full" style={{ width: w }} />
                  ))}
                </div>
                <p className="mt-3 font-mono text-micro text-muted-foreground">
                  {loadingEvents ? 'Loading tags…' : 'Syncing active topic tags…'}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                Live Cricket
              </span>
              <Badge variant="new" size="sm">
                Live
              </Badge>
            </div>
            {cricketData?.matches?.length > 0 ? (
              <div className="flex flex-col gap-3">
                {cricketData.matches.slice(0, 3).map((match, i) => (
                  <div
                    key={match.id || i}
                    className="rounded-xl border border-border bg-background/60 p-3"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <Badge variant="outline" size="sm">
                        {match.matchType || 'CRICKET'}
                      </Badge>
                      {match.matchStarted && !match.matchEnded ? (
                        <span className="font-mono text-[10px] font-medium text-green-600 dark:text-green-400">
                          ● LIVE
                        </span>
                      ) : null}
                    </div>
                    <div className="text-body-sm font-medium text-foreground">
                      {match.teams?.[0]}{' '}
                      <span className="font-normal text-muted-foreground">vs</span>{' '}
                      {match.teams?.[1]}
                    </div>
                    {match.score?.length > 0 ? (
                      <div className="mt-1.5 flex flex-col gap-0.5 font-mono text-micro tabular-nums">
                        {match.score.map((s, si) => (
                          <div key={si}>
                            <span className="text-muted-foreground">
                              {s.inning?.split(' ')[0]}:{' '}
                            </span>
                            <span className="font-medium text-foreground">
                              {s.r}/{s.w}
                            </span>
                            <span className="text-muted-foreground"> ({s.o} ov)</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    <div className="mt-1.5 text-caption text-muted-foreground">{match.status}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-16 rounded-xl" />
                ))}
                <p className="font-mono text-micro text-muted-foreground">
                  {cricketData?.error || 'Add CRICAPI_KEY in backend .env for live scores'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
