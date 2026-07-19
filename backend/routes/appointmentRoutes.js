const express = require('express');
const {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  updateAppointment,
  uploadDocument,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/', protect, authorize('patient'), createAppointment);
router.get('/my', protect, getMyAppointments);
router.get('/:id', protect, getAppointmentById);
router.put('/:id', protect, updateAppointment);
router.post('/:id/documents', protect, upload.single('document'), uploadDocument);

module.exports = router;
