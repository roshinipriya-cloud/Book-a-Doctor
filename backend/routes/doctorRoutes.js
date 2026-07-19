const express = require('express');
const {
  getDoctors,
  getDoctorById,
  updateMyDoctorProfile,
  updateDoctorPhoto,
  getMyDoctorProfile,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Public browsing
router.get('/', getDoctors);

// Doctor self-service (must come before /:id to avoid route collision)
router.get('/me', protect, authorize('doctor'), getMyDoctorProfile);
router.put('/me', protect, authorize('doctor'), updateMyDoctorProfile);
router.put('/me/photo', protect, authorize('doctor'), upload.single('photo'), updateDoctorPhoto);

router.get('/:id', getDoctorById);

module.exports = router;
