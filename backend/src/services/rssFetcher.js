const crypto = require('crypto');
const Parser = require('rss-parser');
const NodeCache = require('node-cache');
const FEEDS = require('../config/feeds');
const { classifyArticle, cleanHtml } = require('./newsClassifier');
const { fetchAllApiNews, fetchLiveTelemetry } = require('./newsApis');

const cache = new NodeCache({ stdTTL: 1200 }); // 20 min cache

const parser = new Parser({
  timeout: 8000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; BharatMonitor/2.0; +https://bharatmonitor.in)',
    Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
  },
  customFields: {
    item: [
      ['media:content', 'mediaContent', { keepArray: true }],
      ['media:thumbnail', 'mediaThumbnail'],
      ['media:group', 'mediaGroup'],
      ['content:encoded', 'contentEncoded'],
    ],
  },
});

const STATE_SLUGS = {
  'andhra pradesh': 'andhra',
  'arunachal pradesh': 'arunachal',
  'assam': 'assam',
  'bihar': 'bihar',
  'chhattisgarh': 'chhattisgarh',
  'delhi': 'delhi',
  'new delhi': 'delhi',
  'goa': 'goa',
  'gujarat': 'gujarat',
  'haryana': 'haryana',
  'himachal pradesh': 'himachal',
  'jammu & kashmir': 'jk',
  'jharkhand': 'jharkhand',
  'karnataka': 'karnataka',
  'kerala': 'kerala',
  'ladakh': 'ladakh',
  'madhya pradesh': 'mp',
  'maharashtra': 'maharashtra',
  'manipur': 'manipur',
  'meghalaya': 'meghalaya',
  'mizoram': 'mizoram',
  'nagaland': 'nagaland',
  'odisha': 'odisha',
  'punjab': 'punjab',
  'rajasthan': 'rajasthan',
  'sikkim': 'sikkim',
  'tamil nadu': 'tamilnadu',
  'telangana': 'telangana',
  'tripura': 'tripura',
  'uttar pradesh': 'up',
  'uttarakhand': 'uttarakhand',
  'west bengal': 'westbengal',
};

const LOCATION_COORDS = {
  maharashtra: [19.076, 72.8777],
  delhi: [28.6139, 77.209],
  karnataka: [12.9716, 77.5946],
  'tamil nadu': [13.0827, 80.2707],
  telangana: [17.385, 78.4867],
  'west bengal': [22.5726, 88.3639],
  gujarat: [23.0225, 72.5714],
  rajasthan: [26.9124, 75.7873],
  'uttar pradesh': [26.8467, 80.9462],
  kerala: [9.9312, 76.2673],
  punjab: [30.7333, 76.7794],
  haryana: [29.0588, 76.0856],
  'madhya pradesh': [23.2599, 77.4126],
  bihar: [25.5941, 85.1376],
  odisha: [20.2961, 85.8245],
  assam: [26.1445, 91.7362],
  'jammu & kashmir': [34.0837, 74.7973],
  ladakh: [34.1526, 77.5771],
  jharkhand: [23.3441, 85.3096],
  chhattisgarh: [21.2514, 81.6296],
  uttarakhand: [30.3165, 78.0322],
  'himachal pradesh': [31.1048, 77.1734],
  goa: [15.4909, 73.8278],
  manipur: [24.817, 93.9368],
  'andhra pradesh': [16.5062, 80.648],
  india: [22.9734, 78.6569],
};

function makeArticleId(link = '', title = '') {
  return crypto
    .createHash('sha1')
    .update(`${link}::${title}`)
    .digest('hex')
    .slice(0, 16);
}

function canonicalUrl(rawUrl = '') {
  if (!rawUrl) return '';
  try {
    const u = new URL(rawUrl);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid', 'oc'].forEach((p) =>
      u.searchParams.delete(p)
    );
    return `${u.origin}${u.pathname.replace(/\/+$/, '')}${u.search}`.toLowerCase();
  } catch {
    return String(rawUrl).trim().toLowerCase();
  }
}

function isValidImageUrl(url = '') {
  if (!url || typeof url !== 'string') return false;
  if (!/^https?:\/\//i.test(url)) return false;
  if (/1x1|spacer|pixel\.|feedburner\.com\/~|ads?\./i.test(url)) return false;
  return true;
}

function getThumbnail(item) {
  if (isValidImageUrl(item.enclosure?.url)) return item.enclosure.url;

  if (Array.isArray(item.mediaContent)) {
    for (const mc of item.mediaContent) {
      const candidate = mc?.$?.url || mc?.url;
      if (isValidImageUrl(candidate)) return candidate;
    }
  } else if (item.mediaContent?.$?.url && isValidImageUrl(item.mediaContent.$.url)) {
    return item.mediaContent.$.url;
  }

  const thumb = item.mediaThumbnail?.$?.url || item.mediaThumbnail?.url;
  if (isValidImageUrl(thumb)) return thumb;

  const groupUrl = item.mediaGroup?.['media:content']?.[0]?.$?.url;
  if (isValidImageUrl(groupUrl)) return groupUrl;

  if (isValidImageUrl(item.itunes?.image)) return item.itunes.image;

  const html = item.contentEncoded || item.content || item.description || '';
  const match = String(html).match(/<img[^>]+src=["']([^"']+)["']/i);
  if (match && isValidImageUrl(match[1])) return match[1];

  return null;
}

function normalizeTitleTokens(title = '') {
  const stripped = String(title)
    .toLowerCase()
    .replace(/\s+[-|—:]\s+[^-|—:]{2,36}$/, '')
    .replace(/[^a-z0-9\s]/g, ' ');
  return new Set(stripped.split(/\s+/).filter((t) => t.length >= 3));
}

function tokenJaccard(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  for (const tok of setA) {
    if (setB.has(tok)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union ? inter / union : 0;
}

function dedup(articles) {
  const seenUrls = new Set();
  const kept = [];
  const keptTokens = [];

  for (const a of articles) {
    const cleanTitle = cleanHtml(a.title || '');
    if (!cleanTitle || cleanTitle.length < 12) continue;

    const cUrl = canonicalUrl(a.link);
    if (cUrl && seenUrls.has(cUrl)) continue;

    const tokens = normalizeTitleTokens(cleanTitle);
    let duplicateIndex = -1;
    // Compare against last 160 articles for fast bounded deduplication
    const startIdx = Math.max(0, kept.length - 160);
    for (let i = startIdx; i < kept.length; i++) {
      if (tokenJaccard(tokens, keptTokens[i]) >= 0.65) {
        duplicateIndex = i;
        break;
      }
    }

    if (duplicateIndex !== -1) {
      // Upgrade missing thumbnail or richer summary on existing copy
      if (!kept[duplicateIndex].thumbnail && a.thumbnail) {
        kept[duplicateIndex].thumbnail = a.thumbnail;
      }
      if ((a.description?.length || 0) > (kept[duplicateIndex].description?.length || 0)) {
        kept[duplicateIndex].description = a.description;
      }
      continue;
    }

    if (cUrl) seenUrls.add(cUrl);
    kept.push(a);
    keptTokens.push(tokens);
  }

  return kept;
}

function sortArticles(articles) {
  return [...articles].sort((a, b) => {
    const ta = new Date(a.pubDate || 0).getTime() || 0;
    const tb = new Date(b.pubDate || 0).getTime() || 0;
    return tb - ta;
  });
}

function matchesSpecializedDesk(deskKey, classified) {
  const text = `${classified.title || ''} ${classified.description || ''}`;
  if (deskKey === 'defence') {
    return (
      classified.category === 'Defence' ||
      /\b(defence|defense|military|army|navy|air force|iaf|drdo|isro|missile|border|lac|loc|submarine|fighter jet|warship|coast guard|bsf|crpf|tejas|rafale)\b/i.test(text)
    );
  }
  if (deskKey === 'crime') {
    return (
      classified.category === 'Crime' ||
      /\b(police|crime|arrest|murder|scam|fraud|cybercrime|cyber crime|cbi|ed raid|enforcement directorate|nia|court|supreme court|high court|fir|theft|smuggling|narcotics|bail|verdict)\b/i.test(text)
    );
  }
  if (deskKey === 'education') {
    return (
      classified.category === 'Education' ||
      /\b(exams?|neet|jee|upsc|cbse|icse|ugc|aicte|iit|iim|nit|university|college|school|scholarships?|fellowships?|swayam|nptel|sample paper|answer key|results?|admit card|recruitment|vacancy|board exam|syllabus|education)\b/i.test(text)
    );
  }
  return true;
}

async function fetchFeed(feedConfig) {
  try {
    const feed = await parser.parseURL(feedConfig.url);
    return (feed.items || []).slice(0, 18).map((item) => {
      const title = cleanHtml(item.title || '');
      const rawDesc = cleanHtml(item.contentSnippet || item.summary || item.content || '');
      const link = item.link || '';
      const base = {
        id: makeArticleId(link, title),
        title,
        description: rawDesc.slice(0, 320),
        link,
        pubDate: item.isoDate || item.pubDate || new Date().toISOString(),
        source: feedConfig.source,
        icon: feedConfig.icon || '📰',
        state: feedConfig.state || 'India',
        thumbnail: getThumbnail(item),
      };
      return classifyArticle(base);
    });
  } catch (err) {
    console.warn(`[RSS] Failed ${feedConfig.source}: ${err.message}`);
    return [];
  }
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx]);
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => next()));
  return results;
}

let inFlightRefresh = null;

async function fetchAllFeeds(force = false) {
  if (!force && cache.get('news_all')?.length) {
    return cache.get('news_all');
  }
  if (inFlightRefresh) return inFlightRefresh;

  inFlightRefresh = (async () => {
    try {
      const feedJobs = [];
      for (const [category, feedList] of Object.entries(FEEDS)) {
        for (const feedConfig of feedList) {
          feedJobs.push({ category, feedConfig });
        }
      }

      // Separate publisher RSS feeds from Google News RSS (Google rate-limits rapid bursts with 429)
      const publisherJobs = feedJobs.filter((j) => !j.feedConfig.url.includes('news.google.com'));
      const googleJobs = feedJobs.filter((j) => j.feedConfig.url.includes('news.google.com'));

      const [publisherResults, googleResults, apiNewsResult] = await Promise.all([
        runPool(publisherJobs, 6, async ({ category, feedConfig }) => {
          const items = await fetchFeed(feedConfig);
          return { category, items };
        }),
        runPool(googleJobs, 1, async ({ category, feedConfig }) => {
          const items = await fetchFeed(feedConfig);
          await new Promise((r) => setTimeout(r, 450));
          return { category, items };
        }),
        fetchAllApiNews(force),
      ]);

      const rssResults = [...publisherResults, ...googleResults];

      const rawBuckets = {};
      for (const key of Object.keys(FEEDS)) {
        rawBuckets[key] = [];
      }

      for (const { category, items } of rssResults) {
        if (!rawBuckets[category]) rawBuckets[category] = [];
        for (const item of items) {
          if (!matchesSpecializedDesk(category, item)) continue;
          rawBuckets[category].push(item);
        }
      }

      // Merge live JSON API items into relevant desks + news_all
      const apiClassified = (apiNewsResult.articles || []).map((raw) => {
        const enriched = classifyArticle({
          id: makeArticleId(raw.link, raw.title),
          title: raw.title,
          description: cleanHtml(raw.description || '').slice(0, 320),
          link: raw.link,
          pubDate: raw.pubDate,
          source: raw.source,
          icon: raw.apiOrigin === 'spaceflightnewsapi' ? '🚀' : raw.apiOrigin === 'algolia-hn' ? '💻' : '🌐',
          state: raw.state || 'India',
          thumbnail: raw.thumbnail || null,
          apiOrigin: raw.apiOrigin,
        });
        return { enriched, hint: raw.categoryHint };
      });

      for (const { enriched, hint } of apiClassified) {
        const catSlug = String(enriched.category || '').toLowerCase();
        const targetBuckets = new Set(['national']);
        if (hint && rawBuckets[hint]) targetBuckets.add(hint);
        if (catSlug === 'technology' || catSlug === 'defence' || catSlug === 'economy') {
          if (rawBuckets[catSlug]) targetBuckets.add(catSlug);
        }
        for (const b of targetBuckets) {
          rawBuckets[b].push(enriched);
        }
      }

      // Cross-route classified articles from national/all pools into specialized & state buckets
      const poolForRouting = [
        ...(rawBuckets.national || []),
        ...(rawBuckets.currentaffairs || []),
        ...(rawBuckets.economy || []),
      ];

      for (const article of poolForRouting) {
        const catSlug = String(article.category || '').toLowerCase();
        if (rawBuckets[catSlug] && ['defence', 'crime', 'economy', 'technology', 'education', 'sports', 'entertainment'].includes(catSlug)) {
          if (matchesSpecializedDesk(catSlug, article)) {
            rawBuckets[catSlug].push(article);
          }
        }
        const detectedState = String(article.state || '').toLowerCase();
        const stateBucket = STATE_SLUGS[detectedState];
        if (stateBucket && rawBuckets[stateBucket]) {
          rawBuckets[stateBucket].push(article);
        }
      }

      const categoryCounts = {};
      const allPool = [];

      for (const [bucket, list] of Object.entries(rawBuckets)) {
        const cleanBucket = sortArticles(dedup(list));
        cache.set(`news_${bucket}`, cleanBucket);
        categoryCounts[bucket] = cleanBucket.length;
        allPool.push(...cleanBucket);
      }

      const allDeduped = sortArticles(dedup(allPool));
      cache.set('news_all', allDeduped);
      cache.set('pipeline_meta', {
        totalArticles: allDeduped.length,
        categoryCounts,
        apiSources: apiNewsResult.sourcesStatus || {},
        lastUpdated: new Date().toISOString(),
      });

      console.log(`[RSS Pipeline] Updated ${allDeduped.length} deduplicated articles across ${Object.keys(rawBuckets).length} desks`);
      return allDeduped;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

function getNews(category = 'national', page = 1, limit = 20, search = '') {
  const key = category === 'all' ? 'news_all' : `news_${category.toLowerCase()}`;
  let articles = cache.get(key) || [];

  if (articles.length === 0 && category !== 'national' && category !== 'all') {
    const all = cache.get('news_all') || [];
    const normCat = category.toLowerCase();
    articles = all.filter((a) => {
      const stateSlug = STATE_SLUGS[String(a.state || '').toLowerCase()] || String(a.state || '').toLowerCase().replace(/\s+/g, '');
      const catSlug = String(a.category || '').toLowerCase();
      return stateSlug === normCat || catSlug === normCat;
    });
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    articles = articles.filter(
      (a) =>
        a.title?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.source?.toLowerCase().includes(q) ||
        a.state?.toLowerCase().includes(q)
    );
  }

  const enrichedMap = cache.get('ai_enriched_map') || {};
  const merged = articles.map((a) => (enrichedMap[a.id] ? { ...a, ...enrichedMap[a.id] } : a));

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.max(1, Math.min(200, Number(limit) || 20));
  const total = merged.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const offset = (safePage - 1) * safeLimit;
  const sliced = merged.slice(offset, offset + safeLimit);

  return {
    articles: sliced,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages,
    hasMore: offset + sliced.length < total,
    aiEnriched: Object.keys(enrichedMap).length > 0,
  };
}

function getCache() {
  return cache;
}

function setEnrichedArticles(enrichedList) {
  const map = cache.get('ai_enriched_map') || {};
  for (const item of enrichedList) {
    if (item && item.id) {
      map[item.id] = {
        importance: item.importance || 3,
        sentiment: item.sentiment || 'neutral',
        summary: item.summary || item.description,
        category: item.category || 'India',
        aiState: item.state,
        aiTags: item.tags || [],
      };
    }
  }
  cache.set('ai_enriched_map', map, 1800);
}

function extractEventsFromNews() {
  const all = cache.get('news_all') || [];
  const enrichedMap = cache.get('ai_enriched_map') || {};
  const events = [];

  for (const a of all) {
    const e = enrichedMap[a.id] || a;
    const imp = Number(e.importance || a.importance || 3);
    if (imp < 4) continue;

    const rawState = String(e.aiState || a.state || 'India').toLowerCase();
    const coords = LOCATION_COORDS[rawState] || LOCATION_COORDS.india;
    // Deterministic slight jitter per article ID so same-state pins don't overlap identically
    const hashByte = parseInt(String(a.id || '0').slice(0, 4), 16) || 0;
    const latOffset = ((hashByte % 9) - 4) * 0.14;
    const lonOffset = (((hashByte >> 4) % 9) - 4) * 0.14;

    const cat = String(e.category || a.category || 'INCIDENT').toUpperCase();
    events.push({
      id: `news-${a.id}`,
      type: imp >= 5 || cat === 'CRIME' || cat === 'DEFENCE' ? 'ALERT' : 'MONITOR',
      category: e.category || a.category || 'National',
      title: a.title,
      location: a.state && a.state !== 'India' ? a.state : 'New Delhi',
      summary: e.summary || a.summary || a.description,
      source: a.source,
      timestamp: a.pubDate,
      url: a.link,
      lat: Number((coords[0] + latOffset).toFixed(4)),
      lon: Number((coords[1] + lonOffset).toFixed(4)),
    });
    if (events.length >= 16) break;
  }

  return events;
}

async function getTelemetry() {
  const [live, meta] = await Promise.all([
    fetchLiveTelemetry(),
    Promise.resolve(cache.get('pipeline_meta') || {}),
  ]);
  const newsEvents = extractEventsFromNews();

  const incidents = [
    ...(live.incidents || []),
    ...newsEvents.slice(0, 8).map((ev) => ({
      id: ev.id,
      name: ev.title,
      pos: [ev.lat, ev.lon],
      type: ev.type === 'ALERT' ? 'alert' : 'warn',
      category: ev.category,
      desc: ev.summary || `${ev.source} — ${ev.location}`,
      source: ev.source,
      time: ev.timestamp,
      url: ev.url,
    })),
  ];

  const events = [...(live.events || []).slice(0, 6), ...newsEvents.slice(0, 10)];

  return {
    incidents: incidents.slice(0, 18),
    events: events.slice(0, 16),
    sources: live.sources || {},
    stats: meta,
    fetchedAt: new Date().toISOString(),
  };
}

module.exports = {
  fetchAllFeeds,
  getNews,
  getCache,
  setEnrichedArticles,
  extractEventsFromNews,
  getTelemetry,
};
