const asyncHandler = require('express-async-handler');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Private/Patient
const createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, appointmentDate, timeSlot, reasonForVisit } = req.body;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isApproved) {
    res.status(404);
    throw new Error('Doctor not found or not available for booking');
  }

  // Prevent double-booking the same doctor/date/time slot
  const conflict = await Appointment.findOne({
    doctor: doctorId,
    appointmentDate,
    timeSlot,
    status: { $in: ['pending', 'confirmed', 'accepted'] },
  });
  if (conflict) {
    res.status(409);
    throw new Error('This time slot is already booked. Please choose another.');
  }

  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctorId,
    appointmentDate,
    timeSlot,
    reasonForVisit,
  });

  res.status(201).json({ success: true, data: appointment });
});

// @desc    Get appointments for the logged-in user (patient sees own, doctor sees theirs)
// @route   GET /api/appointments/my
// @access  Private
const getMyAppointments = asyncHandler(async (req, res) => {
  let query;

  if (req.user.role === 'patient') {
    query = Appointment.find({ patient: req.user._id });
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      res.status(404);
      throw new Error('Doctor profile not found');
    }
    query = Appointment.find({ doctor: doctor._id });
  } else {
    query = Appointment.find({});
  }

  const appointments = await query
    .populate('patient', 'name email phone')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
    .sort({ appointmentDate: -1 });

  res.json({ success: true, data: appointments });
});

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
const getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('patient', 'name email phone')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } });

  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }

  res.json({ success: true, data: appointment });
});

// @desc    Update appointment status (confirm, complete, cancel) or notes
// @route   PUT /api/appointments/:id
// @access  Private/Doctor,Admin or owning Patient (cancel only)
const updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }

  const { status, notes, rejectionReason } = req.body;
  const isOwningPatient = appointment.patient.toString() === req.user._id.toString();

  if (req.user.role === 'patient') {
    if (!isOwningPatient) {
      res.status(403);
      throw new Error('Not authorized to modify this appointment');
    }
    if (status) {
      if (status === 'cancelled') {
        appointment.status = 'cancelled';
      } else if (status === 'accepted' && appointment.status === 'confirmed') {
        appointment.status = 'accepted';
      } else {
        res.status(403);
        throw new Error('Patients may only cancel confirmed appointments or accept confirmed appointments');
      }
    }
    // clear any rejection reason when patient cancels/changes
    if (status !== 'rejected') appointment.rejectionReason = '';
  } else if (req.user.role === 'doctor' || req.user.role === 'admin') {
    if (status) {
      appointment.status = status;
      if (status === 'accepted' && req.user.role === 'admin') {
        const patient = await User.findById(appointment.patient);
        if (patient) {
          patient.isActive = true;
          await patient.save();
        }
      }
      if (status === 'rejected') {
        appointment.rejectionReason = rejectionReason || '';
      } else {
        appointment.rejectionReason = '';
      }
    }
    if (notes !== undefined) appointment.notes = notes;
  }

  await appointment.save();
  res.json({ success: true, data: appointment });
});

// @desc    Upload a document (report/prescription) to an appointment
// @route   POST /api/appointments/:id/documents
// @access  Private
const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }

  appointment.documents.push({
    fileName: req.file.originalname,
    filePath: `/uploads/${req.file.filename}`,
    fileType: req.file.mimetype,
  });

  await appointment.save();
  res.status(201).json({ success: true, data: appointment });
});

module.exports = {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  updateAppointment,
  uploadDocument,
};
