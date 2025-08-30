const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || null;
const MONGODB_URI = process.env.MONGODB_URI || null;

module.exports = { PORT, JWT_SECRET, MONGODB_URI };
