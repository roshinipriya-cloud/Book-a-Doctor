require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

const run = async () => {
  await connectDB();

  // Create sample patients
  // Better sample patient names and upsert behavior
  const patientsData = [
    { name: 'Siri G. Reddy', email: 'siri.reddy@bookapp.com', password: 'patientPass1', role: 'patient' },
    { name: 'Gowthami Reddy', email: 'gowthami.reddy@bookapp.com', password: 'patientPass2', role: 'patient' },
    { name: 'Michael Chen', email: 'michael.chen@bookapp.com', password: 'patientPass3', role: 'patient' },
    { name: 'Aisha Khan', email: 'aisha.khan@bookapp.com', password: 'patientPass4', role: 'patient' },
  ];

  const patients = [];
  for (const p of patientsData) {
    let user = await User.findOne({ email: p.email });
    if (!user) {
      user = await User.create(p);
    } else {
      // Update missing or outdated display name
      if (user.name !== p.name) {
        user.name = p.name;
        await user.save();
      }
    }
    patients.push(user);
  }

  // Create sample doctors (one approved, one pending)
  const doctorsData = [
    {
      userEmail: 'dr.jane@bookapp.com',
      user: { name: 'Dr. Jane Doe', email: 'dr.jane@bookapp.com', password: 'doctorPass1', role: 'doctor' },
      profile: { specialization: 'Dentist', consultationFee: 500, isApproved: true },
    },
    {
      userEmail: 'dr.sam@bookapp.com',
      user: { name: 'Dr. Samir Patel', email: 'dr.sam@bookapp.com', password: 'doctorPass2', role: 'doctor' },
      profile: { specialization: 'Cardiology', consultationFee: 800, isApproved: false },
    },
    {
      userEmail: 'dr.raj@bookapp.com',
      user: { name: 'Dr. Rajesh Kumar', email: 'dr.raj@bookapp.com', password: 'doctorPass3', role: 'doctor' },
      profile: { specialization: 'Dermatology', consultationFee: 600, isApproved: true },
    },
  ];

  const doctorProfiles = [];
  for (const d of doctorsData) {
    let user = await User.findOne({ email: d.user.email }).select('+password');
    if (!user) {
      user = await User.create(d.user);
    } else {
      if (user.name !== d.user.name) {
        user.name = d.user.name;
        await user.save();
      }
    }

    let doctor = await Doctor.findOne({ user: user._id });
    if (!doctor) {
      doctor = await Doctor.create({ user: user._id, ...d.profile });
      user.doctorProfile = doctor._id;
      await user.save();
    } else {
      // Update profile fields if changed
      let changed = false;
      ['specialization', 'consultationFee', 'isApproved'].forEach((f) => {
        if (d.profile[f] !== undefined && doctor[f] !== d.profile[f]) {
          doctor[f] = d.profile[f];
          changed = true;
        }
      });
      if (changed) await doctor.save();
    }
    doctorProfiles.push(doctor);
  }

  // Create appointments (one upcoming, one past)
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const appointmentsData = [
    {
      patient: patients[0]._id,
      doctor: doctorProfiles[0]._id,
      appointmentDate: tomorrow,
      timeSlot: '10:00',
      reasonForVisit: 'Routine checkup',
      status: 'confirmed',
    },
    {
      patient: patients[1]._id,
      doctor: doctorProfiles[0]._id,
      appointmentDate: yesterday,
      timeSlot: '14:00',
      reasonForVisit: 'Tooth pain',
      status: 'completed',
    },
  ];

  for (const a of appointmentsData) {
    // Avoid duplicates by checking same patient/doctor/date/timeSlot
    const exists = await Appointment.findOne({
      patient: a.patient,
      doctor: a.doctor,
      appointmentDate: a.appointmentDate,
      timeSlot: a.timeSlot,
    });
    if (!exists) await Appointment.create(a);
  }

  console.log('Sample data seeded.');
  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
