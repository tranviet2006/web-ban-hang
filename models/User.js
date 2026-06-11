const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    fullName: { type: String, required: true },
    role: { type: String, enum: ['Customer', 'Admin'], default: 'Customer' }
}, { timestamps: true });
module.exports = mongoose.model('User', UserSchema);