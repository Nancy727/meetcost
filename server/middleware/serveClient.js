const fs = require('fs');
const path = require('path');
const express = require('express');

// Sends the built website from `directory`. Does nothing before it is built,
// because during development Vite serves the website instead.
function serveClient(app, directory) {
  const page = path.join(directory, 'index.html');
  if (!fs.existsSync(page)) return;

  app.use(express.static(directory));

  // React Router handles addresses such as /live/123 in the browser, so they all
  // get the same page. An unknown /api address must still give a JSON error, and
  // a missing file such as /assets/old.js must not give a page.
  app.use((req, res, next) => {
    const isPage =
      req.method === 'GET' && !req.path.startsWith('/api') && path.extname(req.path) === '';
    if (!isPage) return next();
    return res.sendFile(page);
  });
}

module.exports = { serveClient };
