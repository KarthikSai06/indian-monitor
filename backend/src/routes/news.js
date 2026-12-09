const express = require('express');
const router = express.Router();
const NodeCache = require('node-cache');
const { getNews, getTelemetry } = require('../services/rssFetcher');

const holidaysCache = new NodeCache({ stdTTL: 21600 }); // 6 hours

// GET /api/news/holidays (must precede /:category)
router.get('/holidays', async (req, res) => {
  const cached = holidaysCache.get('in_holidays');
  if (cached) return res.json(cached);

  try {
    const response = await fetch(
      'https://calendar.google.com/calendar/ical/en.indian%23holiday%40group.v.calendar.google.com/public/basic.ics',
      { signal: AbortSignal.timeout(6000) }
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const ics = await response.text();
    const todayIso = new Date().toISOString().slice(0, 10);
    const todayMs = new Date(todayIso).getTime();

    const blocks = ics.split('BEGIN:VEVENT').slice(1);
    const seen = new Set();
    const upcoming = [];

    for (const raw of blocks) {
      const dateMatch = raw.match(/DTSTART(?:;VALUE=DATE)?:(\d{4})(\d{2})(\d{2})/);
      const sumMatch = raw.match(/SUMMARY:([^\r\n]+)/);
      if (!dateMatch || !sumMatch) continue;
      const isoDate = `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`;
      if (isoDate < todayIso) continue;
      const name = sumMatch[1].replace(/\\,/g, ',').trim();
      const key = `${isoDate}::${name}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const daysUntil = Math.max(0, Math.round((new Date(isoDate).getTime() - todayMs) / 86400000));
      upcoming.push({ date: isoDate, name, daysUntil });
    }

    upcoming.sort((a, b) => a.date.localeCompare(b.date));
    const payload = { holidays: upcoming.slice(0, 12), updatedAt: new Date().toISOString() };
    holidaysCache.set('in_holidays', payload);
    res.json(payload);
  } catch (err) {
    res.json({ holidays: [], error: err.message });
  }
});

// GET /api/news/telemetry (must precede /:category)
router.get('/telemetry', async (req, res) => {
  try {
    const telemetry = await getTelemetry();
    res.json(telemetry);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch telemetry' });
  }
});

// GET /api/news or /api/news/:category
function handleNews(req, res) {
  const category = req.params.category || 'national';
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const search = req.query.search || '';

  const result = getNews(category, page, limit, search);
  res.json(result);
}

router.get('/', handleNews);
router.get('/:category', handleNews);

module.exports = router;
