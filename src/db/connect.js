const mongoose = require('mongoose');

let hasConnected = false;

async function connectDB(uri) {
  if (!uri) {
    console.warn('MONGODB_URI not set; database features disabled.');
    return;
  }
  if (mongoose.connection.readyState === 1) {
    hasConnected = true;
    return;
  }
  try {
    await mongoose.connect(uri, { autoIndex: true });
    hasConnected = true;
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
  }
}

function isDbConnected() {
  return mongoose.connection.readyState === 1 && hasConnected;
}

module.exports = { connectDB, isDbConnected };
