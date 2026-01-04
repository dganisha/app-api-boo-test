const express = require('express');
const router = express.Router();

const Comment = require('../../models/Comment');
const User = require('../../models/User');
const e = require('express');

module.exports = function() {

  router.post('/comments/:commentId/like', async function(req, res) {
    try {
      const { commentId } = req.params;
      const { userId } = req.body;

      if (!userId) {
        return res.status(400).json({ message: 'userId is required' });
      }

      const userExists = await User.exists({ _id: userId });
      if (!userExists) return res.status(404).json({ message: 'User not found' });

      const comment = await Comment.findById(commentId);
      if (!comment) return res.status(404).json({ message: 'Comment not found' });

      const updated = await Comment.findOneAndUpdate(
        { _id: commentId, likedBy: { $ne: userId } },
        { $addToSet: { likedBy: userId }, $inc: { likesCount: 1 } },
        { new: true }
      ).lean();

      if (!updated) {
        const existing = await Comment.findById(commentId).lean();
        if (!existing) return res.status(404).json({ message: 'Comment not found' });
        return res.status(200).json({ message: 'Already liked', comment: existing })
      }

      return res.status(200).json({ message: 'Comment liked successfully', comment: updated });
    } catch (error) {
      console.error('Error liking comment:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });

  router.post('/comments/:commentId/unlike', async function(req, res) {
    try {
      const { commentId } = req.params;
      const { userId } = req.body;

      if (!userId) {
        return res.status(400).json({ message: 'userId is required' });
      }

      const userExists = await User.exists({ _id: userId });
      if (!userExists) return res.status(404).json({ message: 'User not found' });

      const comment = await Comment.findById(commentId);
      if (!comment) return res.status(404).json({ message: 'Comment not found' });

      const updated = await Comment.findOneAndUpdate(
        { _id: commentId, likedBy: userId },
        { $pull: { likedBy: userId }, $inc: { likesCount: -1 } },
        { new: true }
      ).lean();

      if (!updated) {
        const existing = await Comment.findById(commentId).lean();
        if (!existing) return res.status(404).json({ message: 'Comment not found' });
        return res.status(200).json({ message: 'Not previously liked', comment: existing })
      }

      return res.status(200).json({ message: 'Comment unliked successfully', comment: updated });
    } catch (error) {
      console.error('Error unliking comment:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });

  return router;
}