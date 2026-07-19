const express = require('express');
const {
  getPendingDoctors,
  getPendingAppointments,
  approveDoctor,
  getUsers,
  setUserStatus,
  getStats,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(protect, authorize('admin'));

router.get('/doctors/pending', getPendingDoctors);
router.get('/appointments/pending', getPendingAppointments);
router.put('/doctors/:id/approve', approveDoctor);
router.get('/users', getUsers);
router.put('/users/:id/status', setUserStatus);
router.get('/stats', getStats);

module.exports = router;
