const express = require('express');
const router = express.Router();
const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 600 }); // 10 min cache

const YAHOO_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; BharatMonitor/2.0)',
  Accept: 'application/json',
};

const INDICES = [
  { symbol: '^BSESN', label: 'SENSEX', country: 'India', base: 78534 },
  { symbol: '^NSEI', label: 'NIFTY 50', country: 'India', base: 23685 },
  { symbol: '^NSEBANK', label: 'BANK NIFTY', country: 'India', base: 51400 },
  { symbol: '^GSPC', label: 'S&P 500', country: 'USA', base: 5845 },
  { symbol: '^IXIC', label: 'NASDAQ', country: 'USA', base: 18420 },
  { symbol: '^FTSE', label: 'FTSE 100', country: 'UK', base: 8245 },
  { symbol: '^N225', label: 'NIKKEI 225', country: 'Japan', base: 41250 },
  { symbol: '000001.SS', label: 'SHANGHAI', country: 'China', base: 3185 },
];

const COMMODITY_SYMBOLS = [
  { symbol: 'GC=F', id: 'Gold (XAU)', unit: 'USD/oz', base: 2650 },
  { symbol: 'SI=F', id: 'Silver (XAG)', unit: 'USD/oz', base: 31.2 },
  { symbol: 'BZ=F', id: 'Brent Crude', unit: 'USD/bbl', base: 74.5 },
  { symbol: 'NG=F', id: 'Nat Gas', unit: 'USD/MMBtu', base: 2.9 },
];

const STOCKS = [
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries', sector: 'Energy' },
  { symbol: 'TCS.NS', name: 'TCS', sector: 'Technology' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank', sector: 'Banking' },
  { symbol: 'INFY.NS', name: 'Infosys', sector: 'Technology' },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank', sector: 'Banking' },
  { symbol: 'HINDUNILVR.NS', name: 'HUL', sector: 'FMCG' },
  { symbol: 'ITC.NS', name: 'ITC', sector: 'FMCG' },
  { symbol: 'LT.NS', name: 'L&T', sector: 'Infrastructure' },
  { symbol: 'SBIN.NS', name: 'SBI', sector: 'Banking' },
  { symbol: 'BHARTIARTL.NS', name: 'Bharti Airtel', sector: 'Telecom' },
  { symbol: 'WIPRO.NS', name: 'Wipro', sector: 'Technology' },
  { symbol: 'AXISBANK.NS', name: 'Axis Bank', sector: 'Banking' },
  { symbol: 'MARUTI.NS', name: 'Maruti Suzuki', sector: 'Auto' },
  { symbol: 'BAJFINANCE.NS', name: 'Bajaj Finance', sector: 'Finance' },
  { symbol: 'TATAMOTORS.NS', name: 'Tata Motors', sector: 'Auto' },
];

const MF_SCHEMES = [
  { code: '119551', name: 'Aditya Birla SL Frontline Equity (Direct)' },
  { code: '122639', name: 'Parag Parikh Flexi Cap Fund (Direct)' },
  { code: '120503', name: 'Axis ELSS Tax Saver (Direct)' },
  { code: '118989', name: 'HDFC Mid-Cap Opportunities (Direct)' },
  { code: '120716', name: 'UTI Nifty 50 Index Fund (Direct)' },
];

async function fetchYahooChart(symbol, range = '1mo', interval = '1d') {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      symbol
    )}?interval=${encodeURIComponent(interval)}&range=${encodeURIComponent(range)}`;
    const { data } = await axios.get(url, { timeout: 5500, headers: YAHOO_HEADERS });
    const result = data?.chart?.result?.[0];
    if (!result) return null;
    const meta = result.meta || {};
    const closes = (result.indicators?.quote?.[0]?.close || []).filter(
      (n) => typeof n === 'number' && !Number.isNaN(n)
    );
    const timestamps = result.timestamp || [];
    const price = Number(meta.regularMarketPrice || closes[closes.length - 1] || 0);
    const prevClose = Number(meta.chartPreviousClose || meta.previousClose || closes[0] || price);
    const change = price - prevClose;
    const pct = prevClose ? (change / prevClose) * 100 : 0;

    return {
      symbol,
      price: Number(price.toFixed(2)),
      prevClose: Number(prevClose.toFixed(2)),
      change: Number(change.toFixed(2)),
      pct: Number(pct.toFixed(2)),
      history: closes.slice(-24).map((v) => Number(v.toFixed(2))),
      series: timestamps
        .map((ts, i) => ({
          date: new Date(ts * 1000).toISOString().slice(0, 10),
          value: result.indicators?.quote?.[0]?.close?.[i],
        }))
        .filter((pt) => typeof pt.value === 'number' && !Number.isNaN(pt.value))
        .map((pt) => ({ ...pt, value: Number(pt.value.toFixed(2)) })),
      live: true,
    };
  } catch {
    return null;
  }
}

async function fetchForexRates() {
  const cached = cache.get('forex_rates');
  if (cached) return cached;

  try {
    const { data } = await axios.get('https://open.er-api.com/v6/latest/USD', { timeout: 5500 });
    const rates = data?.rates || {};
    const inr = Number(rates.INR || 84.5);
    const pairs = [
      { id: 'USD/INR', name: 'US Dollar', val: Number(inr.toFixed(2)), base: '1 USD' },
      {
        id: 'EUR/INR',
        name: 'Euro',
        val: rates.EUR ? Number((inr / rates.EUR).toFixed(2)) : 91.2,
        base: '1 EUR',
      },
      {
        id: 'GBP/INR',
        name: 'British Pound',
        val: rates.GBP ? Number((inr / rates.GBP).toFixed(2)) : 107.4,
        base: '1 GBP',
      },
      {
        id: 'AED/INR',
        name: 'UAE Dirham',
        val: rates.AED ? Number((inr / rates.AED).toFixed(2)) : 23.0,
        base: '1 AED',
      },
      {
        id: 'SGD/INR',
        name: 'Singapore Dollar',
        val: rates.SGD ? Number((inr / rates.SGD).toFixed(2)) : 63.1,
        base: '1 SGD',
      },
      {
        id: 'JPY/INR',
        name: '100 Japanese Yen',
        val: rates.JPY ? Number(((inr / rates.JPY) * 100).toFixed(2)) : 55.8,
        base: '100 JPY',
      },
    ];
    const payload = {
      live: true,
      usdInr: Number(inr.toFixed(2)),
      updatedAt: data.time_last_update_utc || new Date().toISOString(),
      pairs,
    };
    cache.set('forex_rates', payload, 900);
    return payload;
  } catch {
    return {
      live: false,
      usdInr: 84.5,
      updatedAt: new Date().toISOString(),
      pairs: [
        { id: 'USD/INR', name: 'US Dollar', val: 84.5, base: '1 USD' },
        { id: 'EUR/INR', name: 'Euro', val: 90.8, base: '1 EUR' },
        { id: 'GBP/INR', name: 'British Pound', val: 106.9, base: '1 GBP' },
        { id: 'AED/INR', name: 'UAE Dirham', val: 23.0, base: '1 AED' },
      ],
    };
  }
}

async function fetchMutualFunds() {
  const cached = cache.get('amfi_mf');
  if (cached) return cached;

  const settled = await Promise.allSettled(
    MF_SCHEMES.map(async (s) => {
      const { data } = await axios.get(`https://api.mfapi.in/mf/${s.code}/latest`, { timeout: 5500 });
      const latest = data?.data?.[0];
      return {
        code: s.code,
        name: data?.meta?.scheme_name || s.name,
        fundHouse: data?.meta?.fund_house || 'AMFI India',
        category: data?.meta?.scheme_category || 'Equity',
        nav: latest?.nav ? Number(parseFloat(latest.nav).toFixed(2)) : null,
        date: latest?.date || '',
      };
    })
  );

  const list = settled
    .filter((r) => r.status === 'fulfilled' && r.value.nav !== null)
    .map((r) => r.value);
  if (list.length > 0) cache.set('amfi_mf', list, 1800);
  return list;
}

// GET /api/markets
router.get('/', async (req, res) => {
  const cached = cache.get('markets_bundle');
  if (cached) return res.json(cached);

  const [indexRes, stockRes, commodityRes, forex, mutualFunds] = await Promise.all([
    Promise.allSettled(INDICES.map((idx) => fetchYahooChart(idx.symbol, '1mo', '1d'))),
    Promise.allSettled(STOCKS.map((st) => fetchYahooChart(st.symbol, '1mo', '1d'))),
    Promise.allSettled(COMMODITY_SYMBOLS.map((c) => fetchYahooChart(c.symbol, '1mo', '1d'))),
    fetchForexRates(),
    fetchMutualFunds(),
  ]);

  const indices = INDICES.map((idx, i) => {
    const q = indexRes[i]?.status === 'fulfilled' ? indexRes[i].value : null;
    if (q) {
      return { ...idx, ...q };
    }
    return { ...idx, price: idx.base, change: 0, pct: 0, history: [idx.base], live: false };
  });

  const stocks = STOCKS.map((st, i) => {
    const q = stockRes[i]?.status === 'fulfilled' ? stockRes[i].value : null;
    return q
      ? { ...st, ...q }
      : { ...st, price: 0, change: 0, pct: 0, history: [], live: false };
  }).filter((s) => s.price > 0);

  const commodities = COMMODITY_SYMBOLS.map((c, i) => {
    const q = commodityRes[i]?.status === 'fulfilled' ? commodityRes[i].value : null;
    return q
      ? { ...c, val: q.price, pct: q.pct, history: q.history, live: true }
      : { ...c, val: c.base, pct: 0, history: [c.base], live: false };
  });

  // Compute real sector aggregation from live NSE stock quotes
  const sectorBuckets = {};
  for (const s of stocks) {
    if (!sectorBuckets[s.sector]) sectorBuckets[s.sector] = [];
    sectorBuckets[s.sector].push(s.pct);
  }
  const heatmap = Object.entries(sectorBuckets).map(([sector, vals]) => ({
    sector,
    pct: Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)),
  }));

  const usdInr = forex?.usdInr || 84.5;
  const goldQuote = commodityRes[0]?.status === 'fulfilled' ? commodityRes[0].value : null;
  const goldInr10g = goldQuote?.price
    ? Math.round(((goldQuote.price * usdInr) / 31.1035) * 10)
    : null;

  const goldHistory = (goldQuote?.series || []).slice(-30).map((pt) => ({
    day: pt.date.slice(5),
    price: Math.round(((pt.value * usdInr) / 31.1035) * 10),
  }));

  const result = {
    indices,
    stocks,
    commodities,
    forex,
    mutualFunds,
    heatmap,
    goldInr10g,
    goldHistory,
    macroBenchmarks: [
      { label: 'RBI Repo Rate', value: '6.50%', note: 'Policy Rate (MPC)' },
      { label: 'India 10Y G-Sec', value: '6.78%', note: 'Benchmark Bond Yield' },
      { label: 'USD / INR', value: `₹${usdInr}`, note: forex?.live ? 'Live FX Spot' : 'FX Reference' },
      ...(goldInr10g ? [{ label: '24K Gold (10g est.)', value: `₹${goldInr10g.toLocaleString('en-IN')}`, note: 'COMEX + INR Parity' }] : []),
    ],
    lastUpdated: new Date().toISOString(),
  };

  cache.set('markets_bundle', result, 300);
  res.json(result);
});

// GET /api/markets/history?range=3mo
router.get('/history', async (req, res) => {
  const allowed = ['1mo', '3mo', '6mo', '1y'];
  const range = allowed.includes(req.query.range) ? req.query.range : '3mo';
  const cacheKey = `markets_history_${range}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  const pairs = [
    ['Sensex', '^BSESN'],
    ['Nifty 50', '^NSEI'],
    ['S&P 500', '^GSPC'],
    ['FTSE 100', '^FTSE'],
    ['Nikkei 225', '^N225'],
  ];

  const fetched = await Promise.all(pairs.map(([, sym]) => fetchYahooChart(sym, range, '1d')));
  const dateMap = new Map();

  fetched.forEach((chart, idx) => {
    const [key] = pairs[idx];
    if (!chart?.series) return;
    for (const pt of chart.series) {
      if (!dateMap.has(pt.date)) dateMap.set(pt.date, { time: pt.date });
      dateMap.get(pt.date)[key] = pt.value;
    }
  });

  const timeline = Array.from(dateMap.values())
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((row) => ({
      ...row,
      time: row.time.slice(5), // MM-DD for crisp axis labels
    }));

  const payload = { range, timeline, live: timeline.length > 0 };
  cache.set(cacheKey, payload, 1800);
  res.json(payload);
});

// GET /api/markets/live
router.get('/live', async (req, res) => {
  const cached = cache.get('markets_bundle');
  if (cached) {
    return res.json({ indices: cached.indices, forex: cached.forex, timestamp: Date.now() });
  }
  const indexRes = await Promise.allSettled(INDICES.map((idx) => fetchYahooChart(idx.symbol, '5d', '1d')));
  const indices = INDICES.map((idx, i) => {
    const q = indexRes[i]?.status === 'fulfilled' ? indexRes[i].value : null;
    return q ? { ...idx, ...q } : { ...idx, price: idx.base, change: 0, pct: 0, live: false };
  });
  res.json({ indices, timestamp: Date.now() });
});

module.exports = router;
