const express = require('express');
const { getSummary } = require('../controllers/summaryController');
const { validateSummary } = require('../middleware/validateMeeting');

const router = express.Router();

router.get('/', validateSummary, getSummary);

module.exports = router;
