import connectDB from './config/db.js';
import Department from './models/Department.js';
import Student from './models/Student.js';
import Teacher from './models/Teacher.js';

await connectDB();

const masterDepts = [
  { name: 'Information Technology & Computer Science', code: 'ITCS', hod: 'Prof. Anjali Patel', contactEmail: 'itcs@college.edu', contactNumber: '9123456780', coursesOffered: ['BSc IT', 'BSc Computer Science', 'MSc IT'] },
  { name: 'Microbiology', code: 'MICRO', hod: 'Dr. S. K. Kulkarni', contactEmail: 'micro@college.edu', contactNumber: '9123456781', coursesOffered: ['BSc Microbiology', 'MSc Microbiology'] },
  { name: 'Commerce', code: 'COM', hod: 'Prof. R. V. Shah', contactEmail: 'commerce@college.edu', contactNumber: '9123456782', coursesOffered: ['BCom Accounting', 'MCom Finance'] },
  { name: 'Physics', code: 'PHY', hod: 'Dr. M. N. Roy', contactEmail: 'physics@college.edu', contactNumber: '9123456783', coursesOffered: ['BSc Physics'] },
  { name: 'Chemistry', code: 'CHEM', hod: 'Dr. P. T. Joshi', contactEmail: 'chemistry@college.edu', contactNumber: '9123456784', coursesOffered: ['BSc Chemistry'] },
  { name: 'Mathematics', code: 'MATH', hod: 'Prof. D. A. Mehta', contactEmail: 'maths@college.edu', contactNumber: '9123456785', coursesOffered: ['BSc Mathematics'] }
];

for (const d of masterDepts) {
  const existing = await Department.findOne({ code: d.code });
  if (!existing) {
    await Department.create(d);
    console.log(`[SYNC] Department created: ${d.name} (${d.code})`);
  } else {
    existing.name = d.name;
    existing.hod = d.hod;
    existing.contactEmail = d.contactEmail;
    existing.contactNumber = d.contactNumber;
    await existing.save();
    console.log(`[SYNC] Department updated: ${d.name} (${d.code})`);
  }
}

// Map old "Information Technology" or "Computer Science" to "Information Technology & Computer Science"
await Student.updateMany(
  { department: { $in: ['Information Technology', 'Computer Science'] } },
  { department: 'Information Technology & Computer Science' }
);

await Teacher.updateMany(
  { department: { $in: ['Information Technology', 'Computer Science'] } },
  { department: 'Information Technology & Computer Science' }
);

console.log('[SYNC] Master department list synchronized successfully!');
process.exit(0);
