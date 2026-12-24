const path = require('path');
const express = require('express');
const healthRoutes = require('./routes/healthRoutes');
const meetingRoutes = require('./routes/meetingRoutes');
const summaryRoutes = require('./routes/summaryRoutes');
const { serveClient } = require('./middleware/serveClient');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/summary', summaryRoutes);

// In production the same server also sends the website, once it has been built.
serveClient(app, path.join(__dirname, '../client/dist'));

// These two stay last, after every route.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
