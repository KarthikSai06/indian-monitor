import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchHolidays } from '../lib/api'

// Shift the instant before reading UTC fields so the viewer's time zone never
// changes the edition or today's holiday at midnight in India.
export function indiaTime(now) {
  const date = new Date(now + 330 * 60000)
  const hour = date.getUTCHours()
  const day = date.toISOString().slice(0, 10)
  const phase = hour < 5 || hour >= 20 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
  const month = date.getUTCMonth() + 1
  return {
    day, hour, phase,
    monsoon: month >= 6 && month <= 9,
    greeting: hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening',
    stamp: date.toLocaleDateString('en-IN', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }),
  }
}

const occasions = [
  [/diwali|deepavali/i, 'diwali'],
  [/\bholi\b/i, 'holi'],
  [/independence day/i, 'independence'],
  [/onam/i, 'onam'],
  [/pongal/i, 'pongal'],
]

export function occasionFor(day, holidays = []) {
  if (day.endsWith('-08-15')) return 'independence'
  const names = holidays.filter(h => h.date === day).map(h => h.name).join(' ')
  return occasions.find(([pattern]) => pattern.test(names))?.[1] || ''
}

export function useIndiaDay() {
  const [time, setTime] = useState(() => indiaTime(Date.now()))
  useEffect(() => {
    function refresh() {
      const next = indiaTime(Date.now())
      setTime(old => old.day === next.day && old.hour === next.hour ? old : next)
    }
    const timer = setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  const { data } = useQuery({ queryKey: ['in-holidays'], queryFn: fetchHolidays, staleTime: 3600000, refetchInterval: 3600000 })
  return { ...time, occasion: occasionFor(time.day, data?.holidays) }
}

export function landscapeFor(region = '') {
  if (/maharashtra|mumbai/i.test(region)) return '/economy'
  if (/delhi|chandigarh/i.test(region)) return '/news'
  if (/bihar|nalanda/i.test(region)) return '/education'
  if (/tamil|andhra|telangana|karnataka|puducherry|odisha/i.test(region)) return '/temple'
  if (/kerala|goa|lakshadweep|andaman|daman|dadra/i.test(region)) return '/coast'
  if (/himachal|kashmir|ladakh|uttarakhand|sikkim|arunachal/i.test(region)) return '/peaks'
  if (/bengal|assam|mizoram|nagaland|manipur|meghalaya|tripura|jharkhand|chhattisgarh/i.test(region)) return '/river'
  if (/punjab|haryana|uttar pradesh/i.test(region)) return '/fields'
  return '/'
}

export function skyFor(current, monsoon) {
  const code = Number(current?.code)
  const description = current?.condition || current?.label || ''
  if ((code >= 71 && code <= 77) || [85,86].includes(code) || /snow/i.test(description)) return 'snow'
  if (code >= 51 || /rain|drizzle|storm|shower/i.test(description)) return 'rain'
  if (code >= 2 || /cloud|mist|fog|overcast/i.test(description)) return 'cloud'
  if (Number.isFinite(code) || description) return 'clear'
  return monsoon ? 'monsoon' : 'clear'
}
