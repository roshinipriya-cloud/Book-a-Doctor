const asyncHandler = require('express-async-handler');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user (patient by default, or doctor with profile)
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    throw new Error(errors.array().map((e) => e.msg).join(', '));
  }

  const { name, email, password, phone, role, specialization, consultationFee } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('An account with this email already exists');
  }

  // Only allow self-registration as patient or doctor; admin accounts are seeded/promoted manually
  const assignedRole = role === 'doctor' ? 'doctor' : 'patient';

  const user = await User.create({ name, email, password, phone, role: assignedRole });

  if (assignedRole === 'doctor') {
    if (!specialization || !consultationFee) {
      res.status(400);
      throw new Error('Specialization and consultation fee are required for doctor registration');
    }
    const doctorProfile = await Doctor.create({
      user: user._id,
      specialization,
      consultationFee,
      isApproved: false, // requires admin approval before appearing in listings
    });
    user.doctorProfile = doctorProfile._id;
    await user.save();
  }

  res.status(201).json({
    success: true,
    message:
      assignedRole === 'doctor'
        ? 'Registration successful. Your account is pending admin approval.'
        : 'Registration successful.',
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role),
    },
  });
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('This account has been deactivated. Contact support.');
  }

  res.json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      doctorProfile: user.doctorProfile,
      token: generateToken(user._id, user.role),
    },
  });
});

// @desc    Get current logged-in user's profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('doctorProfile');
  res.json({ success: true, data: user });
});

// @desc    Update current user's profile
// @route   PUT /api/auth/me
// @access  Private
const updateMe = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (phone) user.phone = phone;

  await user.save();
  res.json({ success: true, data: user.toSafeObject() });
});

module.exports = { registerUser, loginUser, getMe, updateMe };
