const express = require('express');
const router = express.Router();
const axios = require('axios');
const { SmartCache, sendCachedJson } = require('../services/smartCache');

// S3-FIFO + SWR + Singleflight Weather Cache (10m fresh, 45m stale-while-revalidate window)
const cache = new SmartCache('weather', {
  maxEntries: 250,
  defaultSoftTtlMs: 10 * 60 * 1000,
  defaultHardTtlMs: 45 * 60 * 1000,
});

const CITIES = {
  delhi: { lat: 28.6139, lon: 77.209, name: 'New Delhi' },
  mumbai: { lat: 19.076, lon: 72.8777, name: 'Mumbai' },
  bengaluru: { lat: 12.9716, lon: 77.5946, name: 'Bengaluru' },
  chennai: { lat: 13.0827, lon: 80.2707, name: 'Chennai' },
  kolkata: { lat: 22.5726, lon: 88.3639, name: 'Kolkata' },
  hyderabad: { lat: 17.385, lon: 78.4867, name: 'Hyderabad' },
  pune: { lat: 18.5204, lon: 73.8567, name: 'Pune' },
  ahmedabad: { lat: 23.0225, lon: 72.5714, name: 'Ahmedabad' },
  jaipur: { lat: 26.9124, lon: 75.7873, name: 'Jaipur' },
  srinagar: { lat: 34.0837, lon: 74.7973, name: 'Srinagar' },
};

const STATE_CAPITALS = [
  { state: 'Andhra Pradesh', capital: 'Amaravati', region: 'South', lat: 16.51, lon: 80.65 },
  { state: 'Arunachal Pradesh', capital: 'Itanagar', region: 'Northeast', lat: 27.08, lon: 93.61 },
  { state: 'Assam', capital: 'Guwahati', region: 'Northeast', lat: 26.14, lon: 91.74 },
  { state: 'Bihar', capital: 'Patna', region: 'East', lat: 25.59, lon: 85.14 },
  { state: 'Chhattisgarh', capital: 'Raipur', region: 'Central', lat: 21.25, lon: 81.63 },
  { state: 'Delhi', capital: 'New Delhi', region: 'North', lat: 28.61, lon: 77.21 },
  { state: 'Goa', capital: 'Panaji', region: 'West', lat: 15.49, lon: 73.83 },
  { state: 'Gujarat', capital: 'Ahmedabad', region: 'West', lat: 23.02, lon: 72.57 },
  { state: 'Haryana', capital: 'Chandigarh', region: 'North', lat: 30.73, lon: 76.78 },
  { state: 'Himachal Pradesh', capital: 'Shimla', region: 'North', lat: 31.1, lon: 77.17 },
  { state: 'Jammu & Kashmir', capital: 'Srinagar', region: 'North', lat: 34.08, lon: 74.8 },
  { state: 'Jharkhand', capital: 'Ranchi', region: 'East', lat: 23.34, lon: 85.31 },
  { state: 'Karnataka', capital: 'Bengaluru', region: 'South', lat: 12.97, lon: 77.59 },
  { state: 'Kerala', capital: 'Thiruvananthapuram', region: 'South', lat: 8.52, lon: 76.94 },
  { state: 'Madhya Pradesh', capital: 'Bhopal', region: 'Central', lat: 23.26, lon: 77.41 },
  { state: 'Maharashtra', capital: 'Mumbai', region: 'West', lat: 19.08, lon: 72.88 },
  { state: 'Manipur', capital: 'Imphal', region: 'Northeast', lat: 24.82, lon: 93.94 },
  { state: 'Meghalaya', capital: 'Shillong', region: 'Northeast', lat: 25.58, lon: 91.89 },
  { state: 'Mizoram', capital: 'Aizawl', region: 'Northeast', lat: 23.73, lon: 92.72 },
  { state: 'Nagaland', capital: 'Kohima', region: 'Northeast', lat: 25.67, lon: 94.11 },
  { state: 'Odisha', capital: 'Bhubaneswar', region: 'East', lat: 20.3, lon: 85.82 },
  { state: 'Punjab', capital: 'Amritsar', region: 'North', lat: 31.63, lon: 74.87 },
  { state: 'Rajasthan', capital: 'Jaipur', region: 'West', lat: 26.91, lon: 75.79 },
  { state: 'Sikkim', capital: 'Gangtok', region: 'Northeast', lat: 27.33, lon: 88.61 },
  { state: 'Tamil Nadu', capital: 'Chennai', region: 'South', lat: 13.08, lon: 80.27 },
  { state: 'Telangana', capital: 'Hyderabad', region: 'South', lat: 17.39, lon: 78.49 },
  { state: 'Tripura', capital: 'Agartala', region: 'Northeast', lat: 23.83, lon: 91.29 },
  { state: 'Uttar Pradesh', capital: 'Lucknow', region: 'North', lat: 26.85, lon: 80.95 },
  { state: 'Uttarakhand', capital: 'Dehradun', region: 'North', lat: 30.32, lon: 78.03 },
  { state: 'West Bengal', capital: 'Kolkata', region: 'East', lat: 22.57, lon: 88.36 },
];

const WMO_CODES = {
  0: { label: 'Clear Sky', emoji: '☀️' },
  1: { label: 'Mainly Clear', emoji: '🌤️' },
  2: { label: 'Partly Cloudy', emoji: '⛅' },
  3: { label: 'Overcast', emoji: '☁️' },
  45: { label: 'Foggy', emoji: '🌫️' },
  48: { label: 'Dense Fog', emoji: '🌫️' },
  51: { label: 'Drizzle', emoji: '🌦️' },
  53: { label: 'Drizzle', emoji: '🌦️' },
  55: { label: 'Drizzle', emoji: '🌦️' },
  61: { label: 'Light Rain', emoji: '🌧️' },
  63: { label: 'Rain', emoji: '🌧️' },
  65: { label: 'Heavy Rain', emoji: '🌧️' },
  71: { label: 'Snowfall', emoji: '❄️' },
  73: { label: 'Snowfall', emoji: '❄️' },
  75: { label: 'Heavy Snow', emoji: '❄️' },
  80: { label: 'Rain Showers', emoji: '🌧️' },
  81: { label: 'Rain Showers', emoji: '🌧️' },
  95: { label: 'Thunderstorm', emoji: '⛈️' },
  99: { label: 'Hail Storm', emoji: '⛈️' },
};

function aqiLabel(aqi) {
  if (aqi == null) return 'Unknown';
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Sensitive';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Poor';
  return 'Severe';
}

// GET /api/weather/states/all — batched live Open-Meteo Forecast + Air Quality for 30 Indian capitals
router.get('/states/all', async (req, res) => {
  try {
    const result = await cache.getOrFetch(
      'all_states_weather',
      async () => {
        const lats = STATE_CAPITALS.map((c) => c.lat).join(',');
        const lons = STATE_CAPITALS.map((c) => c.lon).join(',');

        const [wxRes, aqRes] = await Promise.all([
          axios.get(
            `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weathercode,apparent_temperature&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset&timezone=Asia/Kolkata&forecast_days=2`,
            { timeout: 10000 }
          ),
          axios.get(
            `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=us_aqi,pm2_5,pm10`,
            { timeout: 10000 }
          ).catch(() => ({ data: [] })),
        ]);

        const wxArr = Array.isArray(wxRes.data) ? wxRes.data : [wxRes.data];
        const aqArr = Array.isArray(aqRes.data) ? aqRes.data : [aqRes.data];

        const states = STATE_CAPITALS.map((loc, i) => {
          const wx = wxArr[i] || {};
          const aq = aqArr[i] || {};
          const cur = wx.current || {};
          const daily = wx.daily || {};
          const code = cur.weathercode ?? 0;
          const wmo = WMO_CODES[code] || { label: 'Partly Cloudy', emoji: '⛅' };
          const temp = cur.temperature_2m != null ? Math.round(cur.temperature_2m) : 25;
          const aqi = aq.current?.us_aqi != null ? Math.round(aq.current.us_aqi) : null;
          const pm25 = aq.current?.pm2_5 != null ? Number(aq.current.pm2_5.toFixed(1)) : null;

          return {
            state: loc.state,
            capital: loc.capital,
            region: loc.region,
            lat: loc.lat,
            lon: loc.lon,
            condition: temp >= 40 ? 'Heatwave' : wmo.label,
            emoji: wmo.emoji,
            temp,
            feelsLike: cur.apparent_temperature != null ? Math.round(cur.apparent_temperature) : temp,
            humidity: cur.relative_humidity_2m != null ? Math.round(cur.relative_humidity_2m) : 60,
            wind: cur.wind_speed_10m != null ? Math.round(cur.wind_speed_10m) : 10,
            high: daily.temperature_2m_max?.[0] != null ? Math.round(daily.temperature_2m_max[0]) : temp + 4,
            low: daily.temperature_2m_min?.[0] != null ? Math.round(daily.temperature_2m_min[0]) : temp - 5,
            precipProb: daily.precipitation_probability_max?.[0] ?? 0,
            uvMax: daily.uv_index_max?.[0] != null ? Number(daily.uv_index_max[0].toFixed(1)) : null,
            sunrise: daily.sunrise?.[0]?.slice(11, 16) || '',
            sunset: daily.sunset?.[0]?.slice(11, 16) || '',
            usAqi: aqi,
            aqiLabel: aqiLabel(aqi),
            pm25,
            news: `Live Open-Meteo observation for ${loc.capital}: ${wmo.label} at ${temp}°C, ${cur.relative_humidity_2m ?? 60}% humidity${aqi != null ? `, US AQI ${aqi} (${aqiLabel(aqi)})` : ''}.`,
          };
        });

        return {
          states,
          source: 'Open-Meteo Weather + Air Quality',
          updatedAt: new Date().toISOString(),
        };
      },
      { softTtlMs: 10 * 60 * 1000, hardTtlMs: 45 * 60 * 1000 }
    );
    return sendCachedJson(req, res, result, 'public, max-age=180, stale-while-revalidate=600');
  } catch (err) {
    res.status(500).json({ error: 'Batch state weather failed', message: err.message });
  }
});

async function buildCityWeatherPayload(cityName, lat, lon, cacheKey) {
  const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weathercode,apparent_temperature&hourly=temperature_2m,precipitation_probability,weathercode&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max,uv_index_max,sunrise,sunset&timezone=Asia/Kolkata&forecast_days=7`;
  const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10`;

  const [{ data }, aqRes] = await Promise.all([
    axios.get(wxUrl, { timeout: 8000 }),
    axios.get(aqUrl, { timeout: 6000 }).catch(() => ({ data: {} })),
  ]);

  const code = data.current.weathercode;
  const wmo = WMO_CODES[code] || { label: 'Unknown', emoji: '🌡️' };
  const usAqi = aqRes.data?.current?.us_aqi != null ? Math.round(aqRes.data.current.us_aqi) : null;
  const pm25 = aqRes.data?.current?.pm2_5 != null ? Number(aqRes.data.current.pm2_5.toFixed(1)) : null;
  const pm10 = aqRes.data?.current?.pm10 != null ? Number(aqRes.data.current.pm10.toFixed(1)) : null;

  const daily = data.daily.time.map((date, i) => ({
    date,
    max: Math.round(data.daily.temperature_2m_max[i]),
    min: Math.round(data.daily.temperature_2m_min[i]),
    code: data.daily.weathercode[i],
    precip: data.daily.precipitation_probability_max[i],
    uvMax: data.daily.uv_index_max?.[i] != null ? Number(data.daily.uv_index_max[i].toFixed(1)) : null,
    sunrise: data.daily.sunrise?.[i]?.slice(11, 16) || '',
    sunset: data.daily.sunset?.[i]?.slice(11, 16) || '',
    ...(WMO_CODES[data.daily.weathercode[i]] || { label: 'Unknown', emoji: '🌡️' }),
  }));

  // Extract next 24 hours relative to current IST hour
  const curIso = String(data.current?.time || '').slice(0, 13);
  const times = data.hourly?.time || [];
  let startIdx = times.findIndex((t) => t.startsWith(curIso));
  if (startIdx < 0) startIdx = 0;
  const hourly = times.slice(startIdx, startIdx + 24).map((t, idx) => {
    const absIdx = startIdx + idx;
    const hCode = data.hourly?.weathercode?.[absIdx] ?? code;
    const hWmo = WMO_CODES[hCode] || { emoji: '⛅', label: 'Clear' };
    return {
      time: t.slice(11, 16),
      temp: Math.round(data.hourly?.temperature_2m?.[absIdx] ?? data.current.temperature_2m),
      precip: data.hourly?.precipitation_probability?.[absIdx] ?? 0,
      emoji: hWmo.emoji,
    };
  });

  const payload = {
    city: cityName,
    lat,
    lon,
    current: {
      code,
      temp: Math.round(data.current.temperature_2m),
      feelsLike: Math.round(data.current.apparent_temperature),
      humidity: data.current.relative_humidity_2m,
      wind: Math.round(data.current.wind_speed_10m),
      label: wmo.label,
      emoji: wmo.emoji,
      usAqi,
      aqiLabel: aqiLabel(usAqi),
      pm25,
      pm10,
      uvMax: daily[0]?.uvMax ?? null,
      sunrise: daily[0]?.sunrise || '',
      sunset: daily[0]?.sunset || '',
    },
    hourly,
    daily,
  };
  return payload;
}

// GET /api/weather/coords?lat=..&lon=..
router.get('/coords', async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return res.status(400).json({ error: 'Valid lat and lon required.' });
  }
  const cacheKey = `coord_wx_${lat.toFixed(2)}_${lon.toFixed(2)}`;

  try {
    const result = await cache.getOrFetch(
      cacheKey,
      () => buildCityWeatherPayload(req.query.label || 'Your Location', lat, lon),
      { softTtlMs: 10 * 60 * 1000, hardTtlMs: 45 * 60 * 1000 }
    );
    return sendCachedJson(req, res, result, 'public, max-age=180, stale-while-revalidate=600');
  } catch (err) {
    res.status(500).json({ error: 'Coordinate weather fetch failed', message: err.message });
  }
});

// GET /api/weather/:city
router.get('/:city', async (req, res) => {
  const queryCity = req.params.city.trim().toLowerCase();
  const cacheKey = `city_wx_${queryCity}`;

  try {
    const result = await cache.getOrFetch(
      cacheKey,
      async () => {
        let city = CITIES[queryCity];
        if (!city) {
          const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(queryCity)}&count=1&language=en&format=json`;
          const { data: geoData } = await axios.get(geoUrl, { timeout: 8000 });
          if (!geoData.results || geoData.results.length === 0) {
            return { __notFound: true, city: req.params.city };
          }
          const match = geoData.results[0];
          city = {
            lat: match.latitude,
            lon: match.longitude,
            name: match.name + (match.admin1 ? `, ${match.admin1}` : ''),
          };
        }
        return buildCityWeatherPayload(city.name, city.lat, city.lon);
      },
      { softTtlMs: 10 * 60 * 1000, hardTtlMs: 45 * 60 * 1000 }
    );

    if (result?.value?.__notFound) {
      // Replace long entry with short negative cache TTL to prevent scan abuse
      cache.set(cacheKey, result.value, { softTtlMs: 120_000, hardTtlMs: 120_000, isNegative: true });
      return res.status(404).json({ error: `City '${req.params.city}' not found.` });
    }
    return sendCachedJson(req, res, result, 'public, max-age=180, stale-while-revalidate=600');
  } catch (err) {
    res.status(500).json({ error: 'Weather fetch failed', message: err.message });
  }
});

module.exports = router;
