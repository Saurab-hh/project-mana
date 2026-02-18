import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/project-manager';

async function seed() {
  await mongoose.connect(uri);
  const exists = await User.findOne({ email: 'admin@example.com' });
  if (exists) {
    console.log('Admin user already exists');
    process.exit(0);
    return;
  }
  await User.create({
    name: 'Admin',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
  });
  console.log('Created admin@example.com / admin123');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
