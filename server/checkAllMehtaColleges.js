import connectDB from './config/db.js';
import College from './models/College.js';
import User from './models/User.js';

await connectDB();

console.log('=== CHECKING ALL MEHTA COLLEGES & USERS IN MONGODB ===');

const mehtaColleges = await College.find({
  $or: [
    { name: { $regex: /Mehta/i } },
    { shortName: { $regex: /Mehta/i } }
  ]
}).lean();

console.log(`Found ${mehtaColleges.length} Mehta colleges:`);
for (const c of mehtaColleges) {
  const userCount = await User.countDocuments({ collegeId: c._id });
  console.log(`- College _id: ${c._id} | shortName: "${c.shortName}" | name: "${c.name}" | Users linked: ${userCount}`);
}

process.exit(0);
