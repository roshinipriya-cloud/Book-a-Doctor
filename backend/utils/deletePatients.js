require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

const run = async () => {
  await connectDB();

  const patients = await User.find({ role: 'patient' });
  if (!patients || patients.length === 0) {
    console.log('No patients found. Nothing to delete.');
    await mongoose.connection.close();
    process.exit(0);
  }

  const ids = patients.map((p) => p._id);
  console.log(`Found ${patients.length} patients. Deleting their appointments and accounts...`);

  const apptResult = await Appointment.deleteMany({ patient: { $in: ids } });
  console.log(`Deleted ${apptResult.deletedCount || 0} appointment(s) for patients.`);

  const userResult = await User.deleteMany({ _id: { $in: ids } });
  console.log(`Deleted ${userResult.deletedCount || 0} patient user(s).`);

  await mongoose.connection.close();
  console.log('Done.');
  process.exit(0);
};

run().catch((err) => {
  console.error('Error deleting patients:', err);
  process.exit(1);
});
