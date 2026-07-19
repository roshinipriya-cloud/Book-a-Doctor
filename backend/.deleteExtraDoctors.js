require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const names = [...Array(8).keys()].map((i) => `Dr. Extra ${i + 1}`);
  const users = await User.find({ name: { $in: names }, role: 'doctor' });
  console.log('Found:', users.map((u) => u.name));
  const ids = users.map((u) => u._id);
  if (ids.length === 0) {
    console.log('No matching entries found.');
    await mongoose.connection.close();
    return;
  }
  const drResult = await Doctor.deleteMany({ user: { $in: ids } });
  const userResult = await User.deleteMany({ _id: { $in: ids } });
  console.log('Deleted doctors:', drResult.deletedCount, 'deleted users:', userResult.deletedCount);
  await mongoose.connection.close();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
