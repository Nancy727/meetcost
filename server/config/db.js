const mongoose = require('mongoose');

function connectDB(uri) {
  // Fail after 5 seconds instead of Mongoose's default 30.
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

// 'connected', 'connecting', 'disconnecting' or 'disconnected'
function getDbStatus() {
  return mongoose.STATES[mongoose.connection.readyState];
}

module.exports = { connectDB, getDbStatus };
