import mongoose from 'mongoose';

const storySchema = new mongoose.Schema(
  {
    hnId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      default: '',
    },
    points: {
      type: Number,
      default: 0,
      index: true,
    },
    author: {
      type: String,
      default: 'unknown',
    },
    postedTime: {
      type: String,
      default: '',
    },
    postedAt: {
      type: Date,
      default: null,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    rank: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Story', storySchema);
