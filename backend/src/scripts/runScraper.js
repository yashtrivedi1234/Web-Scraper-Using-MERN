import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { runScrapeAndStore } from '../services/scraper.js';

const main = async () => {
  await connectDB(process.env.MONGO_URI);
  const result = await runScrapeAndStore();
  console.log(`Scraped ${result.count}, upserted ${result.upserted}`);
  await mongoose.disconnect();
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
