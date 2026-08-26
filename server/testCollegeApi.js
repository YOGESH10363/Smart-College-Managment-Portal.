import connectDB from './config/db.js';
import College from './models/College.js';

await connectDB();

const colleges = await College.find({ isActive: true }).sort({ name: 1 });
console.log(`Total Active Colleges in Database: ${colleges.length}`);
console.log(`First 3 Colleges:`);
colleges.slice(0, 3).forEach(c => {
  console.log(` - ID: ${c._id} | Code: ${c.collegeCode} | Name: ${c.name} (${c.city}, ${c.district})`);
});

process.exit(0);
