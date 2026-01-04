const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema(
  {
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    votes: {
        mbti: { type: String, default: '' },
        enneagram: { type: String, default: '' },
        zodiac: { type: String, default: '' },
    },
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],   
    likesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Comment', CommentSchema);