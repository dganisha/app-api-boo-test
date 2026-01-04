const Profile = require('../models/Profile');
const mockProfiles = require('../data/mockProfiles');

async function seedProfiles() {
    try {
        const count = await Profile.countDocuments();
        if (count === 0) {
            await Profile.insertMany(mockProfiles);
            console.log('Database seeded with mock profiles.');
        } else {
            console.log('Database already contains profiles. Seeding skipped.');
        }
    } catch (error) {
        console.error('Error seeding database:', error);
    }
}

module.exports = { seedProfiles }; 