const asyncHandler = require('express-async-handler');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @desc    Get all approved doctors (supports search & filter by specialization)
// @route   GET /api/doctors
// @access  Public
const getDoctors = asyncHandler(async (req, res) => {
  const { specialization, search, page = 1, limit = 10 } = req.query;

  const filter = { isApproved: true };
  if (specialization) filter.specialization = new RegExp(specialization, 'i');
  if (search) filter.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);

  const [doctors, total] = await Promise.all([
    Doctor.find(filter)
      .populate('user', 'name email phone')
      .sort({ rating: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Doctor.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: doctors,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

// @desc    Get single doctor profile by ID
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate('user', 'name email phone');
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor not found');
  }
  res.json({ success: true, data: doctor });
});

// @desc    Update own doctor profile (doctor role only)
// @route   PUT /api/doctors/me
// @access  Private/Doctor
const updateMyDoctorProfile = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  const updatableFields = [
    'specialization',
    'qualifications',
    'experienceYears',
    'bio',
    'consultationFee',
    'clinicAddress',
    'availability',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) doctor[field] = req.body[field];
  });

  await doctor.save();
  res.json({ success: true, data: doctor });
});

// @desc    Upload/update doctor profile image
// @route   PUT /api/doctors/me/photo
// @access  Private/Doctor
const updateDoctorPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No image file uploaded');
  }
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }
  doctor.profileImage = `/uploads/${req.file.filename}`;
  await doctor.save();
  res.json({ success: true, data: doctor });
});

// @desc    Get logged-in doctor's own profile
// @route   GET /api/doctors/me
// @access  Private/Doctor
const getMyDoctorProfile = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id }).populate('user', 'name email phone');
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }
  res.json({ success: true, data: doctor });
});

module.exports = {
  getDoctors,
  getDoctorById,
  updateMyDoctorProfile,
  updateDoctorPhoto,
  getMyDoctorProfile,
};
