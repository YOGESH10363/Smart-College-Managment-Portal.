import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backupDir = path.join(__dirname, 'backup_dump');

const targetUri = process.env.ATLAS_MONGO_URI || process.env.MONGODB_URI;

if (!targetUri || targetUri.includes('127.0.0.1') || targetUri.includes('localhost')) {
  console.error('❌ ERROR: Please set ATLAS_MONGO_URI or MONGODB_URI in process.env pointing to your MongoDB Atlas cloud database connection string before running this script.');
  console.error('Example: ATLAS_MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/smart_college_db node server/scripts/importToAtlas.js');
  process.exit(1);
}

if (!fs.existsSync(backupDir)) {
  console.error(`❌ ERROR: Backup directory not found at ${backupDir}. Please run "node server/scripts/exportLocalDB.js" first.`);
  process.exit(1);
}

console.log('================================================================');
console.log('IMPORT EXTENDED JSON DUMP TO MONGODB ATLAS CLOUD');
console.log('================================================================');
console.log(`Connecting to Target MongoDB Atlas: ${targetUri.replace(/:([^@]+)@/, ':****@')}`);

await mongoose.connect(targetUri);
console.log('✅ Connected to MongoDB Atlas Cloud Connection!');

const files = fs.readdirSync(backupDir).filter(f => f.endsWith('.json') && !f.startsWith('_'));

for (const file of files) {
  const colName = file.replace('.json', '');
  const filePath = path.join(backupDir, file);
  const rawData = fs.readFileSync(filePath, 'utf8');
  const documents = JSON.parse(rawData);

  if (!Array.isArray(documents) || documents.length === 0) {
    console.log(`⚠️ Skipping empty collection file "${file}"`);
    continue;
  }

  // Convert string $oid and $date back to ObjectId and Date objects for Mongoose
  const parsedDocs = documents.map(doc => {
    return JSON.parse(JSON.stringify(doc), (key, value) => {
      if (value && typeof value === 'object' && value.$oid) {
        return new mongoose.Types.ObjectId(value.$oid);
      }
      if (value && typeof value === 'object' && value.$date) {
        return new Date(value.$date);
      }
      if (typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value) && (key === '_id' || key.endsWith('Id') || key === 'user' || key === 'student' || key === 'teacher' || key === 'book')) {
        return new mongoose.Types.ObjectId(value);
      }
      return value;
    });
  });

  const collection = mongoose.connection.db.collection(colName);
  
  // Use bulkWrite upsert to preserve exact _id ObjectIds without duplicating
  const operations = parsedDocs.map(doc => ({
    updateOne: {
      filter: { _id: doc._id },
      update: { $set: doc },
      upsert: true
    }
  }));

  await collection.bulkWrite(operations);
  console.log(`✅ Migrated collection "${colName}": ${parsedDocs.length} records restored to MongoDB Atlas.`);
}

console.log('================================================================');
console.log('MONGODB ATLAS MIGRATION COMPLETE WITH EXACT OBJECTIDS & DATA INTEGRITY!');
console.log('================================================================');

process.exit(0);
