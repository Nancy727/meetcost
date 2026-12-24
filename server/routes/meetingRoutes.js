const express = require('express');
const {
  createMeeting,
  startMeeting,
  endMeeting,
  listMeetings,
  getMeeting,
  deleteMeeting,
} = require('../controllers/meetingController');
const {
  validateCreate,
  validateLive,
  validateEnd,
  validateList,
  validateId,
} = require('../middleware/validateMeeting');

const router = express.Router();

router.param('id', validateId);

router.get('/', validateList, listMeetings);
router.post('/', validateCreate, createMeeting);
router.post('/live', validateLive, startMeeting);
router.get('/:id', getMeeting);
router.patch('/:id/end', validateEnd, endMeeting);
router.delete('/:id', deleteMeeting);

module.exports = router;
