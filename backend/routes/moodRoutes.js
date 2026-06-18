const express = require('express');
const router = express.Router();
const { getMoods, createMood, updateMood, deleteMood } = require('../controllers/moodController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All mood routes require authentication

router.route('/').get(getMoods).post(createMood);
router.route('/:id').put(updateMood).delete(deleteMood);

module.exports = router;
