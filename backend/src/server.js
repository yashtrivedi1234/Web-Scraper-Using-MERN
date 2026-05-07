import 'dotenv/config';
import cron from 'node-cron';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { runScrapeAndStore } from './services/scraper.js';

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB(process.env.MONGO_URI);

  try {
    const result = await runScrapeAndStore();
    console.log(
      `Initial scrape: fetched ${result.count}, upserted ${result.upserted}`
    );
  } catch (err) {
    console.error('Initial scrape failed:', err.message);
  }

  const cronExpr = process.env.SCRAPER_CRON;
  if (cronExpr && cron.validate(cronExpr)) {
    cron.schedule(cronExpr, async () => {
      try {
        const result = await runScrapeAndStore();
        console.log(
          `[cron] scrape: fetched ${result.count}, upserted ${result.upserted}`
        );
      } catch (err) {
        console.error('[cron] scrape failed:', err.message);
      }
    });
    console.log(`Scrape scheduled with cron: ${cronExpr}`);
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
};

start().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
