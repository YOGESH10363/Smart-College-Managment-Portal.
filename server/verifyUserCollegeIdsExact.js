import connectDB from './config/db.js';
import User from './models/User.js';
import College from './models/College.js';

await connectDB();

console.log('=== EXACT USER RECORD INSPECTION ===');

const users = await User.find({ username: { $in: ['student', 'teacher', 'librarian', 'office', 'exam_department', 'admin', 'hod_it'] } }).lean();

for (const u of users) {
  const col = await College.findById(u.collegeId).lean();
  console.log(`User: username="${u.username}" | role="${u.role}" | collegeId=${u.collegeId} | College Name: "${col?.name || 'NOT FOUND'}"`);
}

process.exit(0);
