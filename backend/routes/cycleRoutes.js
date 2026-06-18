const express = require('express');
const router = express.Router();
const { getCycles, getCycleById, createCycle, updateCycle, deleteCycle } = require('../controllers/cycleController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All cycle routes require authentication

router.route('/').get(getCycles).post(createCycle);
router.route('/:id').get(getCycleById).put(updateCycle).delete(deleteCycle);

module.exports = router;
