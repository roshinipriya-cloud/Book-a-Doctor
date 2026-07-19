const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// @desc    Get all doctors pending approval
// @route   GET /api/admin/doctors/pending
// @access  Private/Admin
const getPendingDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find({ isApproved: false }).populate('user', 'name email phone');
  res.json({ success: true, data: doctors });
});

// @desc    Get all pending appointments
// @route   GET /api/admin/appointments/pending
// @access  Private/Admin
const getPendingAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ status: 'pending' })
    .populate('patient', 'name email phone isActive')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
    .sort({ appointmentDate: -1 });

  res.json({ success: true, data: appointments });
});

// @desc    Approve or reject a doctor's registration
// @route   PUT /api/admin/doctors/:id/approve
// @access  Private/Admin
const approveDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor not found');
  }

  doctor.isApproved = req.body.approved !== undefined ? Boolean(req.body.approved) : true;
  await doctor.save();

  res.json({ success: true, data: doctor });
});

// @desc    Get all users (with optional role filter)
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: users });
});

// @desc    Activate or deactivate a user account
// @route   PUT /api/admin/users/:id/status
// @access  Private/Admin
const setUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  user.isActive = Boolean(req.body.isActive);
  await user.save();
  res.json({ success: true, data: user.toSafeObject() });
});

// @desc    Get platform-wide dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStats = asyncHandler(async (req, res) => {
  const [totalPatients, totalDoctors, approvedDoctors, pendingDoctors, totalAppointments, upcomingAppointments] =
    await Promise.all([
      User.countDocuments({ role: 'patient' }),
      User.countDocuments({ role: 'doctor' }),
      Doctor.countDocuments({ isApproved: true }),
      Doctor.countDocuments({ isApproved: false }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: { $in: ['pending', 'confirmed'] }, appointmentDate: { $gte: new Date() } }),
    ]);

  res.json({
    success: true,
    data: { totalPatients, totalDoctors, approvedDoctors, pendingDoctors, totalAppointments, upcomingAppointments },
  });
});

module.exports = { getPendingDoctors, getPendingAppointments, approveDoctor, getUsers, setUserStatus, getStats };
