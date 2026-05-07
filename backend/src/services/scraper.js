import axios from 'axios';
import * as cheerio from 'cheerio';
import Story from '../models/Story.js';

const DEFAULT_URL = 'https://news.ycombinator.com';

const parseHnDate = (titleAttr) => {
  if (!titleAttr) return null;
  const iso = titleAttr.split(' ')[0];
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
};

export const scrapeTopStories = async ({
  url = process.env.SCRAPER_URL || DEFAULT_URL,
  limit = Number(process.env.SCRAPER_TOP_LIMIT) || 10,
} = {}) => {
  const { data: html } = await axios.get(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (compatible; HN-MERN-Scraper/1.0; +https://example.com/bot)',
    },
    timeout: 15000,
  });

  const $ = cheerio.load(html);
  const rows = $('tr.athing').slice(0, limit);
  const stories = [];

  rows.each((_, el) => {
    const $row = $(el);
    const hnId = $row.attr('id');
    const $titleLink = $row.find('.titleline > a').first();
    const title = $titleLink.text().trim();
    const url = $titleLink.attr('href') || '';
    const rank = parseInt($row.find('.rank').text().replace('.', ''), 10) || 0;

    const $sub = $row.next('tr').find('.subtext');
    const points =
      parseInt($sub.find('.score').text().replace(/\D/g, ''), 10) || 0;
    const author = $sub.find('.hnuser').text().trim() || 'unknown';
    const ageEl = $sub.find('.age');
    const postedTime = ageEl.find('a').first().text().trim();
    const postedAt = parseHnDate(ageEl.attr('title'));

    let commentsCount = 0;
    $sub.find('a').each((_i, a) => {
      const t = $(a).text();
      if (/comment/i.test(t)) {
        commentsCount = parseInt(t.replace(/\D/g, ''), 10) || 0;
      }
    });

    if (hnId && title) {
      stories.push({
        hnId,
        title,
        url,
        points,
        author,
        postedTime,
        postedAt,
        commentsCount,
        rank,
      });
    }
  });

  return stories;
};

export const persistStories = async (stories) => {
  if (!stories.length) return { upserted: 0 };

  const ops = stories.map((s) => ({
    updateOne: {
      filter: { hnId: s.hnId },
      update: { $set: s },
      upsert: true,
    },
  }));

  const result = await Story.bulkWrite(ops, { ordered: false });
  return {
    upserted: (result.upsertedCount || 0) + (result.modifiedCount || 0),
  };
};

export const runScrapeAndStore = async (opts) => {
  const stories = await scrapeTopStories(opts);
  const result = await persistStories(stories);
  return { count: stories.length, ...result };
};
