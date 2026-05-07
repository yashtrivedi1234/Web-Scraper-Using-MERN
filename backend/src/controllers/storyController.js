import mongoose from 'mongoose';
import Story from '../models/Story.js';
import User from '../models/User.js';
import { runScrapeAndStore } from '../services/scraper.js';

const ALLOWED_HOSTS = new Set(['news.ycombinator.com']);

const validateScrapeUrl = (raw) => {
  if (!raw) return null;
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw Object.assign(new Error('Invalid URL'), { statusCode: 400 });
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw Object.assign(new Error('URL must be http(s)'), { statusCode: 400 });
  }
  if (!ALLOWED_HOSTS.has(parsed.hostname)) {
    throw Object.assign(
      new Error(
        `Only these hosts are allowed: ${[...ALLOWED_HOSTS].join(', ')}`
      ),
      { statusCode: 400 }
    );
  }
  return parsed.toString();
};

export const getStories = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      50
    );
    const skip = (page - 1) * limit;

    const [stories, total] = await Promise.all([
      Story.find().sort({ points: -1 }).skip(skip).limit(limit).lean(),
      Story.countDocuments(),
    ]);

    let bookmarkedSet = new Set();
    if (req.user) {
      bookmarkedSet = new Set(req.user.bookmarks.map((id) => id.toString()));
    }

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      stories: stories.map((s) => ({
        ...s,
        isBookmarked: bookmarkedSet.has(s._id.toString()),
      })),
    });
  } catch (err) {
    next(err);
  }
};

export const getStoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid story id' });
    }

    const story = await Story.findById(id).lean();
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    let isBookmarked = false;
    if (req.user) {
      isBookmarked = req.user.bookmarks.some(
        (b) => b.toString() === story._id.toString()
      );
    }

    res.json({ ...story, isBookmarked });
  } catch (err) {
    next(err);
  }
};

export const toggleBookmark = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid story id' });
    }

    const story = await Story.findById(id);
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    const user = await User.findById(req.user._id);
    const idx = user.bookmarks.findIndex((b) => b.toString() === id);
    let bookmarked;
    if (idx >= 0) {
      user.bookmarks.splice(idx, 1);
      bookmarked = false;
    } else {
      user.bookmarks.push(story._id);
      bookmarked = true;
    }
    await user.save();

    res.json({ storyId: id, bookmarked });
  } catch (err) {
    next(err);
  }
};

export const refreshStories = async (req, res, next) => {
  try {
    const url = validateScrapeUrl(req.body?.url);
    let limit = parseInt(req.body?.limit, 10);
    if (!Number.isFinite(limit) || limit <= 0) limit = undefined;
    if (limit && limit > 30) limit = 30;

    const result = await runScrapeAndStore({
      ...(url ? { url } : {}),
      ...(limit ? { limit } : {}),
    });

    res.json({
      message: 'Refresh complete',
      source: url || process.env.SCRAPER_URL || 'https://news.ycombinator.com',
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyBookmarks = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      options: { sort: { points: -1 } },
    });
    res.json({
      stories: user.bookmarks.map((s) => ({
        ...s.toObject(),
        isBookmarked: true,
      })),
    });
  } catch (err) {
    next(err);
  }
};
