import connectDB from './config/db.js';
import College from './models/College.js';
import User from './models/User.js';

await connectDB();

console.log('=== DEBUGGING COLLEGES & USERS IN MONGODB ===');

const colleges = await College.find().lean();
console.log(`Total Colleges in DB: ${colleges.length}`);

for (const c of colleges) {
  console.log(`College: _id=${c._id} | id=${c.id} | shortName="${c.shortName}" | name="${c.name}"`);
}

console.log('\nChecking "office" user document in MongoDB:');
const officeUsers = await User.find({ username: 'office' }).lean();
for (const u of officeUsers) {
  console.log(`User: _id=${u._id} | username="${u.username}" | role="${u.role}" | collegeId=${u.collegeId}`);
}

process.exit(0);
