const express = require('express');
const router = express.Router();
const axios = require('axios');
const { getNews } = require('../services/rssFetcher');

const CRICAPI_KEY = process.env.CRICAPI_KEY;
let cricketCache = null;
let cricketCachedAt = 0;

function getCricketStoriesFallback() {
  try {
    const sports = getNews('sports', 1, 35)?.articles || [];
    const cricketRe = /\b(cricket|bcci|ipl|wpl|t20|odi|test match|ranji|wicket|century|innings|ind vs|rohit|virat|kohli|bumrah|dhoni|gill|gavaskar|icc)\b/i;
    const filtered = sports.filter(
      (a) => cricketRe.test(`${a.title} ${a.description}`) || /cricinfo/i.test(a.source || '')
    );
    return (filtered.length > 0 ? filtered : sports).slice(0, 6).map((a) => ({
      id: a.id,
      title: a.title,
      source: a.source,
      link: a.link,
      pubDate: a.pubDate,
      thumbnail: a.thumbnail,
    }));
  } catch {
    return [];
  }
}

// GET /api/cricket/live
router.get('/live', async (req, res) => {
  const now = Date.now();
  const stories = getCricketStoriesFallback();

  // Cache for 5 minutes (cricket scores update frequently)
  if (cricketCache && now - cricketCachedAt < 5 * 60 * 1000) {
    return res.json({
      ...cricketCache,
      stories: cricketCache.stories?.length ? cricketCache.stories : stories,
    });
  }

  if (!CRICAPI_KEY) {
    return res.json({
      matches: [],
      stories,
      mode: 'rss-stories',
      updatedAt: new Date().toISOString(),
    });
  }

  try {
    const { data } = await axios.get(
      `https://api.cricapi.com/v1/currentMatches?apikey=${CRICAPI_KEY}&offset=0`,
      { timeout: 6000 }
    );

    if (!data || data.status !== 'success') {
      return res.json({ matches: [], stories, mode: 'rss-stories', updatedAt: new Date().toISOString() });
    }

    const matches = (data.data || [])
      .filter(m => m.matchType && m.status)
      .slice(0, 6)
      .map(m => ({
        id: m.id,
        name: m.name || `${m.teams?.[0]} vs ${m.teams?.[1]}`,
        teams: m.teams || [],
        status: m.status,
        matchType: m.matchType?.toUpperCase(),
        score: m.score || [],
        venue: m.venue,
        date: m.date,
        dateTimeGMT: m.dateTimeGMT,
        matchStarted: m.matchStarted,
        matchEnded: m.matchEnded,
      }));

    const result = {
      matches,
      stories,
      mode: matches.length > 0 ? 'live-scores' : 'rss-stories',
      updatedAt: new Date().toISOString(),
    };
    cricketCache = result;
    cricketCachedAt = now;
    res.json(result);
  } catch (err) {
    console.error('[Cricket] API Error:', err.message);
    if (cricketCache) {
      return res.json({
        ...cricketCache,
        stories: cricketCache.stories?.length ? cricketCache.stories : stories,
      });
    }
    res.json({ matches: [], stories, mode: 'rss-stories', error: 'Failed to fetch live scorecard' });
  }
});

module.exports = router;
