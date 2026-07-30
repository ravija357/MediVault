require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./backend/models/User');
const connectDB = require('./backend/config/db');

async function seed() {
  await connectDB();
  const exists = await User.findOne({ username: 'dr_jaiswal' });
  if (!exists) {
    await User.create({
      username: 'dr_jaiswal',
      password: 'SecurePass2026!',
      role: 'Doctor',
      email: 'dr@medivault.com'
    });
    console.log('Doctor created');
    
    await User.create({
      username: 'patient_01',
      password: 'SecurePass2026!',
      role: 'Patient',
      email: 'patient@medivault.com'
    });
    console.log('Patient created');
  }
  process.exit();
}
seed();
