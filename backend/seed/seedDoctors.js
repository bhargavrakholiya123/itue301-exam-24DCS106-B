const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const doctors = [
  {
    name: 'Dr. Rahul Sharma',
    specialization: 'Cardiologist',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Patel',
    specialization: 'Dermatologist',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Amit Shah',
    specialization: 'Neurologist',
    consultationFee: 1000,
    isAvailable: false,
  },
];

async function seedDoctors() {
  try {
    await connectDB();

    let insertedCount = 0;
    let existingCount = 0;

    for (const doctor of doctors) {
      const result = await Doctor.updateOne(
        { name: doctor.name, specialization: doctor.specialization },
        { $setOnInsert: doctor },
        { upsert: true, runValidators: true }
      );

      if (result.upsertedCount > 0) {
        insertedCount += 1;
      } else {
        existingCount += 1;
      }
    }

    const totalDoctors = await Doctor.countDocuments();
    console.log(
      `Doctor seed complete: ${insertedCount} inserted, ${existingCount} already existed. Total doctors: ${totalDoctors}`
    );
  } catch (error) {
    console.error('Error seeding doctors:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors();
