const express = require('express');
const router = express.Router();

const Comment = require('../../models/Comment');
const Profile = require('../../models/Profile');
const User = require('../../models/User');

module.exports = function() {

  router.post('/profile/:profileId/comments', async function(req, res) {
    try {
      const { profileId } = req.params;
      const { userId, title, body, votes } = req.body;

      if (!userId || !title || !body) {
        return res.status(400).json({ message: 'userId, title, and body are required' });
      }

      const profileExists = await Profile.exists({ _id: profileId });
      if (!profileExists) return res.status(404).json({ message: 'Profile not found' });

      const userExists = await User.exists({ _id: userId });
      if (!userExists) return res.status(404).json({ message: 'User not found' });

      const newComment = await Comment.create({
        profileId,
        userId,
        title,
        body,
        votes,
      });

      return res.status(201).json({ message: 'Comment created successfully', comment: newComment });
    } catch (error) {
      console.error('Error creating comment:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });

   router.get('/profile/:profileId/comments', async function(req, res) {
    try {
      const { profileId } = req.params;
      const filter = (req.query.filter || 'all').toString().toLowerCase();
      const sortBy = (req.query.sortBy || 'newest').toString().toLowerCase(); 

      const profile = { profileId };
      if (filter === 'mbti') profile['votes.mbti'] = { $ne: null };
      if (filter === 'enneagram') profile['votes.enneagram'] = { $ne: null };
      if (filter === 'zodiac') profile['votes.zodiac'] = { $ne: null };

      const sortData = 
        sortBy === 'best'
        ? { likesCount: -1, createdAt: -1 }
        : { createdAt: -1 };

      const comments = await Comment.find(profile).sort(sortData).populate('userId', 'name').lean();
      return res.json({ comments });
    } catch (error) {
      console.error('Error fetching comments:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });

  return router;
}  