const { getDbStatus } = require('../config/db');

function getHealth(req, res) {
  res.json({ api: 'up', database: getDbStatus() });
}

module.exports = { getHealth };
