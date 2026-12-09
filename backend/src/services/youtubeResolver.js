/**
 * YouTube Live Stream & Channel Avatar Resolver
 *
 * Fetches current live video ID and channel avatar URL for each Indian news channel
 * by scraping their YouTube channel/live page. Results are cached cleanly.
 */

const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 900 }); // 15-min stream cache
const avatarCache = new NodeCache({ stdTTL: 86400 }); // 24-hour avatar cache

const CHANNELS = [
  // ─── National ───
  { handle: 'NDTV', name: 'NDTV 24x7', state: 'National', lang: 'English', color: '#FF6600' },
  { handle: 'IndiaToday', name: 'India Today', state: 'National', lang: 'English', color: '#cc0000' },
  { handle: 'RepublicWorld', name: 'Republic TV', state: 'National', lang: 'English', color: '#0d47a1' },
  { handle: 'TimesNow', name: 'Times Now', state: 'National', lang: 'English', color: '#e01a1a' },
  { handle: 'WIONews', name: 'WION', state: 'National', lang: 'English', color: '#1a88e0' },
  { handle: 'DDnews', name: 'DD News', state: 'National', lang: 'Hindi', color: '#138808' },
  { handle: 'ABPNews', name: 'ABP News', state: 'National', lang: 'Hindi', color: '#b71c1c' },
  { handle: 'AajTak', name: 'Aaj Tak', state: 'National', lang: 'Hindi', color: '#FF9933' },
  { handle: 'ZeeNews', name: 'Zee News', state: 'National', lang: 'Hindi', color: '#1565c0' },
  { handle: 'News18India', name: 'News18 India', state: 'National', lang: 'Hindi', color: '#e65100' },

  // ─── Regional / State-wise ───
  { handle: 'ThanthiTV', name: 'Thanthi TV', state: 'Tamil Nadu', lang: 'Tamil', color: '#d50000' },
  { handle: 'SunNews', name: 'Sun News', state: 'Tamil Nadu', lang: 'Tamil', color: '#ff6f00' },
  { handle: 'News18TamilNadu', name: 'News18 Tamil Nadu', state: 'Tamil Nadu', lang: 'Tamil', color: '#e65100' },

  { handle: 'TV9Kannada', name: 'TV9 Kannada', state: 'Karnataka', lang: 'Kannada', color: '#e65100' },
  { handle: 'NewsFirstKannada', name: 'News First Kannada', state: 'Karnataka', lang: 'Kannada', color: '#f57f17' },
  { handle: 'SuvarnaNews', name: 'Suvarna News', state: 'Karnataka', lang: 'Kannada', color: '#f57f17' },
  { handle: 'PublicTV', name: 'Public TV', state: 'Karnataka', lang: 'Kannada', color: '#d32f2f' },

  { handle: 'AsianetNewsML', name: 'Asianet News', state: 'Kerala', lang: 'Malayalam', color: '#00695c' },
  { handle: 'maboramanews', name: 'Manorama News', state: 'Kerala', lang: 'Malayalam', color: '#1b5e20' },
  { handle: 'News18Kerala', name: 'News18 Kerala', state: 'Kerala', lang: 'Malayalam', color: '#2e7d32' },

  { handle: 'abpanandaTV', name: 'ABP Ananda', state: 'West Bengal', lang: 'Bengali', color: '#283593' },
  { handle: 'News18Bangla', name: 'News18 Bangla', state: 'West Bengal', lang: 'Bengali', color: '#e65100' },
  { handle: 'Zee24Ghanta', name: 'Zee 24 Ghanta', state: 'West Bengal', lang: 'Bengali', color: '#1565c0' },

  { handle: 'abpmajhatv', name: 'ABP Majha', state: 'Maharashtra', lang: 'Marathi', color: '#c62828' },
  { handle: 'TV9MarathiLive', name: 'TV9 Marathi', state: 'Maharashtra', lang: 'Marathi', color: '#e65100' },
  { handle: 'Zee24Taas', name: 'Zee 24 Taas', state: 'Maharashtra', lang: 'Marathi', color: '#1565c0' },
  { handle: 'News18Marathi', name: 'News18 Marathi', state: 'Maharashtra', lang: 'Marathi', color: '#e65100' },

  { handle: 'TV9GujaratiNews', name: 'TV9 Gujarati', state: 'Gujarat', lang: 'Gujarati', color: '#ef6c00' },
  { handle: 'News18Gujarati', name: 'News18 Gujarati', state: 'Gujarat', lang: 'Gujarati', color: '#e65100' },

  { handle: 'PTCNews', name: 'PTC News', state: 'Punjab', lang: 'Punjabi', color: '#f9a825' },
  { handle: 'News18Punjab', name: 'News18 Punjab', state: 'Punjab', lang: 'Punjabi', color: '#2e7d32' },

  { handle: 'News18UP', name: 'News18 UP', state: 'Uttar Pradesh', lang: 'Hindi', color: '#e65100' },
  { handle: 'ABPNewsUP', name: 'ABP Ganga', state: 'Uttar Pradesh', lang: 'Hindi', color: '#b71c1c' },

  { handle: 'News18MPChhattisgarh', name: 'News18 MP Chhattisgarh', state: 'Madhya Pradesh', lang: 'Hindi', color: '#e65100' },

  { handle: 'TV9TeluguLive', name: 'TV9 Telugu', state: 'Telangana', lang: 'Telugu', color: '#4a148c' },
  { handle: 'ntvtelugu', name: 'NTV Telugu', state: 'Andhra Pradesh', lang: 'Telugu', color: '#6a1b9a' },
  { handle: 'abntelugutv', name: 'ABN Telugu', state: 'Andhra Pradesh', lang: 'Telugu', color: '#4a148c' },
  { handle: 'News18Telangana', name: 'News18 Telangana', state: 'Telangana', lang: 'Telugu', color: '#e65100' },

  { handle: 'OTVKhabar', name: 'OTV News', state: 'Odisha', lang: 'Odia', color: '#0277bd' },
  { handle: 'News18Odia', name: 'News18 Odia', state: 'Odisha', lang: 'Odia', color: '#e65100' },

  { handle: 'News18AssamNortheastLive', name: 'News18 Assam NE', state: 'Assam', lang: 'Assamese', color: '#2e7d32' },
  { handle: 'PratidinTime', name: 'Pratidin Time', state: 'Assam', lang: 'Assamese', color: '#d32f2f' },
  { handle: 'etvandhrapradesh', name: 'ETV Andhra Pradesh', state: 'Andhra Pradesh', lang: 'Telugu', color: '#d32f2f' },
  { handle: 'ddnewsarunachal4576', name: 'DD News Arunachal', state: 'Arunachal Pradesh', lang: 'English', color: '#1976d2' },
  { handle: 'aninewsindia', name: 'ANI News India', state: 'Assam', lang: 'English', color: '#455a64' },
  { handle: 'biharinews', name: 'Bihari News', state: 'Bihar', lang: 'Hindi', color: '#6a1b9a' },
  { handle: 'ibc24innews', name: 'IBC24 News', state: 'Chhattisgarh', lang: 'Hindi', color: '#c62828' },
  { handle: 'prudentmediagoatv', name: 'Prudent Media Goa TV', state: 'Goa', lang: 'Konkani', color: '#2e7d32' },
  { handle: 'news18gujarati', name: 'News18 Gujarati Live', state: 'Gujarat', lang: 'Gujarati', color: '#ad1457' },
  { handle: 'stvharyananews1', name: 'STV Haryana News', state: 'Haryana', lang: 'Hindi', color: '#ef6c00' },
  { handle: 'todayhimachalnews', name: 'Today Himachal News', state: 'Himachal Pradesh', lang: 'Hindi', color: '#1565c0' },
  { handle: 'jkupdate', name: 'JK Update', state: 'Jammu & Kashmir', lang: 'Urdu', color: '#283593' },
  { handle: 'newsjharkhandnj', name: 'News Jharkhand', state: 'Jharkhand', lang: 'Hindi', color: '#00897b' },
  { handle: 'news18kerala', name: 'News18 Kerala Live', state: 'Kerala', lang: 'Malayalam', color: '#4a148c' },
  { handle: 'cleannewsmp', name: 'Clean News MP', state: 'Madhya Pradesh', lang: 'Hindi', color: '#bf360c' },
  { handle: 'jaimaharashtranews', name: 'Jai Maharashtra News', state: 'Maharashtra', lang: 'Marathi', color: '#1b5e20' },
  { handle: 'sktvmanipur', name: 'SKTV Manipur', state: 'Manipur', lang: 'Manipuri', color: '#6d4c41' },
  { handle: 'meghalayanews24', name: 'Meghalaya News 24', state: 'Meghalaya', lang: 'English', color: '#37474f' },
  { handle: 'ddnewsaizawl', name: 'DD News Aizawl', state: 'Mizoram', lang: 'Mizo', color: '#0277bd' },
  { handle: 'nagalandnewsnetwork4327', name: 'Nagaland News Network', state: 'Nagaland', lang: 'English', color: '#5d4037' },
  { handle: 'otvodisha', name: 'OTV Odisha', state: 'Odisha', lang: 'Odia', color: '#c2185b' },
  { handle: 'news18_punjab', name: 'News18 Punjab Live', state: 'Punjab', lang: 'Punjabi', color: '#7b1fa2' },
  { handle: 'news18rajasthan', name: 'News18 Rajasthan', state: 'Rajasthan', lang: 'Hindi', color: '#f57c00' },
  { handle: 'sikkimchronicle', name: 'Sikkim Chronicle', state: 'Sikkim', lang: 'English', color: '#388e3c' },
  { handle: 'news18tamilnadu', name: 'News18 Tamil Live', state: 'Tamil Nadu', lang: 'Tamil', color: '#d81b60' },
  { handle: 'tnewstelugu', name: 'T News Telugu', state: 'Telangana', lang: 'Telugu', color: '#8e24aa' },
  { handle: 'rplusnews24x7', name: 'R Plus News 24x7', state: 'Tripura', lang: 'Bengali', color: '#0097a7' },
  { handle: 'cleannewsup', name: 'Clean News UP', state: 'Uttar Pradesh', lang: 'Hindi', color: '#c0ca33' },
  { handle: 'todayuttrakhandnews', name: 'Today Uttarakhand News', state: 'Uttarakhand', lang: 'Hindi', color: '#0288d1' },
  { handle: 'republicbangla', name: 'Republic Bangla', state: 'West Bengal', lang: 'Bengali', color: '#b71c1c' },
];

const FETCH_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

function extractAvatarFromHtml(html = '') {
  if (!html) return null;
  const raw =
    html.match(/"channelMetadataRenderer"[\s\S]{0,1400}?"avatar"\s*:\s*\{"thumbnails"\s*:\s*\[\s*\{"url"\s*:\s*"([^"]+)"/)?.[1] ||
    html.match(/"videoOwnerRenderer"\s*:\s*\{"thumbnail"\s*:\s*\{"thumbnails"\s*:\s*\[\s*\{"url"\s*:\s*"([^"]+)"/)?.[1] ||
    html.match(/<link\s+rel="image_src"\s+href="(https:\/\/yt3\.(?:googleusercontent|ggpht)\.com\/[^"]+)"/i)?.[1] ||
    html.match(/<meta\s+property="og:image"\s+content="(https:\/\/yt3\.(?:googleusercontent|ggpht)\.com\/[^"]+)"/i)?.[1] ||
    html.match(/https:\/\/yt3\.(?:googleusercontent|ggpht)\.com\/[^\s"'\\<>]+/)?.[0] ||
    null;

  if (!raw) return null;
  return raw.replace(/\\u0026/g, '&').replace(/=s\d+-c-k/, '=s88-c-k');
}

async function fetchChannelHomeAvatar(handle) {
  const cached = avatarCache.get(handle);
  if (cached !== undefined) return cached;

  try {
    const resp = await fetch(`https://www.youtube.com/@${handle}`, {
      headers: FETCH_HEADERS,
      signal: AbortSignal.timeout(6000),
    });
    if (!resp.ok) {
      avatarCache.set(handle, null, 3600);
      return null;
    }
    const html = await resp.text();
    const avatar = extractAvatarFromHtml(html);
    avatarCache.set(handle, avatar);
    return avatar;
  } catch {
    avatarCache.set(handle, null, 3600);
    return null;
  }
}

async function fetchLiveVideoId(handle) {
  const cacheKey = `yt_live_${handle}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const resp = await fetch(`https://www.youtube.com/@${handle}/live`, {
      headers: FETCH_HEADERS,
      signal: AbortSignal.timeout(8000),
    });

    if (!resp.ok) {
      const avatar = await fetchChannelHomeAvatar(handle);
      return avatar ? { videoId: null, isLive: false, avatar } : null;
    }

    const html = await resp.text();
    let vid = null;
    const canonMatch = html.match(/<link\s+rel="canonical"\s+href="https:\/\/www\.youtube\.com\/watch\?v=([^"&]+)"/);
    if (canonMatch) vid = canonMatch[1];

    if (!vid) {
      const vidMatch = html.match(/"videoId"\s*:\s*"([a-zA-Z0-9_-]{11})"/);
      if (vidMatch) vid = vidMatch[1];
    }

    if (!vid) {
      const ogMatch = html.match(/<meta\s+property="og:url"\s+content="[^"]*?v=([a-zA-Z0-9_-]{11})/);
      if (ogMatch) vid = ogMatch[1];
    }

    const isLive = html.includes('"isLive":true') || html.includes('"isLiveContent":true');
    const avatar = extractAvatarFromHtml(html) || avatarCache.get(handle) || null;
    if (avatar) {
      avatarCache.set(handle, avatar);
    }

    const result = { videoId: vid || null, isLive: Boolean(vid && isLive), avatar };
    cache.set(cacheKey, result);
    return result;
  } catch (err) {
    console.error(`[YT] Failed to fetch live ID for @${handle}:`, err.message);
    return null;
  }
}

async function backfillMissingAvatars(channels) {
  const missing = channels.filter((c) => !c.avatar);
  if (missing.length === 0) return;
  await Promise.allSettled(
    missing.map(async (c) => {
      const av = await fetchChannelHomeAvatar(c.handle);
      if (av) c.avatar = av;
    })
  );
  cache.set('all_live_streams', channels, 600);
}

function buildEmbedUrl(handle, videoId) {
  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&rel=0&modestbranding=1`;
  }
  return `https://www.youtube.com/embed/live_stream?channel=${handle}&autoplay=1&mute=1`;
}

async function fetchAllLiveStreams() {
  const cacheKey = 'all_live_streams';
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  console.log('[YT] Fetching live stream IDs & avatars for', CHANNELS.length, 'channels...');

  const results = await Promise.allSettled(
    CHANNELS.map(async (ch) => {
      const live = await fetchLiveVideoId(ch.handle);
      return {
        ...ch,
        videoId: live?.videoId || null,
        isLive: live?.isLive || false,
        avatar: live?.avatar || null,
        embedUrl: buildEmbedUrl(ch.handle, live?.videoId || null),
        ytLink: `https://www.youtube.com/@${ch.handle}/live`,
      };
    })
  );

  const channels = results.map((r) => (r.status === 'fulfilled' ? r.value : null)).filter(Boolean);

  channels.sort((a, b) => {
    if (a.isLive && !b.isLive) return -1;
    if (!a.isLive && b.isLive) return 1;
    return 0;
  });

  const liveCount = channels.filter((c) => c.isLive).length;
  const avatarCount = channels.filter((c) => c.avatar).length;
  console.log(`[YT] Found ${liveCount}/${channels.length} live channels (${avatarCount} YouTube avatars)`);

  cache.set(cacheKey, channels, 600);
  // Warm any remaining avatars in background without delaying initial response
  backfillMissingAvatars(channels).catch(() => {});
  return channels;
}

module.exports = { fetchAllLiveStreams, fetchLiveVideoId, CHANNELS };
