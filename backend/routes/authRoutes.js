const express = require('express');
const router = express.Router();
const { registerUser } = require('../controllers/authController');

const normalizeRegisterBody = (req, res, next) => {
  const body = req.body || {};

  if (!body.name && (body.fullName || body.username || body.displayName)) {
    body.name = body.fullName || body.username || body.displayName;
  }

  if (!body.phone && (body.phoneNumber || body.mobile)) {
    body.phone = body.phoneNumber || body.mobile;
  }

  if (!body.confirmPassword && body.passwordConfirmation) {
    body.confirmPassword = body.passwordConfirmation;
  }

  if (!body.role) {
    body.role = 'patient';
  }

  req.body = body;
  next();
};

router.post('/register', normalizeRegisterBody, registerUser);

module.exports = router;