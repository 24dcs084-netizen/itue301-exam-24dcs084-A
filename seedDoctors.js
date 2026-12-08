require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectToDatabase = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

async function seed() {
  await connectToDatabase();
  const doctors = [
    { name: 'Aarav Shah', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
    { name: 'Diya Patel', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
    { name: 'Kabir Mehta', specialization: 'Pediatrics', consultationFee: 650, isAvailable: false }
  ];
  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name }, { $set: doctor }, { upsert: true });
  }

  const email = process.env.SEED_DOCTOR_EMAIL;
  const password = process.env.SEED_DOCTOR_PASSWORD;
  if (email && password) {
    const hashedPassword = await bcrypt.hash(password, 12);
    await User.updateOne(
      { email: email.toLowerCase() },
      {
        $set: {
          name: 'MediSlot Doctor',
          email: email.toLowerCase(),
          password: hashedPassword,
          phone: '9999999999',
          role: 'doctor'
        }
      },
      { upsert: true, runValidators: true }
    );
    console.log(`Seeded doctor login for ${email}`);
  }
  console.log('Seeded doctors');
  await require('mongoose').disconnect();
}

seed().catch(async (error) => {
  console.error('Seeding failed:', error);
  await require('mongoose').disconnect();
  process.exitCode = 1;
});
