const express = require('express');
const router = express.Router();
const User = require('../models/User');

module.exports = function() {

    router.post('/users', async function(req, res) {
        try {
        const { name } = req.body;

        if (!name || !String(name).trim()) {
            return res.status(400).json({ message: 'name is required' });
        }
        const payloadRequest = req.body;
        console.log('Received user data:', payloadRequest);
        const createUser = await User.create(payloadRequest);
        return res.status(201).json({ message: 'User created successfully', user: createUser });
        } catch (error) {
        console.error('Error processing user data:', error);
        return res.status(500).json({ message: 'Internal server error' });
        }
    });

    router.get('/users/:id', async function(req, res) {
        try {
        const { id } = req.params;

        const user = await User.findById(id).lean();

        if (!user) {
            return res.status(404).send('User not found');
        }

        return res.json({ user });
        } catch (error) {
        console.error('Error fetching user:', error);
        return res.status(500).json({ message: 'Internal server error' });
        }
    });

    router.get('/users', async (req, res) => {
        const users = await User.find().sort({ createdAt: -1 }).lean();
        return res.json(users);
    });

    return router;
}