import DailyBrief from '../components/DailyBrief'
import StoryFocus from '../components/StoryFocus'
import { useIndiaDay } from '../site/india'
import EditionLandscape from '../components/EditionLandscape'
import NumberFlow from '@number-flow/react'
import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import L from 'leaflet'
import { CircleMarker, GeoJSON, MapContainer, Marker, Pane, Popup, TileLayer, useMap } from 'react-leaflet'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import AiInsightsSection from '../components/AiInsightsSection'
import {
  LotusMedallion,
  TricolorTriad,
} from '../components/IndianMotifs'
import { GlassCard } from '../components/liquid-glass/glass-card'
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
} from '../components/liquid-glass/glass-dialog'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { useAuth } from '../context/auth-context'
import {
  fetchAllStatesWeather,
  fetchHolidays,
  fetchLiveMarkets,
  fetchLiveStreams,
  fetchNews,
  fetchTelemetry,
} from '../lib/api'
import useStore from '../store/useStore'

const NO_BEND_OPTICS = { frostMix: 1, frostEdge: 1, bendDepth: 0 }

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
  { id: 2, name: 'Kudankulam NPP', pos: [8.168, 77.706], desc: 'Nuclear power reactor in Tamil Nadu.' },
  { id: 3, name: 'Rawatbhata RAPS', pos: [24.867, 75.583], desc: 'NPCIL nuclear plant in Rajasthan.' },
  { id: 4, name: 'Kaiga NPP', pos: [14.862, 74.449], desc: 'Nuclear power plant in Karnataka.' },
  { id: 5, name: 'Kakrapar Aps', pos: [21.236, 73.349], desc: 'Atomic power station in Gujarat.' },
  { id: 6, name: 'Kalpakkam Madras', pos: [12.557, 80.174], desc: 'Comprehensive nuclear facility in TN.' },
  { id: 7, name: 'Narora Aps', pos: [28.156, 78.384], desc: 'Nuclear power station in Uttar Pradesh.' },
  { id: 8, name: 'Gorakhpur NPP', pos: [29.431, 75.645], desc: 'Nuclear power project in Haryana.' },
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
  'Andaman & Nicobar': { slug: 'andaman', pos: [11.7, 92.7] },
  'Andhra Pradesh': { slug: 'andhra', pos: [15.9, 79.7] },
  'Arunachal Pradesh': { slug: 'arunachal', pos: [28.2, 94.7] },
  Assam: { slug: 'assam', pos: [26.2, 92.9] },
  Bihar: { slug: 'bihar', pos: [25.6, 85.1] },
  Chandigarh: { slug: 'chandigarh', pos: [30.73, 76.78] },
  Chhattisgarh: { slug: 'chhattisgarh', pos: [21.3, 81.9] },
  'Dadra & Nagar Haveli': { slug: 'dadra', pos: [20.2, 73.0] },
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
  Lakshadweep: { slug: 'lakshadweep', pos: [10.5, 72.6] },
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

const LIVE_LAYER_OPTIONS = [
  { key: 'earthquakes', label: 'Earthquakes (USGS)', color: '#eab308' },
  { key: 'natural', label: 'NASA Events', color: '#f97316' },
  { key: 'newsAlerts', label: 'News Alerts', color: '#ef4444' },
]

const INFRA_LAYER_OPTIONS = [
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

const DESK_TABS = [
  { id: 'national', label: 'National', newsDesk: 'national' },
  { id: 'state', label: 'My State', newsDesk: 'state' },
  { id: 'economy', label: 'Economy', route: '/economy' },
  { id: 'technology', label: 'Tech', newsDesk: 'technology' },
  { id: 'currentaffairs', label: 'Current Affairs', newsDesk: 'currentAffairs' },
  { id: 'defence', label: 'Defence', newsDesk: 'defence' },
  { id: 'sports', label: 'Sports', newsDesk: 'sports' },
  { id: 'education', label: 'Education', route: '/education' },
  { id: 'crime', label: 'Crime & Law', newsDesk: 'crime' },
]

/* Clean minimal vector icons matching ClearPress hairline style */
function VolumeIcon({ active = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-3.5" aria-hidden="true">
      <path d="M11 5L6 9H3v6h3l5 4V5z" strokeLinejoin="round" />
      {active ? (
        <path d="M15.5 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" strokeLinecap="round" />
      ) : (
        <path d="M15.5 9.5a3.5 3.5 0 010 5" strokeLinecap="round" />
      )}
    </svg>
  )
}

function CopyIcon({ copied = false }) {
  if (copied) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-3.5 text-kind-new" aria-hidden="true">
        <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-3.5" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
    </svg>
  )
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-3" aria-hidden="true">
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" strokeLinejoin="round" />
    </svg>
  )
}

function BookmarkIcon({ filled = false }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" className="size-3.5" aria-hidden="true">
      <path d="M6 4h12a1 1 0 011 1v15l-7-4-7 4V5a1 1 0 011-1z" strokeLinejoin="round" />
    </svg>
  )
}

function LiveDot({ colorClass = 'bg-emerald-500' }) {
  return (
    <span className="relative flex size-2 shrink-0" aria-hidden="true">
      <span className={`absolute inline-flex size-full animate-ping rounded-full opacity-70 ${colorClass}`} />
      <span className={`relative inline-flex size-2 rounded-full ${colorClass}`} />
    </span>
  )
}

function normalizeStateName(raw = '') {
  const s = String(raw).replace(/^NCT of /i, '').trim()
  if (/jammu.*kashmir/i.test(s)) return 'Jammu & Kashmir'
  if (/arunanchal/i.test(s)) return 'Arunachal Pradesh'
  if (/dadara|dadra|daman/i.test(s)) return 'Dadra & Nagar Haveli'
  if (/andaman/i.test(s)) return 'Andaman & Nicobar'
  return s
}

function stateToSlug(stateName = '') {
  const norm = normalizeStateName(stateName)
  if (STATE_META[norm]) return STATE_META[norm].slug
  return norm.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const ts = new Date(dateStr).getTime()
  if (Number.isNaN(ts)) return ''
  const mins = Math.max(0, Math.floor((Date.now() - ts) / 60000))
  if (mins < 2) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function aqiInfo(aqi) {
  if (aqi == null) return { label: 'N/A', badge: 'outline' }
  if (aqi <= 50) return { label: `AQI ${aqi} Good`, badge: 'new' }
  if (aqi <= 100) return { label: `AQI ${aqi} Mod`, badge: 'improved' }
  return { label: `AQI ${aqi} High`, badge: 'removed' }
}

function tempFillColor(temp) {
  if (temp == null) return '#64748b'
  if (temp >= 38) return '#ef4444'
  if (temp >= 31) return '#f97316'
  if (temp >= 23) return '#22c55e'
  if (temp >= 14) return '#06b6d4'
  return '#3b82f6'
}

function openSearchModal(tab = 'search', query = '') {
  window.dispatchEvent(new CustomEvent('bm-open-search', { detail: { tab, query } }))
}

function askBharatAi(prompt) {
  window.dispatchEvent(new CustomEvent('bm-ask-ai', { detail: { prompt } }))
}

function MapFlyController({ targetState, incident, geography }) {
  const map = useMap()
  const reduce = useStore(s => s.reducedMotion === 'reduce')
  useEffect(() => {
    const move = () => {
      const options = { animate: !reduce && !window.matchMedia('(prefers-reduced-motion: reduce)').matches, duration: .74 }
      const target = STATE_META[normalizeStateName(targetState)]
      if (incident?.pos) {
        map.flyTo(incident.pos, Math.max(6.5, map.getZoom()), options)
      } else if (target) {
        const feature = geography?.features.find(f => normalizeStateName(f.properties?.name) === targetState)
        if (feature) map.flyToBounds(L.geoJSON(feature).getBounds(), { ...options, padding: [32,32], maxZoom: 8 })
        else map.flyTo(target.pos, 6.4, options)
      } else {
        map.flyToBounds([[6.4,68],[37.5,97.5]], { ...options, padding: [18,18] })
      }
    }
    move()
    map.on('resize', move)
    return () => { map.off('resize', move) }
  }, [map, targetState, incident, geography, reduce])
  return null
}

function ChannelAvatar({ channel }) {
  const [failed, setFailed] = useState(false)
  const initials =
    (channel?.name || 'TV')
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'TV'

  if (channel?.avatar && !failed) {
    return (
      <img
        src={channel.avatar}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`size-9 shrink-0 rounded-full bg-stage object-cover ${
          channel?.isLive
            ? 'ring-2 ring-red-500/70 ring-offset-2 ring-offset-surface'
            : 'border border-border'
        }`}
      />
    )
  }

  return (
    <span
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-stage font-mono text-[10px] font-semibold text-muted-foreground ${
        channel?.isLive ? 'ring-2 ring-red-500/70 ring-offset-2 ring-offset-surface' : 'border border-border'
      }`}
    >
      {initials}
    </span>
  )
}

function IstLiveClockPill() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="font-mono text-caption font-semibold tabular-nums">
      {now.toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })}{' '}
      IST
    </span>
  )
}

function IstMastheadBanner({ activeState, weather, onNavigate, onAskAi }) {
  const { user } = useAuth()
  const { greeting, hour, stamp } = useIndiaDay()
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'India'
  const interests = useStore(state => state.selectedFeatures)
  const shortcuts = [
    ['Newsroom', ['liveNews', 'news', 'currentAffairs', 'webcams'], () => onNavigate('/news')],
    ['Markets', ['markets', 'economy'], () => onNavigate('/economy')],
    ['Weather', ['weather'], () => onNavigate('/weather')],
    ['Festivals', ['entertainment'], () => onNavigate('/festivals')],
    ['Map', ['map'], () => document.getElementById('india-map')?.scrollIntoView({ block: 'start' })],
    ['Ask AI ✦', ['ai'], () => onAskAi('Give me a sharp 3-point briefing on top news across India right now.')],
  ]
  const priority = ([, topics]) => Number(topics.some(topic => interests.includes(topic)))
  const greetingHi = hour < 12 ? 'सुप्रभात' : hour < 17 ? 'नमस्ते' : 'शुभ संध्या'

  return (
    <div className="edition-mast edition-home">
      <EditionLandscape region={activeState} weather={weather} format="strip" inset />
      <div className="edition-heading">
        <div className="edition-label">{greetingHi} · {stamp}</div>
        <h1 className="edition-title">{greeting}, {firstName}</h1>
        <p>Your daily briefing for <strong>{activeState}</strong>.</p>
      </div>
      <div className="edition-quick">
        <GlassCard tint={0.74} optics={NO_BEND_OPTICS} className="w-full max-w-md rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] opacity-75">
              <LiveDot colorClass="bg-emerald-500" />
              <span>Indian Standard Time</span>
            </div>
            <IstLiveClockPill />
          </div>
          <div className="edition-shortcuts mt-3">
            {shortcuts.sort((a, b) => priority(b) - priority(a)).map(([label, , handler]) => (
              <button
                key={label}
                type="button"
                onClick={handler}
                className="press rounded-full border border-current/20 bg-white/35 px-3 py-1 text-xs font-medium backdrop-blur-md transition-colors hover:bg-white/55 dark:bg-black/30 dark:hover:bg-black/45"
              >
                {label}
              </button>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { theme, selectedMapState, setSelectedMapState, homeState, setHomeState, bookmarks, toggleBookmark, isBookmarked, pinnedChannel, setPinnedChannel } =
    useStore()
  const { user } = useAuth()
  const isDark = theme === 'dark'
  const reduceMotion = useStore(state => state.reducedMotion === 'reduce')
  const isVip = user?.tier === 'vip'

  const activeState = selectedMapState || homeState || 'Delhi'
  const activeStateSlug = stateToSlug(activeState)

  const [homeDesk, setHomeDesk] = useState('national')
  const [selectedIncident, setSelectedIncident] = useState(null)
  const [hoveredState, setHoveredState] = useState('')
  const [mapStyle, setMapStyle] = useState('atlas')
  const [mapMode, setMapMode] = useState('alerts')
  const [showInfraBar, setShowInfraBar] = useState(false)
  const [activeChannelModal, setActiveChannelModal] = useState(null)
  const [speaking, setSpeaking] = useState(false)
  const [copiedBrief, setCopiedBrief] = useState(false)

  const [layers, setLayers] = useState({
    earthquakes: true,
    natural: true,
    newsAlerts: true,
    monuments: false,
    military: false,
    nuclear: false,
    space: false,
    parks: false,
    infra: false,
    ports: false,
    tech: false,
    airports: false,
  })

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const toggleLayer = (key) => setLayers((prev) => ({ ...prev, [key]: !prev[key] }))

  const setAllInfraLayers = (enabled) => {
    setLayers((prev) => {
      const next = { ...prev }
      for (const opt of INFRA_LAYER_OPTIONS) next[opt.key] = enabled
      return next
    })
  }

  const chooseActiveState = (stateName) => {
    const normalized = normalizeStateName(stateName)
    setSelectedIncident(null)
    setHoveredState('')
    setSelectedMapState(normalized)
    if (normalized) setHomeState(normalized)
  }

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

  const { data: dashboard, isError: isApiError } = useQuery({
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

  const { data: vipInsightsData } = useQuery({
    queryKey: ['vip-insights'],
    enabled: isVip,
    queryFn: () => fetch('/api/vip/insights', { credentials: 'include' }).then((r) => r.json()),
    staleTime: 15 * 60 * 1000,
    retry: 1,
  })

  const { data: telemetryData } = useQuery({
    queryKey: ['live-telemetry'],
    queryFn: fetchTelemetry,
    staleTime: 10 * 60 * 1000,
    retry: 1,
  })

  const { data: nationalFeed, isLoading: loadingNational } = useQuery({
    queryKey: ['home-national-pulse'],
    queryFn: () => fetchNews('national', 1, ''),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  const activeFeedSlug = homeDesk === 'state' ? activeStateSlug : homeDesk
  const { data: deskFeed, isLoading: loadingDeskFeed } = useQuery({
    queryKey: ['home-desk-feed', activeFeedSlug],
    queryFn: () => fetchNews(activeFeedSlug, 1, ''),
    staleTime: 3 * 60 * 1000,
    retry: 1,
  })

  const { data: selectedStateNews, isFetching: loadingStateNews } = useQuery({
    queryKey: ['map-state-news', activeStateSlug],
    enabled: Boolean(activeStateSlug),
    queryFn: () => fetchNews(activeStateSlug, 1, ''),
    staleTime: 5 * 60 * 1000,
  })

  const { data: batchStatesWeather, isLoading: weatherLoading } = useQuery({
    queryKey: ['all-states-weather'],
    queryFn: fetchAllStatesWeather,
    staleTime: 15 * 60 * 1000,
  })

  const { data: liveMarkets } = useQuery({
    queryKey: ['home-markets-live'],
    queryFn: fetchLiveMarkets,
    staleTime: 5 * 60 * 1000,
  })

  const { data: holidaysData } = useQuery({
    queryKey: ['in-holidays'],
    queryFn: fetchHolidays,
    staleTime: 6 * 60 * 60 * 1000,
  })

  const { data: cricketData } = useQuery({
    queryKey: ['cricket-live'],
    queryFn: () => fetch('/api/cricket/live').then((r) => r.json()),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  const { data: streamsData } = useQuery({
    queryKey: ['live-streams'],
    queryFn: fetchLiveStreams,
    staleTime: 10 * 60 * 1000,
  })

  const weatherByStateMap = useMemo(() => {
    const map = {}
    for (const st of batchStatesWeather?.states || []) {
      map[normalizeStateName(st.state).toLowerCase()] = st
    }
    return map
  }, [batchStatesWeather])

  const activeStateWx = weatherByStateMap[normalizeStateName(activeState).toLowerCase()] || null

  const sensex = useMemo(
    () => (liveMarkets?.indices || []).find((i) => i.symbol === '^BSESN' || /sensex/i.test(i.label)),
    [liveMarkets]
  )
  const nifty = useMemo(
    () => (liveMarkets?.indices || []).find((i) => i.symbol === '^NSEI' || /nifty 50/i.test(i.label)),
    [liveMarkets]
  )
  const usdInr = liveMarkets?.forex?.usdInr || null
  const nextHoliday = holidaysData?.holidays?.[0] || null

  const freeIncidents = telemetryData?.incidents?.length > 0 ? telemetryData.incidents : []
  const rawIncidents = isVip
    ? vipIncidentData?.incidents?.length > 0
      ? vipIncidentData.incidents
      : freeIncidents
    : !isApiError && normalHasKey && dashboard?.incidents?.length > 0
      ? dashboard.incidents
      : freeIncidents

  const INCIDENTS = rawIncidents.filter((inc) => {
    if (!Array.isArray(inc?.pos) || inc.pos.length !== 2 || !inc.pos.every(Number.isFinite)) return false
    const idStr = String(inc.id || '')
    const srcStr = String(inc.source || '')
    if (idStr.startsWith('usgs-') || /USGS/i.test(srcStr)) return layers.earthquakes
    if (idStr.startsWith('eonet-') || /NASA/i.test(srcStr)) return layers.natural
    return layers.newsAlerts
  })

  const liveEvents = dashboard?.events || []
  const isAiLive = isVip ? vipIncidentData?.incidents?.length > 0 : !!(dashboard?.incidents?.length > 0)
  const isLiveTelemetry = isAiLive || (telemetryData?.incidents?.length || 0) > 0

  const deskArticles = deskFeed?.articles || []
  const leadArticle = deskArticles[0] || null
  const secondaryArticles = deskArticles.slice(1, 8)
  const activeDeskConfig = DESK_TABS.find((d) => d.id === homeDesk) || DESK_TABS[0]

  const featuredChannels = useMemo(() => {
    const all = streamsData?.channels || []
    if (all.length === 0) return []
    const normState = normalizeStateName(activeState).toLowerCase()
    const sorted = [...all].sort((a, b) => {
      const aState = String(a.state || '').toLowerCase() === normState ? 2 : a.state === 'National' ? 1 : 0
      const bState = String(b.state || '').toLowerCase() === normState ? 2 : b.state === 'National' ? 1 : 0
      const aLive = a.isLive ? 1 : 0
      const bLive = b.isLive ? 1 : 0
      return bLive - aLive || bState - aState
    })
    return sorted.slice(0, 6)
  }, [streamsData, activeState])

  const fallbackTopics = (nationalFeed?.articles || []).slice(0, 6).map((a) => ({
    label: a.title,
    link: a.link,
  }))
  const fallbackHashtags = [
    ...new Set(
      (nationalFeed?.articles || [])
        .flatMap((a) => [a.category, a.state, ...(a.tags || [])])
        .filter((tag) => tag && tag !== 'India')
        .map((tag) => `#${String(tag).replace(/[^a-zA-Z0-9]/g, '')}`)
        .filter((tag) => tag.length > 2)
    ),
  ].slice(0, 12)

  const vipHashtags = isVip
    ? [...new Set((vipInsightsData?.insights || []).flatMap((ins) => ins.hashtags || []))].slice(0, 12)
    : []
  const vipTrending = isVip
    ? [...new Set((vipInsightsData?.insights || []).flatMap((ins) => ins.keyThemes || []))].slice(0, 6)
    : []

  const pulseTopics =
    isVip && vipTrending.length > 0
      ? vipTrending.slice(0, 6).map((tStr) => ({ label: tStr }))
      : dashboard?.insights?.trending?.length > 0
        ? dashboard.insights.trending.slice(0, 6).map((tStr) => ({ label: tStr }))
        : fallbackTopics

  const pulseHashtags =
    isVip && vipHashtags.length > 0
      ? vipHashtags
      : dashboard?.hashtags?.length > 0
        ? dashboard.hashtags
        : fallbackHashtags

  const infraActiveCount = INFRA_LAYER_OPTIONS.filter((o) => layers[o.key]).length

  const toggleListenBrief = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const items = deskArticles.slice(0, 5)
    if (items.length === 0) return
    window.speechSynthesis.cancel()
    const intro = `Bharat Monitor ${homeDesk === 'state' ? activeState : activeDeskConfig.label} briefing. `
    const body = items.map((a, idx) => `Headline ${idx + 1}: ${a.title}.`).join(' ')
    const utter = new SpeechSynthesisUtterance(intro + body)
    utter.lang = 'en-IN'
    utter.rate = 1.02
    utter.onend = () => setSpeaking(false)
    utter.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utter)
  }

  const copyMorningBrief = () => {
    const lines = [
      `BHARAT MONITOR · INDIA BRIEFING (${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })})`,
      sensex?.price
        ? `Markets: Sensex ${sensex.price.toLocaleString('en-IN')} (${sensex.pct >= 0 ? '+' : ''}${sensex.pct}%) | Nifty ${nifty?.price?.toLocaleString('en-IN') || '—'}${usdInr ? ` | USD/INR ₹${usdInr}` : ''}`
        : '',
      activeStateWx ? `${activeState} Weather: ${activeStateWx.temp}°C ${activeStateWx.condition} (US AQI ${activeStateWx.usAqi ?? 'N/A'})` : '',
      nextHoliday ? `Next Holiday: ${nextHoliday.name} (${nextHoliday.date})` : '',
      '',
      `Top ${homeDesk === 'state' ? activeState : activeDeskConfig.label} Headlines:`,
      ...deskArticles.slice(0, 5).map((a, i) => `${i + 1}. ${a.title} [${a.source}]`),
    ].filter((l) => l !== '')
    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      setCopiedBrief(true)
      setTimeout(() => setCopiedBrief(false), 2000)
    })
  }

  const goToDeskRoute = () => {
    if (activeDeskConfig.route) {
      navigate(activeDeskConfig.route)
      return
    }
    if (homeDesk === 'state') {
      navigate(`/news?desk=state&state=${encodeURIComponent(activeStateSlug)}`)
      return
    }
    navigate(`/news?desk=${encodeURIComponent(activeDeskConfig.newsDesk || 'national')}`)
  }

  const defaultStateStyle = (feature) => {
    const stName = normalizeStateName(feature?.properties?.name || '').toLowerCase()
    const isSelected = stName === normalizeStateName(activeState).toLowerCase()
    if (mapMode === 'alerts' && mapStyle === 'atlas') {
      return {
        fillColor: isSelected ? '#efa65f' : isDark ? '#1d5160' : '#b1d7cc',
        fillOpacity: isSelected ? .97 : .89,
        color: isSelected ? '#ffe2a7' : isDark ? '#65adbb' : '#29706b',
        weight: isSelected ? 2.1 : .85,
        opacity: .95,
      }
    }
    if (mapMode === 'weather') {
      const wx = weatherByStateMap[stName]
      return {
        fillColor: tempFillColor(wx?.temp),
        fillOpacity: isSelected ? 0.55 : 0.34,
        color: isSelected ? '#ffffff' : isDark ? '#475569' : '#64748b',
        weight: isSelected ? 2 : 0.9,
        opacity: 0.85,
      }
    }
    return {
      fillColor: isSelected ? '#0ea5e9' : isDark ? '#38bdf8' : '#0284c7',
      fillOpacity: isSelected ? (isDark ? 0.24 : 0.2) : isDark ? 0.06 : 0.05,
      color: isSelected ? (isDark ? '#38bdf8' : '#0284c7') : isDark ? '#64748b' : '#475569',
      weight: isSelected ? 2 : 1,
      opacity: isSelected ? 0.95 : 0.65,
    }
  }

  const totalArticles = telemetryData?.stats?.totalArticles || 0
  const alertCount = INCIDENTS.filter((i) => i.type === 'alert').length
  const warnCount = INCIDENTS.filter((i) => i.type === 'warn').length
  const activeAqi = aqiInfo(activeStateWx?.usAqi)
  const briefing = [...(selectedStateNews?.articles || []).slice(0, 2), ...(nationalFeed?.articles || [])]
    .filter((item, index, items) => item.title && items.findIndex(other => other.title === item.title) === index)
    .slice(0, 5)

  return (
    <div className="min-w-0">
      {/* ── Visual Masthead Showcase: Living India Art Canvas ── */}
      <IstMastheadBanner weather={activeStateWx} activeState={activeState} onNavigate={navigate} onAskAi={askBharatAi} />

      <DailyBrief key={activeState} stories={briefing} region={activeState} weather={activeStateWx}
        market={sensex} holiday={nextHoliday} loading={loadingNational || loadingStateNews}
        vip={vipInsightsData?.insights?.find(item => item.category === 'national')?.summary} />
      <div className="page edition-pulse">
        <div>
          <div className="bm-stagger relative z-10 grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            <button
              type="button"
              onClick={() => navigate('/economy')}
              className="press group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-border bg-surface/88 p-4 text-left backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-emerald-500/12 blur-2xl transition-opacity group-hover:opacity-100"
              />
              <div className="relative flex items-center justify-between gap-2">
                <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  Markets Pulse
                </span>
                {sensex?.pct != null ? (
                  <Badge variant={sensex.pct >= 0 ? 'new' : 'removed'} size="sm">
                    {sensex.pct >= 0 ? `+${sensex.pct}%` : `${sensex.pct}%`}
                  </Badge>
                ) : (
                  <Badge variant="outline" size="sm">Markets →</Badge>
                )}
              </div>
              <div className="relative mt-2.5 flex items-baseline gap-2">
                <span className="font-display text-[28px] leading-none font-medium tracking-tight text-foreground tabular-nums">
                  {sensex?.price ? <NumberFlow value={sensex.price} locales="en-IN" /> : '—'}
                </span>
                <span className="font-mono text-micro text-muted-foreground">SENSEX</span>
              </div>
              <div className="relative mt-2 flex items-center justify-between font-mono text-[11px] text-muted-foreground tabular-nums">
                <span>Nifty {nifty?.price ? nifty.price.toLocaleString('en-IN') : '—'}</span>
                <span>{usdInr ? `₹${usdInr}/$` : 'INR Spot'}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/weather')}
              className="press group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-border bg-surface/88 p-4 text-left backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-sky-500/15 blur-2xl"
              />
              <div className="relative flex items-center justify-between gap-2">
                <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  {activeState} Weather
                </span>
                <Badge variant={activeAqi.badge} size="sm">
                  {activeAqi.label}
                </Badge>
              </div>
              <div className="relative mt-2.5 flex items-baseline gap-2">
                {activeStateWx ? (
                  <span className="flex items-center gap-1.5 font-display text-[28px] leading-none font-medium tracking-tight text-foreground tabular-nums">
                    <span>{activeStateWx.emoji}</span>
                    <NumberFlow value={activeStateWx.temp} suffix="°C" />
                  </span>
                ) : (
                  <span className="font-display text-2xl font-medium text-foreground">{weatherLoading ? 'Loading…' : 'Unavailable'}</span>
                )}
              </div>
              <div className="relative mt-2 flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                <span className="truncate">{activeStateWx?.condition || 'Open-Meteo'}</span>
                <span>Forecast →</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/festivals')}
              className="press group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-border bg-surface/88 p-4 text-left backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-amber-500/15 blur-2xl"
              />
              <div className="relative flex items-center justify-between gap-2">
                <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  Next Holiday
                </span>
                {nextHoliday ? (
                  <Badge variant={nextHoliday.daysUntil <= 3 ? 'new' : 'outline'} size="sm">
                    {nextHoliday.daysUntil === 0 ? 'Today' : `In ${nextHoliday.daysUntil}d`}
                  </Badge>
                ) : (
                  <Badge variant="outline" size="sm">Calendar</Badge>
                )}
              </div>
              <div className="relative mt-2.5 truncate font-display text-[22px] leading-tight font-medium tracking-tight text-foreground">
                {nextHoliday?.name || 'Cultural Calendar'}
              </div>
              <div className="relative mt-2 flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                <span>{nextHoliday?.date || 'Indian public holidays'}</span>
                <span>All dates →</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/news')}
              className="press group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-border bg-surface/88 p-4 text-left backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-rose-500/14 blur-2xl"
              />
              <div className="relative flex items-center justify-between gap-2">
                <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  Feed &amp; Alerts
                </span>
                <Badge variant={alertCount > 0 ? 'removed' : 'new'} size="sm">
                  {alertCount} {alertCount === 1 ? 'alert' : 'alerts'} · {warnCount} {warnCount === 1 ? 'warning' : 'warnings'}
                </Badge>
              </div>
              <div className="relative mt-2.5 flex items-baseline gap-2">
                <span className="font-display text-[28px] leading-none font-medium tracking-tight text-foreground tabular-nums">
                  {totalArticles > 0 ? <NumberFlow value={totalArticles} locales="en-IN" /> : '—'}
                </span>
                <span className="font-mono text-micro text-muted-foreground">
                  stories
                </span>
              </div>
              <div className="relative mt-2 flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                <span>36 States · USGS · NASA</span>
                <span>Open Newsroom →</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <section id="india-map" className="page scroll-mt-16 atlas-section">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="bm-eyebrow mb-1 flex items-center gap-2">
              <LotusMedallion className="size-3.5 text-foreground/75" />
              <span>36 states &amp; union territories</span>
            </div>
            <h2 className="font-display text-[clamp(1.375rem,1.1rem+0.9vw,1.75rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
              {t('sections.incidentMap', 'Incident & weather map')}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select className="atlas-select" aria-label="Explore a state" value={selectedMapState} onChange={e=>chooseActiveState(e.target.value)}>
              <option value="">All India</option>
              {Object.keys(STATE_META).map(name=><option key={name}>{name}</option>)}
            </select>
            {hoveredState ? (
              <Badge variant="outline" size="sm">
                {hoveredState}
                {mapMode === 'weather' && weatherByStateMap[normalizeStateName(hoveredState).toLowerCase()]
                  ? ` · ${weatherByStateMap[normalizeStateName(hoveredState).toLowerCase()].temp}°C`
                  : ''}
              </Badge>
            ) : null}
            {isLiveTelemetry ? (
              <Badge variant="new" size="sm">
                {isAiLive ? 'AI + live feeds' : 'Live reports'}
              </Badge>
            ) : null}
          </div>
        </div>

        <div className="rounded-[28px] bg-stage p-2.5 sm:p-3.5">
          <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_330px]">
            <div className="min-w-0 overflow-hidden rounded-[22px] border border-border bg-surface/95">
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border px-4 py-3">
                <div className="inline-flex rounded-full border border-border bg-stage p-0.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setMapMode('alerts')}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      mapMode === 'alerts'
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Safety &amp; Alerts
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapMode('weather')}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      mapMode === 'weather'
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Temp &amp; AQI Overlay
                  </button>
                </div>

                <div className="inline-flex rounded-full border border-border bg-stage p-0.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setMapStyle('atlas')}
                    aria-pressed={mapStyle === 'atlas'} className="atlas-toggle">
                    Atlas
                  </button>
                  <button type="button"
                    onClick={() => setMapStyle('gray')}
                    className={`rounded-full px-2.5 py-1 transition-colors ${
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
                    className={`rounded-full px-2.5 py-1 transition-colors ${
                      mapStyle === 'street'
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Detailed
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2 border-b border-border bg-stage/55 px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {LIVE_LAYER_OPTIONS.map(({ key, label, color }) => {
                    const active = layers[key]
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleLayer(key)}
                        className={`press inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-caption font-medium transition-colors ${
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

                  <button
                    type="button"
                    onClick={() => setShowInfraBar((v) => !v)}
                    className={`press ml-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                      infraActiveCount > 0 || showInfraBar
                        ? 'border-foreground/40 bg-surface text-foreground'
                        : 'border-border bg-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>Landmarks &amp; Infra</span>
                    <span className="opacity-70">
                      ({infraActiveCount}/9) {showInfraBar ? '▴' : '▾'}
                    </span>
                  </button>
                </div>

                {showInfraBar ? (
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-2">
                    {INFRA_LAYER_OPTIONS.map(({ key, label, color }) => {
                      const active = layers[key]
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleLayer(key)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                            active
                              ? 'border-foreground/30 bg-surface text-foreground'
                              : 'border-border bg-transparent text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <span
                            className="size-1.5 rounded-full"
                            style={{ backgroundColor: active ? color : 'currentColor', opacity: active ? 1 : 0.35 }}
                          />
                          {label}
                        </button>
                      )
                    })}
                    <button
                      type="button"
                      onClick={() => setAllInfraLayers(infraActiveCount === 0)}
                      className="ml-auto font-mono text-[10px] text-foreground underline underline-offset-4"
                    >
                      {infraActiveCount === 0 ? 'Show all' : 'Hide all'}
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="atlas-canvas relative w-full overflow-hidden" data-map={mapStyle}>
                <MapContainer
                  center={[22.6, 82.8]}
                  zoom={4.5}
                  zoomSnap={0.25}
                  zoomDelta={0.5}
                  style={{ height: '100%', width: '100%' }}
                  minZoom={2.5}
                  scrollWheelZoom={false}
                  maxZoom={11}
                  zoomControl
                  attributionControl
                  zoomAnimation={!reduceMotion}
                >
                  <MapFlyController targetState={selectedMapState} incident={selectedIncident} geography={indiaStatesGeo} />
                  {mapStyle === 'atlas' ? null : mapStyle === 'street' ? (
                    <TileLayer attribution="© OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  ) : (
                    <>
                      <TileLayer
                        zIndex={1} attribution="Esri"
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

                  {mapStyle === 'atlas' && indiaOutlineGeo && (
                    <GeoJSON data={indiaOutlineGeo} interactive={false} style={{ className: 'atlas-depth', fill: false, weight: 6, color: isDark ? '#0d3543' : '#7eb0a9' }} />
                  )}
                  {indiaStatesGeo ? (
                    <GeoJSON
                      key={`states-${mapStyle}-${batchStatesWeather?.updatedAt || Object.keys(weatherByStateMap).length}-${isDark ? 'd' : 'l'}-${mapMode}-${activeState}`}
                      data={indiaStatesGeo}
                      style={defaultStateStyle}
                      onEachFeature={(feature, layer) => {
                        const stateName = feature.properties?.name || ''
                        const norm = normalizeStateName(stateName)
                        const wx = weatherByStateMap[norm.toLowerCase()]
                        if (stateName) {
                          const tip = wx
                            ? `${norm} · ${wx.emoji} ${wx.temp}°C${wx.usAqi != null ? ` · AQI ${wx.usAqi}` : ''}`
                            : norm
                          layer.bindTooltip(tip, { sticky: true, direction: 'top' })
                        }
                        layer.on({
                          mouseover: (e) => {
                            setHoveredState(norm)
                            e.target.setStyle({
                              fillOpacity: mapStyle === 'atlas' ? .66 : mapMode === 'weather' ? 0.65 : isDark ? 0.22 : 0.18,
                              weight: 2,
                              color: isDark ? '#ffc28a' : '#aa431b',
                            })
                          },
                          mouseout: (e) => {
                            setHoveredState('')
                            e.target.setStyle(defaultStateStyle(feature))
                          },
                          click: () => {
                            if (stateName) chooseActiveState(stateName)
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

                  <Pane name="atlas-incidents" style={{ zIndex: 460 }}>
                  {INCIDENTS.map((inc) => (
                    <CircleMarker
                      key={inc.id}
                      center={inc.pos}
                      radius={selectedIncident?.id === inc.id ? 11 : 6}
                      pathOptions={{
                        className: `atlas-beacon pulse-svg-${inc.type}`,
                        color: TYPE[inc.type],
                        fillColor: TYPE[inc.type],
                        fillOpacity: 0.88,
                        weight: 2,
                      }}
                      eventHandlers={{
                        click: () => setSelectedIncident(selectedIncident?.id === inc.id ? null : inc),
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
                      (e) => e.pos && Array.isArray(e.pos) && e.pos.length === 2 && e.pos.every(Number.isFinite) && e.pos[0] !== 22.0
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

                  </Pane>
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
                {mapStyle === 'atlas' && <span className="atlas-compass" aria-hidden="true">N<svg width="31" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor"/><path d="m16 0 5 23-5-5-5 5Z" fill="currentColor"/></svg></span>}
                {selectedMapState && <button className="atlas-reset" type="button" onClick={() => chooseActiveState('')}>All India ↗</button>}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-4 py-2.5">
                {mapMode === 'weather' ? (
                  <div className="flex flex-wrap items-center gap-3 font-mono text-micro text-muted-foreground">
                    {[
                      ['#3b82f6', '<14°C'],
                      ['#06b6d4', '14–22°C'],
                      ['#22c55e', '23–30°C'],
                      ['#f97316', '31–37°C'],
                      ['#ef4444', '38°C+'],
                    ].map(([c, lbl]) => (
                      <span key={lbl} className="inline-flex items-center gap-1.5">
                        <span className="size-2 rounded-full" style={{ backgroundColor: c }} />
                        {lbl}
                      </span>
                    ))}
                  </div>
                ) : (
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
                )}
                <span className="font-mono text-[10px] text-muted-foreground">
                  Click any state to inspect · {selectedMapState ? `Focused: ${selectedMapState}` : 'All India'}
                </span>
              </div>
            </div>

            {/* Selected region and current reports */}
            <aside className="flex flex-col gap-2.5 lg:sticky lg:top-20 lg:max-h-[720px] lg:overflow-y-auto lg:pr-1">
              <div className="atlas-region">
                <div className="atlas-print">
                  <EditionLandscape key={activeState} region={activeState} weather={activeStateWx} format="strip" />
                  <h3>{activeState}</h3>
                </div>
                <div className="atlas-region-copy">
                  {activeStateWx && <p>{activeStateWx.temp}°C · {activeStateWx.condition}{activeStateWx.usAqi != null && ' · AQI ' + activeStateWx.usAqi}</p>}
                  {selectedStateNews?.articles?.[0] && <strong>{selectedStateNews.articles[0].title}</strong>}
                  <button onClick={() => navigate('/news?desk=state&state=' + encodeURIComponent(activeStateSlug))}>Regional headlines →</button>
                </div>
              </div>
              {!INCIDENTS.length && <p className="p-3 text-caption text-muted-foreground">No reports available for the selected layers.</p>}
              <div className="flex items-center justify-between rounded-2xl border border-border bg-surface/90 px-4 py-3 backdrop-blur-xl">
                <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  Latest alerts
                </span>
                {selectedMapState ? (
                  <button
                    type="button"
                    onClick={() => chooseActiveState('')}
                    className="font-mono text-[10px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
                  >
                    Reset Zoom
                  </button>
                ) : null}
              </div>

              {normalHasKey && isApiError ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/40 bg-surface px-3.5 py-2.5 text-caption">
                  <span className="text-red-500">AI key error — telemetry remains active.</span>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('bm-open-settings'))}
                    className="shrink-0 font-mono text-[10px] text-foreground underline underline-offset-4"
                  >
                    Fix Key
                  </button>
                </div>
              ) : null}

              {INCIDENTS.map((inc) => {
                const isSelected = selectedIncident?.id === inc.id
                const cardClass =
                  inc.type === 'alert'
                    ? 'alert-card-alert'
                    : inc.type === 'warn'
                      ? 'alert-card-warn'
                      : 'alert-card-safe'
                return (
                  <div
                    key={inc.id}
                    role="button" tabIndex={0} aria-pressed={isSelected}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setSelectedIncident(isSelected ? null : inc)
                      }
                    }}
                    onClick={() => setSelectedIncident(isSelected ? null : inc)}
                    className={`alert-card ${cardClass} ${isSelected ? 'border-foreground bg-muted' : ''}`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Badge variant={TYPE_VARIANT[inc.type] || 'outline'} size="sm">
                          {inc.type === 'alert'
                            ? t('common.alert', 'ALERT')
                            : inc.type === 'warn'
                              ? t('common.warning', 'WARNING')
                              : t('common.safe', 'SAFE')}
                        </Badge>
                        {inc.source ? (
                          <span className="font-mono text-[10px] text-muted-foreground">{inc.source}</span>
                        ) : null}
                      </div>
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: TYPE[inc.type] }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="text-body-sm font-medium text-foreground">{inc.name}</div>
                    <div className="mt-1 line-clamp-2 text-caption leading-relaxed text-muted-foreground">
                      {inc.desc}
                    </div>
                  </div>
                )
              })}
            </aside>
          </div>
        </div>
      </section>

      <div className="page border-t border-rail py-6">
        <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          {/* Top stories inside ClearPress Stage Frame */}
          <div className="min-w-0">
            <section className="min-w-0 overflow-hidden rounded-[22px] border border-border bg-surface/92 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <LiveDot colorClass="bg-emerald-500" />
                  <h2 className="font-display text-lg font-medium tracking-tight text-foreground">
                    Top stories
                  </h2>
                  <span className="rounded-full border border-border bg-stage px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {homeDesk === 'state' ? activeState : activeDeskConfig.label}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleListenBrief}
                    disabled={deskArticles.length === 0}
                    className={`press inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] transition-colors disabled:opacity-40 ${
                      speaking
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border bg-stage text-foreground hover:border-foreground/40'
                    }`}
                  >
                    <VolumeIcon active={speaking} />
                    <span>{speaking ? 'Stop' : 'Listen Brief'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={copyMorningBrief}
                    disabled={deskArticles.length === 0}
                    className="press inline-flex items-center gap-1.5 rounded-full border border-border bg-stage px-3 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                  >
                    <CopyIcon copied={copiedBrief} />
                    <span>{copiedBrief ? 'Copied' : 'Copy Digest'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={goToDeskRoute}
                    className="press rounded-full bg-foreground px-3.5 py-1 font-mono text-[11px] font-medium text-background transition-opacity hover:opacity-90"
                  >
                    Full Desk →
                  </button>
                </div>
              </div>

              <div className="flex gap-1.5 overflow-x-auto border-b border-border bg-stage/55 px-4 py-2.5 sm:px-5">
                {DESK_TABS.map((tab) => {
                  const active = homeDesk === tab.id
                  const tabLabel = tab.id === 'state' ? `State: ${activeState}` : tab.label
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setHomeDesk(tab.id)}
                      className={`press shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-caption font-medium transition-all ${
                        active
                          ? 'border-foreground bg-foreground text-background shadow-xs'
                          : 'border-border bg-surface/85 text-muted-foreground hover:border-foreground/25 hover:text-foreground'
                      }`}
                    >
                      {tabLabel}
                    </button>
                  )
                })}
              </div>

              {loadingDeskFeed ? (
                <div className="flex flex-col gap-3 p-5">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="skeleton h-16 rounded-xl" />
                  ))}
                </div>
              ) : !leadArticle ? (
                <div className="p-10 text-center">
                  <p className="font-mono text-caption text-muted-foreground">
                    Warming up {homeDesk === 'state' ? activeState : activeDeskConfig.label} feed…
                  </p>
                </div>
              ) : (
                <div>
                  {/* Featured Lead Story */}
                  <div className="border-b border-border bg-background/45 p-4 sm:p-5">
                    <div className="rounded-2xl border border-border/80 bg-surface/80 p-3.5 sm:p-4">
                      <div
                        className={
                          leadArticle.thumbnail
                            ? 'grid grid-cols-1 gap-4 sm:grid-cols-[210px_minmax(0,1fr)]'
                            : 'grid grid-cols-1'
                        }
                      >
                        {leadArticle.thumbnail ? (
                          <div className="group/img aspect-[16/10] overflow-hidden rounded-xl border border-border bg-stage sm:aspect-auto sm:h-40">
                            <img
                              src={leadArticle.thumbnail}
                              alt=""
                              loading="lazy"
                              className="size-full object-cover transition-transform duration-300 group-hover/img:scale-[1.03]"
                            />
                          </div>
                        ) : null}

                        <div className="min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="mb-2 flex flex-wrap items-center gap-1.5">
                              <Badge variant="solid" size="sm">Lead Story</Badge>
                              {leadArticle.category ? (
                                <Badge variant="outline" size="sm">{leadArticle.category}</Badge>
                              ) : null}
                              <span className="ml-auto font-mono text-[10px] text-muted-foreground tabular-nums">
                                {leadArticle.source}
                                {timeAgo(leadArticle.pubDate) ? ` · ${timeAgo(leadArticle.pubDate)}` : ''}
                              </span>
                            </div>
                            <StoryFocus article={leadArticle} />
                            <a
                              href={leadArticle.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-display text-xl font-medium leading-snug tracking-tight text-foreground no-underline hover:underline"
                            >
                              {leadArticle.title}
                            </a>
                            {leadArticle.description ? (
                              <p className="mt-2 line-clamp-2 text-caption leading-relaxed text-muted-foreground">
                                {leadArticle.description}
                              </p>
                            ) : null}
                          </div>

                          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                            <a
                              href={leadArticle.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-micro font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
                            >
                              Read full story →
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                askBharatAi(`Summarize and give key context on this headline: "${leadArticle.title}"`)
                              }
                              className="press ml-auto inline-flex items-center gap-1 rounded-lg border border-border bg-background/80 px-2.5 py-1 font-mono text-[10px] text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                            >
                              <SparkleIcon />
                              <span>Ask AI</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleBookmark(leadArticle)}
                              className="press inline-flex items-center gap-1 rounded-lg border border-border bg-background/80 px-2.5 py-1 font-mono text-[10px] text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                            >
                              <BookmarkIcon
                                filled={isBookmarked(leadArticle.id || leadArticle.link || leadArticle.title)}
                              />
                              <span>
                                {isBookmarked(leadArticle.id || leadArticle.link || leadArticle.title)
                                  ? 'Saved'
                                  : 'Save'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Scannable Headline List */}
                  <div className="divide-y divide-border/80">
                    {secondaryArticles.map((art, i) => {
                      const artKey = art.id || art.link || art.title
                      const saved = isBookmarked(artKey)
                      return (
                        <div
                          key={artKey || i}
                          className="group flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-accent/45 sm:px-5"
                        >
                          <span className="mt-0.5 min-w-5 font-mono text-[11px] text-muted-foreground tabular-nums">
                            {String(i + 2).padStart(2, '0')}
                          </span>
                          <div className="min-w-0 flex-1">
                            <a
                              href={art.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="line-clamp-2 text-body-sm font-medium leading-snug text-foreground no-underline group-hover:underline"
                            >
                              {art.title}
                            </a>
                            <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted-foreground">
                              <StoryFocus article={art} compact />
                              <span>{art.source}</span>
                              {timeAgo(art.pubDate) ? <span>· {timeAgo(art.pubDate)}</span> : null}
                              {art.state && art.state !== 'India' ? (
                                <span className="rounded bg-stage px-1.5 py-0.2 text-foreground/80">
                                  {art.state}
                                </span>
                              ) : null}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                askBharatAi(`Explain why this matters in India: "${art.title}"`)
                              }
                              aria-label="Ask AI about this story"
                              className="press inline-flex items-center gap-1 rounded-lg border border-border bg-background/70 px-2 py-1 font-mono text-[10px] text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                            >
                              <SparkleIcon />
                              <span>AI</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleBookmark(art)}
                              aria-label={saved ? 'Remove bookmark' : 'Save story'}
                              className={`press inline-flex items-center justify-center rounded-lg border px-2 py-1 transition-colors ${
                                saved
                                  ? 'border-foreground bg-foreground text-background'
                                  : 'border-border bg-background/70 text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                              }`}
                            >
                              <BookmarkIcon filled={saved} />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Rail: Liquid Glass State Spotlight + Cricket + Saved */}
          <aside className="flex min-w-0 flex-col gap-5">
            {/* Personal State Liquid Glass Spotlight Card */}
            <div className="rounded-[28px] bg-stage p-2.5 sm:p-3">
              <div className="overflow-hidden rounded-[22px] border border-border bg-surface/92">
                <div className="edition-local relative overflow-hidden p-4">
                  <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" viewBox="0 0 440 170" preserveAspectRatio="xMidYMid slice">
                    <g fill="none" stroke="currentColor" opacity=".3">
                      {Array.from({ length: 22 }, (_, i) => (
                        <path key={i} transform={'translate(0 ' + i * 11 + ')'} d="M-10 13Q52 93 115 3T241-31Q334 1 380-68T480-79" />
                      ))}
                    </g>
                  </svg>
                  <GlassCard tint={0.72} optics={NO_BEND_OPTICS} className="rounded-2xl p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] opacity-70">
                          Your state · राज्य
                        </div>
                        <div className="font-display text-lg font-medium leading-tight">
                          {activeState}
                        </div>
                      </div>
                      <select
                        aria-label="Choose Home State"
                        value={activeState}
                        onChange={(e) => chooseActiveState(e.target.value)}
                        className="h-8 max-w-[48%] rounded-full border border-current/20 bg-white/30 px-2.5 font-mono text-[10px] backdrop-blur-md focus:outline-none dark:bg-black/30"
                      >
                        {Object.keys(STATE_META).map((st) => (
                          <option key={st} value={st} className="bg-surface text-foreground">
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    {activeStateWx ? (
                      <div className="mt-3 flex items-end justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-3xl leading-none font-semibold tabular-nums">
                            {activeStateWx.emoji} <NumberFlow value={activeStateWx.temp} suffix="°C" />
                          </span>
                          <span className="text-caption opacity-80">{activeStateWx.condition}</span>
                        </div>
                        <span className="rounded-full border border-current/20 bg-white/25 px-2.5 py-0.5 font-mono text-[10px] font-semibold dark:bg-black/25">
                          {activeAqi.label}
                        </span>
                      </div>
                    ) : null}
                  </GlassCard>
                </div>

                <div className="p-4">
                  <div className="flex flex-col gap-2">
                    {loadingStateNews ? (
                      <div className="skeleton h-16 rounded-xl" />
                    ) : (selectedStateNews?.articles || []).length > 0 ? (
                      selectedStateNews.articles.slice(0, 3).map((art) => (
                        <a
                          key={art.id || art.link}
                          href={art.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl border border-border bg-background/65 px-3 py-2.5 no-underline transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:bg-background"
                        >
                          <div className="line-clamp-2 text-caption font-medium text-foreground">
                            {art.title}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                            {art.source}
                            {timeAgo(art.pubDate) ? ` · ${timeAgo(art.pubDate)}` : ''}
                          </div>
                        </a>
                      ))
                    ) : (
                      <p className="text-caption text-muted-foreground">
                        Loading news from {activeState}…
                      </p>
                    )}
                  </div>

                  <div className="mt-3.5 flex items-center justify-between border-t border-border pt-2.5 font-mono text-[11px]">
                    <button
                      type="button"
                      onClick={() => navigate(`/news?desk=state&state=${encodeURIComponent(activeStateSlug)}`)}
                      className="text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
                    >
                      All {activeState} news →
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/weather')}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      Weather &amp; AQI →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Cricket & Sports Wire */}
            <div className="rounded-[24px] border border-border bg-surface/90 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LiveDot colorClass={cricketData?.matches?.length > 0 ? 'bg-emerald-500' : 'bg-sky-500'} />
                  <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                    Cricket &amp; Match Desk
                  </span>
                </div>
                <Badge variant={cricketData?.matches?.length > 0 ? 'new' : 'outline'} size="sm">
                  {cricketData?.matches?.length > 0 ? 'Live Scores' : 'Cricket news'}
                </Badge>
              </div>

              {cricketData?.matches?.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  {cricketData.matches.slice(0, 3).map((match, i) => (
                    <div
                      key={match.id || i}
                      className="rounded-xl border border-border bg-background/65 p-3 transition-colors hover:border-border-strong"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <Badge variant="outline" size="sm">
                          {match.matchType || 'CRICKET'}
                        </Badge>
                        {match.matchStarted && !match.matchEnded ? (
                          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium text-kind-new">
                            <LiveDot colorClass="bg-emerald-500" /> LIVE
                          </span>
                        ) : null}
                      </div>
                      <div className="text-body-sm font-medium text-foreground">
                        {match.teams?.[0]} <span className="font-normal text-muted-foreground">vs</span>{' '}
                        {match.teams?.[1]}
                      </div>
                      {match.score?.length > 0 ? (
                        <div className="mt-1.5 flex flex-col gap-0.5 rounded-lg bg-stage/70 px-2.5 py-1.5 font-mono text-micro tabular-nums">
                          {match.score.map((s, si) => (
                            <div key={si} className="flex items-center justify-between">
                              <span className="text-muted-foreground">{s.inning?.split(' ')[0]}</span>
                              <span>
                                <strong className="text-foreground">{s.r}/{s.w}</strong>{' '}
                                <span className="text-muted-foreground">({s.o} ov)</span>
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                      <div className="mt-1.5 text-caption text-muted-foreground">{match.status}</div>
                    </div>
                  ))}
                </div>
              ) : cricketData?.stories?.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {cricketData.stories.slice(0, 4).map((st, i) => (
                    <a
                      key={st.id || st.link || i}
                      href={st.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-2.5 rounded-xl border border-border bg-background/65 px-3 py-2 no-underline transition-colors hover:border-border-strong hover:bg-background"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="line-clamp-2 text-caption font-medium text-foreground">
                          {st.title}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                          {st.source}
                          {timeAgo(st.pubDate) ? ` · ${timeAgo(st.pubDate)}` : ''}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="font-mono text-caption text-muted-foreground">
                  Syncing ESPNcricinfo &amp; sports wire…
                </p>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => navigate('/news?desk=sports')}
                  className="text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
                >
                  Open Sports desk →
                </button>
              </div>
            </div>

            {/* Saved Reading List Preview */}
            <div className="rounded-[24px] border border-border bg-surface/90 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  Saved Reading List
                </span>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" size="sm">{bookmarks.length}</Badge>
                  <button
                    type="button"
                    onClick={() => openSearchModal('saved', '')}
                    className="font-mono text-[10px] text-foreground underline underline-offset-4"
                  >
                    Manage →
                  </button>
                </div>
              </div>
              {bookmarks.length === 0 ? (
                <p className="text-caption leading-relaxed text-muted-foreground">
                  Click the bookmark icon on any dispatch to pin stories for offline quick-reading across sessions.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {bookmarks.slice(0, 3).map((b) => (
                    <div
                      key={b.id || b.link || b.title}
                      className="flex items-start justify-between gap-2 rounded-xl border border-border bg-background/65 px-3 py-2"
                    >
                      <a
                        href={b.link || '#'}
                        target={b.link ? '_blank' : undefined}
                        rel="noopener noreferrer"
                        className="min-w-0 flex-1 truncate text-caption font-medium text-foreground no-underline hover:underline"
                      >
                        {b.title}
                      </a>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(b)}
                        className="shrink-0 font-mono text-[10px] text-muted-foreground hover:text-foreground"
                        title="Remove bookmark"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {featuredChannels.length > 0 ? (
        <section className="page border-t border-rail py-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="bm-eyebrow mb-1 flex items-center gap-2">
                <TricolorTriad />
                <span>Broadcast Desks · प्रसारण</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <LiveDot colorClass="bg-red-500" />
                <h2 className="font-display text-[clamp(1.375rem,1.1rem+0.9vw,1.75rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
                  Live Indian News Channels
                </h2>
                <span className="font-mono text-caption text-muted-foreground">
                  National &amp; {activeState} desks · 1-click stream
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/news')}
              className="font-mono text-caption text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
            >
              All {streamsData?.channels?.length || 0} channels →
            </button>
          </div>

          <div className="rounded-[28px] bg-stage p-2.5 sm:p-3.5">
            <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {featuredChannels.map((ch) => (
                <button
                  key={ch.id || ch.name}
                  type="button"
                  onClick={() => setActiveChannelModal(ch)}
                  className="press group flex items-center gap-3 rounded-[18px] border border-border bg-surface/90 p-3.5 text-left backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
                >
                  <ChannelAvatar channel={ch} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-caption font-medium text-foreground group-hover:underline">
                      {ch.name}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                      {ch.isLive ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-red-500">
                          <span className="size-1.5 rounded-full bg-red-500" /> LIVE
                        </span>
                      ) : (
                        <span>Standby</span>
                      )}
                      <span>· {ch.lang || ch.state}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="page bm-defer-band border-t border-rail py-0">
        <AiInsightsSection />
      </div>

      <section className="page bm-defer-band border-t border-rail pt-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="bm-eyebrow mb-1 flex items-center gap-2">
              <LotusMedallion className="size-3.5 text-foreground/75" />
              <span>Topic Radar · भारत संवाद</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <LiveDot colorClass="bg-emerald-500" />
              <h2 className="font-display text-[clamp(1.375rem,1.1rem+0.9vw,1.75rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
                Interactive Pulse
              </h2>
            </div>
          </div>
          <span className="font-mono text-caption text-muted-foreground">
            Click any narrative or tag to explore live coverage
          </span>
        </div>

        <div className="rounded-[28px] bg-stage p-3 sm:p-4">
          <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[20px] border border-border bg-surface/90 p-5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <div className="mb-3.5 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                Trending Narratives
              </div>
              <div className="flex flex-col gap-2">
                {pulseTopics.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 border-b border-border/80 pb-2 last:border-b-0 last:pb-0"
                  >
                    {item.link ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-w-0 flex-1 items-start gap-3 text-left no-underline hover:underline"
                      >
                        <span className="font-mono text-caption text-muted-foreground tabular-nums">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="line-clamp-2 text-body-sm font-medium text-foreground">
                          {item.label}
                        </span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openSearchModal('search', item.label)}
                        className="flex min-w-0 flex-1 items-start gap-3 text-left hover:underline"
                      >
                        <span className="font-mono text-caption text-muted-foreground tabular-nums">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="line-clamp-2 text-body-sm font-medium text-foreground">
                          {item.label}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openSearchModal('search', item.label.split(' ').slice(0, 4).join(' '))}
                      className="press shrink-0 rounded-lg border border-border bg-background/70 px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                    >
                      Search
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[20px] border border-border bg-surface/90 p-5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <div className="mb-3.5 flex items-center justify-between gap-2">
                <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  Active Tags &amp; Topics
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">Click tag to search</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {pulseHashtags.slice(0, 14).map((tag, i) => {
                  const clean = tag.replace(/^#/, '')
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => openSearchModal('search', clean)}
                      className={`press rounded-full border px-3.5 py-1 font-mono text-micro transition-colors ${
                        i < 3
                          ? 'border-foreground bg-foreground text-background hover:opacity-90'
                          : 'border-border bg-background/70 text-foreground hover:border-foreground/40 hover:bg-background'
                      }`}
                    >
                      {tag.startsWith('#') ? tag : `#${tag}`}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live TV Channel Player Dialog */}
      <GlassDialog
        open={Boolean(activeChannelModal)}
        onOpenChange={(open) => {
          if (!open) setActiveChannelModal(null)
        }}
      >
        {activeChannelModal ? (
          <GlassDialogContent
            tint={0.97}
            blur={24}
            dim={0.55}
            optics={NO_BEND_OPTICS}
            className="max-w-3xl overflow-hidden"
          >
            <GlassDialogTitle className="flex items-center justify-between gap-2.5 pr-6">
              <span className="flex items-center gap-2.5">
                <ChannelAvatar channel={activeChannelModal} />
                <span>{activeChannelModal.name}</span>
                {activeChannelModal.isLive ? (
                  <Badge variant="removed" size="sm">LIVE</Badge>
                ) : null}
              </span>
              {activeChannelModal.embedUrl ? (
                <button
                  type="button"
                  onClick={() => {
                    setPinnedChannel(activeChannelModal)
                    setActiveChannelModal(null)
                  }}
                  className="press rounded-full border border-border bg-stage px-3 py-1 font-mono text-[10px] font-medium text-foreground hover:border-foreground/40"
                >
                  {pinnedChannel?.handle === activeChannelModal.handle ? 'Pinned PiP ✓' : 'Pin Floating PiP ⤢'}
                </button>
              ) : null}
            </GlassDialogTitle>
            <GlassDialogDescription>
              {activeChannelModal.state} · {activeChannelModal.lang || 'Broadcast Desk'}
            </GlassDialogDescription>

            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black">
              {activeChannelModal.embedUrl ? (
                <iframe
                  src={activeChannelModal.embedUrl}
                  title={activeChannelModal.name}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="block size-full border-0"
                />
              ) : (
                <div className="flex size-full flex-col items-center justify-center p-6 text-center text-white">
                  <ChannelAvatar channel={activeChannelModal} />
                  <p className="mt-3 text-body-sm font-medium">{activeChannelModal.name}</p>
                  <p className="mt-1 text-caption text-white/70">
                    Embed currently off-air or restricted. Watch directly on YouTube.
                  </p>
                  <Button asChild size="sm" className="mt-4">
                    <a
                      href={
                        activeChannelModal.ytLink ||
                        `https://www.youtube.com/@${activeChannelModal.handle}/live`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open on YouTube ↗
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </GlassDialogContent>
        ) : null}
      </GlassDialog>
    </div>
  )
}
