import connectDB from './config/db.js';
import User from './models/User.js';
import Staff from './models/Staff.js';
import bcrypt from 'bcryptjs';

await connectDB();

console.log('=== DIAGNOSTIC: CHECK OFFICE STAFF USER & PROFILE IN MONGODB ===');

// Check User document
const officeUser = await User.findOne({ username: 'office' });
console.log('Office User found:', officeUser ? {
  id: officeUser._id,
  name: officeUser.name,
  username: officeUser.username,
  role: officeUser.role,
  status: officeUser.status,
  email: officeUser.email,
  phone: officeUser.phone
} : 'NOT FOUND');

if (officeUser) {
  const isMatch = await bcrypt.compare('1234', officeUser.passwordHash);
  console.log('Password check "1234" for office user:', isMatch);
}

// Check all users with role 'office' or containing 'office'
const allOfficeUsers = await User.find({ role: { $regex: /office/i } });
console.log('All users with office role:', allOfficeUsers.map(u => ({ username: u.username, role: u.role, name: u.name })));

// Check Staff document
const staffProfile = await Staff.find();
console.log('Staff records count:', staffProfile.length);
console.log('Staff records:', staffProfile.map(s => ({ id: s._id, name: s.name, user: s.user, staffId: s.staffId, designation: s.designation })));

process.exit(0);
