'use strict';

const express = require('express');
const router = express.Router();

/*const profiles = [
  {
    "id": 1,
    "name": "A Martinez",
    "description": "Adolph Larrue Martinez III.",
    "mbti": "ISFJ",
    "enneagram": "9w3",
    "variant": "sp/so",
    "tritype": 725,
    "socionics": "SEE",
    "sloan": "RCOEN",
    "psyche": "FEVL",
    "image": "https://soulverse.boo.world/images/1.png",
  }
];*/
const profiles = require('../data/mockProfiles');
const Profile = require('../models/Profile');

module.exports = function() {

  router.post('/profiles', async function(req, res) {
    try {
      const payloadRequest = req.body;
      console.log('Received profile data:', payloadRequest);
      if (!payloadRequest.image) {
        payloadRequest.image = 'https://placehold.co/200x200';
      } 
      const createProfile = await Profile.create(payloadRequest);
      return res.status(201).json({ message: 'Profile created successfully', profile: createProfile });
    } catch (error) {
      console.error('Error processing profile data:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });

  router.get('/profiles/:id', async function(req, res) {
    try {
      const { id } = req.params;

      const profile = await Profile.findById(id).lean();

      if (!profile) {
        return res.status(404).send('Profile not found');
      }

      return res.render('profile_template', { profile });
    } catch (error) {
      console.error('Error fetching profile:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }); 

  router.get('/profile', async function(req, res, next) {
    res.render('profile_template', {
      profile: profiles[0],
    });
  });

  return router;
}

