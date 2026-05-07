import { Router } from 'express';
import {
  getStories,
  getStoryById,
  toggleBookmark,
  getMyBookmarks,
  refreshStories,
} from '../controllers/storyController.js';
import { protect } from '../middleware/auth.js';
import { optionalAuth } from '../middleware/optionalAuth.js';

const router = Router();

router.post('/refresh', refreshStories);
router.get('/bookmarks', protect, getMyBookmarks);
router.post('/:id/bookmark', protect, toggleBookmark);
router.get('/:id', optionalAuth, getStoryById);
router.get('/', optionalAuth, getStories);

export default router;
