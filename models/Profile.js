const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    mbti: { type: String, default: '' },
    enneagram: { type: String, default: '' },
    variant: { type: String, default: '' },
    tritype: { type: Number, default: null },
    socionics: { type: String, default: '' },
    sloan: { type: String, default: '' },
    psyche: { type: String, default: '' },
    image: { type: String, default: '' },
}, {
    timestamps: true,
});

module.exports = mongoose.model('Profile', ProfileSchema);