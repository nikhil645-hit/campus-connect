import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

function redactUri(uri) {
  if (!uri || typeof uri !== 'string') return uri;
  return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');
}

async function main() {
  await connectDB();
  console.log('MONGODB_URI:', redactUri(process.env.MONGODB_URI));
  const count = await User.countDocuments();
  console.log(`\nUsers in this database: ${count}\n`);
  if (count === 0) {
    console.log('No accounts yet. From the campusconnect folder run:\n  npm run seed\n');
    await mongoose.disconnect();
    return;
  }
  const users = await User.find().select('email role name').sort({ email: 1 });
  users.forEach((u) => {
    console.log(`  ${u.email.padEnd(36)} ${u.role.padEnd(8)} ${u.name || ''}`);
  });
  console.log('');
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
