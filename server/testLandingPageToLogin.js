import connectDB from './config/db.js';
import College from './models/College.js';
import User from './models/User.js';

await connectDB();

console.log('=== CHECKING COLLEGES MATCHING "MEHTA" OR "VALWADA" OR "BORDI" ===');

const colleges = await College.find({
  $or: [
    { name: { $regex: /Mehta/i } },
    { name: { $regex: /Valwada/i } },
    { name: { $regex: /Bordi/i } },
    { shortName: { $regex: /Mehta/i } }
  ]
}).lean();

console.log(`Found ${colleges.length} matching colleges:`);
for (const c of colleges) {
  const users = await User.find({ collegeId: c._id }).lean();
  console.log(`- ID: "${c._id}" | shortName: "${c.shortName}" | name: "${c.name}" | Users Linked: ${users.length}`);
}

process.exit(0);
