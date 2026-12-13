/**
 * SmartCache — Production-inspired in-memory cache engine combining:
 * 1. S3-FIFO (Small/Main/Ghost queues): O(1) scan-resistant eviction that prevents
 *    one-off lookups from polluting hot keys.
 * 2. Singleflight Request Coalescing: Concurrent misses for the same key share
 *    one upstream promise (neutralizes thundering herds / cache stampedes).
 * 3. Soft-TTL / Hard-TTL Stale-While-Revalidate (SWR): Serves expired-but-usable
 *    entries immediately in 0ms while refreshing silently in the background, plus
 *    serve-stale-on-error resilience.
 * 4. Weak ETag + HTTP 304 Conditional Response helper & telemetry metrics.
 */

const REGISTRY = new Map();

function computeWeakEtag(value) {
  let str;
  try {
    str = typeof value === 'string' ? value : JSON.stringify(value);
  } catch {
    str = String(value);
  }
  let h1 = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h1 ^= str.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return `W/"${str.length.toString(36)}-${(h1 >>> 0).toString(36)}"`;
}

class SmartCache {
  constructor(name, { maxEntries = 200, defaultSoftTtlMs = 300_000, defaultHardTtlMs = 1_800_000 } = {}) {
    this.name = name;
    this.maxEntries = Math.max(16, maxEntries);
    this.smallCap = Math.max(4, Math.floor(this.maxEntries * 0.12));
    this.mainCap = Math.max(12, this.maxEntries - this.smallCap);
    this.defaultSoftTtlMs = defaultSoftTtlMs;
    this.defaultHardTtlMs = defaultHardTtlMs;

    this.entries = new Map(); // key -> { value, etag, softExpiresAt, hardExpiresAt, freq, queue, isNegative }
    this.smallQueue = [];
    this.mainQueue = [];
    this.ghostQueue = [];
    this.ghostSet = new Set();
    this.inFlight = new Map(); // key -> Promise

    this.stats = {
      hits: 0,
      staleHits: 0,
      misses: 0,
      coalesced: 0,
      evictions: 0,
      negativeHits: 0,
      errorsServedStale: 0,
    };

    REGISTRY.set(name, this);
  }

  _recordGhost(key) {
    if (this.ghostSet.has(key)) return;
    this.ghostSet.add(key);
    this.ghostQueue.push(key);
    while (this.ghostQueue.length > this.maxEntries) {
      const oldest = this.ghostQueue.shift();
      this.ghostSet.delete(oldest);
    }
  }

  _evictMainOne() {
    let guard = this.mainQueue.length * 4 + 4;
    while (this.mainQueue.length > 0 && guard-- > 0) {
      const candidate = this.mainQueue.shift();
      const entry = this.entries.get(candidate);
      if (!entry || entry.queue !== 'main') continue;
      if (entry.freq > 0) {
        entry.freq -= 1;
        this.mainQueue.push(candidate);
      } else {
        this.entries.delete(candidate);
        this.stats.evictions++;
        return;
      }
    }
  }

  _evictSmallOne() {
    let guard = this.smallQueue.length * 2 + 4;
    while (this.smallQueue.length > 0 && guard-- > 0) {
      const candidate = this.smallQueue.shift();
      const entry = this.entries.get(candidate);
      if (!entry || entry.queue !== 'small') continue;
      if (entry.freq > 0) {
        entry.freq = 0;
        entry.queue = 'main';
        this.mainQueue.push(candidate);
        while (this.mainQueue.length > this.mainCap) {
          this._evictMainOne();
        }
      } else {
        this.entries.delete(candidate);
        this._recordGhost(candidate);
        this.stats.evictions++;
        return;
      }
    }
  }

  set(key, value, { softTtlMs, hardTtlMs, isNegative = false } = {}) {
    const now = Date.now();
    const soft = softTtlMs ?? this.defaultSoftTtlMs;
    const hard = Math.max(soft, hardTtlMs ?? this.defaultHardTtlMs);
    const etag = computeWeakEtag(value);

    const existing = this.entries.get(key);
    if (existing) {
      existing.value = value;
      existing.etag = etag;
      existing.softExpiresAt = now + soft;
      existing.hardExpiresAt = now + hard;
      existing.isNegative = isNegative;
      return existing;
    }

    const admittedToMain = this.ghostSet.delete(key);
    const queueName = admittedToMain ? 'main' : 'small';
    const entry = {
      value,
      etag,
      softExpiresAt: now + soft,
      hardExpiresAt: now + hard,
      freq: 0,
      queue: queueName,
      isNegative,
    };
    this.entries.set(key, entry);

    if (queueName === 'main') {
      this.mainQueue.push(key);
      while (this.mainQueue.length > this.mainCap) {
        this._evictMainOne();
      }
    } else {
      this.smallQueue.push(key);
      while (this.smallQueue.length > this.smallCap) {
        this._evictSmallOne();
      }
    }
    return entry;
  }

  getEntry(key) {
    const entry = this.entries.get(key);
    if (!entry) return null;
    if (Date.now() >= entry.hardExpiresAt) {
      this.entries.delete(key);
      return null;
    }
    entry.freq = Math.min(3, entry.freq + 1);
    return entry;
  }

  _coalesce(key, fetcher, options) {
    if (this.inFlight.has(key)) {
      this.stats.coalesced++;
      return this.inFlight.get(key);
    }

    const promise = (async () => {
      try {
        const val = await fetcher();
        const entry = this.set(key, val, options);
        return { value: entry.value, etag: entry.etag, isNegative: entry.isNegative, cacheState: 'MISS' };
      } finally {
        this.inFlight.delete(key);
      }
    })();

    this.inFlight.set(key, promise);
    return promise;
  }

  async getOrFetch(key, fetcher, options = {}) {
    const now = Date.now();
    const existing = this.entries.get(key);

    if (existing && now < existing.softExpiresAt) {
      existing.freq = Math.min(3, existing.freq + 1);
      if (existing.isNegative) {
        this.stats.negativeHits++;
        return { value: existing.value, etag: existing.etag, isNegative: true, cacheState: 'NEG_HIT' };
      }
      this.stats.hits++;
      return { value: existing.value, etag: existing.etag, isNegative: false, cacheState: 'HIT' };
    }

    if (existing && !existing.isNegative && now < existing.hardExpiresAt) {
      existing.freq = Math.min(3, existing.freq + 1);
      this.stats.staleHits++;
      // Trigger background Singleflight revalidation without blocking current caller
      this._coalesce(key, fetcher, options).catch(() => {});
      return { value: existing.value, etag: existing.etag, isNegative: false, cacheState: 'STALE' };
    }

    this.stats.misses++;
    try {
      return await this._coalesce(key, fetcher, options);
    } catch (err) {
      if (existing && !existing.isNegative && options.serveStaleOnError !== false) {
        // Grace period extension to survive brief upstream outages
        existing.softExpiresAt = Date.now() + 30_000;
        this.stats.errorsServedStale++;
        return { value: existing.value, etag: existing.etag, isNegative: false, cacheState: 'STALE_ERR' };
      }
      throw err;
    }
  }

  getStats() {
    const totalReq = this.stats.hits + this.stats.staleHits + this.stats.misses;
    return {
      name: this.name,
      size: this.entries.size,
      maxEntries: this.maxEntries,
      inFlight: this.inFlight.size,
      ...this.stats,
      hitRatio: totalReq > 0 ? Number((((this.stats.hits + this.stats.staleHits) / totalReq) * 100).toFixed(1)) : 100,
    };
  }
}

function matchesEtag(headerValue, currentEtag) {
  if (!headerValue || !currentEtag) return false;
  const normalize = (t) => t.trim().replace(/^W\//i, '');
  const target = normalize(currentEtag);
  return String(headerValue)
    .split(',')
    .some((part) => {
      const trimmed = part.trim();
      return trimmed === '*' || normalize(trimmed) === target;
    });
}

function sendCachedJson(req, res, cachedResult, cacheControl = 'public, max-age=60, stale-while-revalidate=180') {
  if (cachedResult?.etag) {
    res.setHeader('ETag', cachedResult.etag);
  }
  if (cachedResult?.cacheState) {
    res.setHeader('X-Cache', cachedResult.cacheState);
  }
  if (cacheControl) {
    res.setHeader('Cache-Control', cacheControl);
  }
  const inm = req.headers?.['if-none-match'];
  if (matchesEtag(inm, cachedResult?.etag)) {
    return res.status(304).end();
  }
  return res.json(cachedResult.value);
}

function getAllCacheMetrics() {
  return Array.from(REGISTRY.values()).map((c) => c.getStats());
}

module.exports = { SmartCache, sendCachedJson, getAllCacheMetrics, computeWeakEtag };
