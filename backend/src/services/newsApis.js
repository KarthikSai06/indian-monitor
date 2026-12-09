const NodeCache = require('node-cache');
const { cleanHtml } = require('./newsClassifier');

const telemetryCache = new NodeCache({ stdTTL: 600 }); // 10 min cache
const apiNewsCache = new NodeCache({ stdTTL: 900 }); // 15 min cache

const REQUEST_HEADERS = {
  'User-Agent': 'BharatMonitor/2.0 (+https://bharatmonitor.in)',
  Accept: 'application/json',
};

const INDIA_TEXT_RE = /\b(india|indian|delhi|new delhi|mumbai|bengaluru|bangalore|chennai|kolkata|hyderabad|pune|ahmedabad|jaipur|lucknow|patna|bhopal|kochi|guwahati|srinagar|jammu|kashmir|ladakh|isro|drdo|rbi|sebi|rupee|nifty|sensex|parliament|lok sabha|supreme court|bcci|ipl|adani|ambani|tata|infosys|maharashtra|karnataka|tamil nadu|kerala|gujarat|rajasthan|uttar pradesh|bihar|odisha|assam|punjab|haryana|telangana|andhra pradesh)\b/i;

function stripWikiTags(html = '') {
  return cleanHtml(html).replace(/\s*\(pictured[^)]*\)/gi, '').trim();
}

async function fetchJsonSafe(url, timeoutMs = 6000) {
  const res = await fetch(url, {
    headers: REQUEST_HEADERS,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

async function fetchSpaceflightIndia() {
  const data = await fetchJsonSafe('https://api.spaceflightnewsapi.net/v4/articles/?search=India&limit=12');
  const results = Array.isArray(data?.results) ? data.results : [];
  return results
    .filter((item) => item.title && item.url)
    .map((item) => {
      const text = `${item.title} ${item.summary || ''}`;
      const isDefence = /\b(defence|defense|military|missile|drdo|navy|air force|satellite surveillance|hal)\b/i.test(text);
      return {
        title: cleanHtml(item.title),
        description: cleanHtml(item.summary || ''),
        link: item.url,
        pubDate: item.published_at || new Date().toISOString(),
        source: item.news_site || 'Spaceflight News',
        sourceId: 'spaceflight-india',
        thumbnail: item.image_url || null,
        categoryHint: isDefence ? 'defence' : 'technology',
        state: 'India',
        apiOrigin: 'spaceflightnewsapi',
      };
    });
}

async function fetchHackerNewsIndia() {
  const data = await fetchJsonSafe('https://hn.algolia.com/api/v1/search_by_date?query=India&tags=story&hitsPerPage=15');
  const hits = Array.isArray(data?.hits) ? data.hits : [];
  return hits
    .filter((hit) => hit.title && (hit.url || hit.objectID) && !/who is hiring/i.test(hit.title))
    .map((hit) => ({
      title: cleanHtml(hit.title),
      description: `India tech & policy story from Hacker News (${hit.points || 0} points, ${hit.num_comments || 0} comments).`,
      link: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
      pubDate: hit.created_at || new Date().toISOString(),
      source: 'Hacker News (India)',
      sourceId: 'hn-india',
      thumbnail: null,
      categoryHint: 'technology',
      state: 'India',
      apiOrigin: 'algolia-hn',
    }));
}

async function fetchWikimediaIndiaNews() {
  const now = new Date();
  const candidates = [
    now.toISOString().slice(0, 10).replace(/-/g, '/'),
    new Date(now.getTime() - 86400000).toISOString().slice(0, 10).replace(/-/g, '/'),
  ];

  let feed = null;
  for (const datePath of candidates) {
    try {
      feed = await fetchJsonSafe(`https://api.wikimedia.org/feed/v1/wikipedia/en/featured/${datePath}`, 6000);
      if (feed) break;
    } catch {
      // Try previous UTC date if today's featured feed isn't published yet
    }
  }
  if (!feed) return [];

  const articles = [];
  const newsItems = Array.isArray(feed.news) ? feed.news : [];
  for (const entry of newsItems) {
    const story = stripWikiTags(entry.story || '');
    const primaryLink = entry.links?.[0];
    if (!story || !INDIA_TEXT_RE.test(story)) continue;

    articles.push({
      title: story,
      description: cleanHtml(primaryLink?.extract || story),
      link: primaryLink?.content_urls?.desktop?.page || 'https://en.wikipedia.org/wiki/Portal:Current_events',
      pubDate: new Date().toISOString(),
      source: 'Wikimedia Current Events',
      sourceId: 'wikimedia-current-events',
      thumbnail: primaryLink?.thumbnail?.source || null,
      categoryHint: 'national',
      state: 'India',
      apiOrigin: 'wikimedia-feed',
    });
  }

  return articles;
}

async function fetchOptionalNewsApis() {
  const collected = [];
  const tasks = [];

  if (process.env.NEWSDATA_API_KEY) {
    const url = `https://newsdata.io/api/1/latest?country=in&language=en&apikey=${encodeURIComponent(process.env.NEWSDATA_API_KEY.trim())}`;
    tasks.push(
      fetchJsonSafe(url, 7000).then((data) => {
        for (const item of data?.results || []) {
          if (!item.title || !item.link) continue;
          collected.push({
            title: cleanHtml(item.title),
            description: cleanHtml(item.description || item.content || ''),
            link: item.link,
            pubDate: item.pubDate || new Date().toISOString(),
            source: item.source_name || item.source_id || 'NewsData.io',
            sourceId: 'newsdata-api',
            thumbnail: item.image_url || null,
            categoryHint: Array.isArray(item.category) && item.category[0] ? item.category[0] : 'national',
            state: 'India',
            apiOrigin: 'newsdata',
          });
        }
      })
    );
  }

  if (process.env.GNEWS_API_KEY) {
    const url = `https://gnews.io/api/v4/top-headlines?country=in&lang=en&max=10&apikey=${encodeURIComponent(process.env.GNEWS_API_KEY.trim())}`;
    tasks.push(
      fetchJsonSafe(url, 7000).then((data) => {
        for (const item of data?.articles || []) {
          if (!item.title || !item.url) continue;
          collected.push({
            title: cleanHtml(item.title),
            description: cleanHtml(item.description || item.content || ''),
            link: item.url,
            pubDate: item.publishedAt || new Date().toISOString(),
            source: item.source?.name || 'GNews India',
            sourceId: 'gnews-api',
            thumbnail: item.image || null,
            categoryHint: 'national',
            state: 'India',
            apiOrigin: 'gnews',
          });
        }
      })
    );
  }

  if (tasks.length) {
    await Promise.allSettled(tasks);
  }
  return collected;
}

async function fetchAllApiNews(force = false) {
  if (!force) {
    const cached = apiNewsCache.get('all_api_news');
    if (cached) return cached;
  }

  const providers = [
    ['spaceflight_india', fetchSpaceflightIndia],
    ['hn_india', fetchHackerNewsIndia],
    ['wikimedia_news', fetchWikimediaIndiaNews],
    ['optional_keys', fetchOptionalNewsApis],
  ];

  const settled = await Promise.allSettled(providers.map(([, fn]) => fn()));
  const articles = [];
  const sourcesStatus = {};

  settled.forEach((result, idx) => {
    const [name] = providers[idx];
    if (result.status === 'fulfilled') {
      articles.push(...result.value);
      sourcesStatus[name] = { ok: true, count: result.value.length };
    } else {
      sourcesStatus[name] = { ok: false, error: result.reason?.message || 'Failed' };
    }
  });

  const payload = { articles, sourcesStatus, fetchedAt: new Date().toISOString() };
  apiNewsCache.set('all_api_news', payload);
  return payload;
}

async function fetchLiveTelemetry(force = false) {
  if (!force) {
    const cached = telemetryCache.get('live_telemetry');
    if (cached) return cached;
  }

  const incidents = [];
  const events = [];
  const sources = { usgs: false, eonet: false };

  const [usgsRes, eonetRes] = await Promise.allSettled([
    fetchJsonSafe(
      'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=6&maxlatitude=36.5&minlongitude=68&maxlongitude=97.5&limit=15',
      6000
    ),
    fetchJsonSafe('https://eonet.gsfc.nasa.gov/api/v3/events?limit=40&days=30', 6000),
  ]);

  if (usgsRes.status === 'fulfilled') {
    sources.usgs = true;
    const features = Array.isArray(usgsRes.value?.features) ? usgsRes.value.features : [];
    // Prioritize earthquakes within India before neighboring border seismic activity
    const sortedFeatures = [...features].sort((a, b) => {
      const aIndia = /\bindia\b/i.test(a.properties?.place || '') ? 1 : 0;
      const bIndia = /\bindia\b/i.test(b.properties?.place || '') ? 1 : 0;
      return bIndia - aIndia;
    });
    for (const f of sortedFeatures.slice(0, 8)) {
      const coords = f.geometry?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) continue;
      const [lon, lat, depthKm] = coords;
      const mag = Number(f.properties?.mag || 0);
      const place = f.properties?.place || 'Indian Subcontinent';
      const severity = mag >= 5.0 ? 'alert' : mag >= 3.8 ? 'warn' : 'safe';
      const title = `M${mag.toFixed(1)} Seismic Activity — ${place}`;
      const desc = `USGS real-time telemetry: Magnitude ${mag.toFixed(1)} earthquake at ${Math.round(depthKm || 10)} km depth.`;

      incidents.push({
        id: `usgs-${f.id}`,
        name: title,
        pos: [Number(lat), Number(lon)],
        type: severity,
        category: 'Seismic',
        desc,
        source: 'USGS Earthquake Hazards',
        time: f.properties?.time ? new Date(f.properties.time).toISOString() : null,
        url: f.properties?.url || null,
      });

      events.push({
        type: severity === 'alert' ? 'SEISMIC ALERT' : 'SEISMIC MONITOR',
        title,
        location: place,
        summary: desc,
        timestamp: f.properties?.time ? new Date(f.properties.time).toISOString() : new Date().toISOString(),
        lat: Number(lat),
        lon: Number(lon),
      });
    }
  }

  if (eonetRes.status === 'fulfilled') {
    sources.eonet = true;
    const rawEvents = Array.isArray(eonetRes.value?.events) ? eonetRes.value.events : [];
    for (const ev of rawEvents) {
      const geom = Array.isArray(ev.geometry) && ev.geometry.length > 0
        ? ev.geometry[ev.geometry.length - 1]
        : null;
      const coords = geom?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) continue;
      const [lon, lat] = coords;
      // Focus strictly on Indian subcontinent & immediate Indian Ocean region
      if (lat < 4 || lat > 38 || lon < 66 || lon > 99) continue;

      const catTitle = ev.categories?.[0]?.title || 'Environmental';
      const desc = `NASA EONET v3 satellite observation (${catTitle}).`;
      incidents.push({
        id: `eonet-${ev.id}`,
        name: ev.title,
        pos: [Number(lat), Number(lon)],
        type: 'warn',
        category: catTitle,
        desc,
        source: 'NASA EONET v3',
        time: geom.date || null,
        url: ev.link || null,
      });

      events.push({
        type: catTitle.toUpperCase(),
        title: ev.title,
        location: `${Number(lat).toFixed(2)}N, ${Number(lon).toFixed(2)}E`,
        summary: desc,
        timestamp: geom.date || new Date().toISOString(),
        lat: Number(lat),
        lon: Number(lon),
      });
    }
  }

  const payload = {
    incidents: incidents.slice(0, 14),
    events: events.slice(0, 14),
    sources,
    fetchedAt: new Date().toISOString(),
  };
  telemetryCache.set('live_telemetry', payload);
  return payload;
}

module.exports = {
  fetchAllApiNews,
  fetchLiveTelemetry,
};
