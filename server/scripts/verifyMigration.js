import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backupDir = path.join(__dirname, 'backup_dump');

console.log('================================================================');
console.log('MIGRATION AUDIT & RECORD COUNT VERIFICATION REPORT');
console.log('================================================================');

const summaryPath = path.join(backupDir, '_export_summary.json');
if (!fs.existsSync(summaryPath)) {
  console.error('❌ ERROR: Local export summary not found. Please run "node server/scripts/exportLocalDB.js" first.');
  process.exit(1);
}

const localSummary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
const targetUri = process.env.ATLAS_MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart_college_management';

console.log(`Connecting to Target Database: ${targetUri.replace(/:([^@]+)@/, ':****@')}`);
const conn = await mongoose.connect(targetUri);
console.log(`Connected to Target Database Connection!`);

let matchCount = 0;
let mismatchCount = 0;

console.log('\n----------------------------------------------------------------');
console.log('| Collection Name              | Local Count | Target Count | Status |');
console.log('----------------------------------------------------------------');

for (const stat of localSummary.collections) {
  const colName = stat.collection;
  const localCount = stat.count;

  const collection = mongoose.connection.db.collection(colName);
  const targetCount = await collection.countDocuments();

  const isMatch = (localCount === targetCount);
  if (isMatch) matchCount++;
  else mismatchCount++;

  const colPadded = colName.padEnd(28, ' ');
  const localPadded = String(localCount).padEnd(11, ' ');
  const targetPadded = String(targetCount).padEnd(12, ' ');
  const statusStr = isMatch ? '✅ MATCH' : '❌ MISMATCH';

  console.log(`| ${colPadded} | ${localPadded} | ${targetPadded} | ${statusStr} |`);
}

console.log('----------------------------------------------------------------');
console.log(`VERIFICATION SUMMARY: ${matchCount} Collections MATCHED, ${mismatchCount} Collections MISMATCHED`);
console.log('================================================================');

if (mismatchCount > 0) {
  console.error('❌ Migration verification failed! Some collection counts do not match.');
  process.exit(1);
} else {
  console.log('✅ 100% DATA MIGRATION VERIFIED SUCCESSFUL!');
  process.exit(0);
}
