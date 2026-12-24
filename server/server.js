const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const app = require('./app');
const { connectDB } = require('./config/db');

const { MONGODB_URI, PORT = 5000 } = process.env;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set. Copy server/.env.example to server/.env.');
  process.exit(1);
}

app.listen(PORT, (err) => {
  if (err) {
    console.error(`Could not start on port ${PORT}: ${err.message}`);
    process.exit(1);
  }
  console.log(`API listening on http://localhost:${PORT}`);
});

const RETRY_MS = 5000;

// Keep serving if this fails, so /api/health can report it, and try again.
function connectWithRetry() {
  connectDB(MONGODB_URI)
    .then(() => console.log('MongoDB connected'))
    .catch((err) => {
      console.error(`MongoDB connection failed: ${err.message}`);
      console.error('Is MongoDB running? Trying again in 5 seconds.');
      setTimeout(connectWithRetry, RETRY_MS);
    });
}

connectWithRetry();
