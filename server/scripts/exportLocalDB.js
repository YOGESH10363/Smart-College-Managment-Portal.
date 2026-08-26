import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const backupDir = path.join(__dirname, 'backup_dump');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

await connectDB();

console.log('================================================================');
console.log('EXPORT LOCAL MONGODB DATABASE TO EXTENDED JSON DUMP');
console.log('================================================================');

const collections = await mongoose.connection.db.listCollections().toArray();
console.log(`Found ${collections.length} collections in local database:`);

const collectionStats = [];

for (const colInfo of collections) {
  const colName = colInfo.name;
  if (colName.startsWith('system.')) continue;

  const collection = mongoose.connection.db.collection(colName);
  const documents = await collection.find({}).toArray();

  const filePath = path.join(backupDir, `${colName}.json`);
  fs.writeFileSync(filePath, JSON.stringify(documents, null, 2));

  console.log(`✅ Exported collection "${colName}": ${documents.length} records ➔ ${colName}.json`);
  collectionStats.push({ collection: colName, count: documents.length });
}

const summaryPath = path.join(backupDir, '_export_summary.json');
fs.writeFileSync(summaryPath, JSON.stringify({ timestamp: new Date().toISOString(), collections: collectionStats }, null, 2));

console.log('================================================================');
console.log(`EXPORT COMPLETE: ${collectionStats.length} collections saved to ${backupDir}`);
console.log('================================================================');

process.exit(0);
