import connectDB from './config/db.js';
import College from './models/College.js';

await connectDB();

const testQueries = ['N B Mehta', 'N.B. Mehta', 'NB Mehta', 'Bordi', 'Dahanu', 'Palghar', 'Xavier'];

for (const q of testQueries) {
  const tokens = q.trim().split(/[\s\.\-]+/).filter(t => t.length > 0);
  
  // Also create a stripped alphanumeric version e.g. "NBMehta" -> "N.*B.*Mehta"
  const cleanStr = q.replace(/[^a-zA-Z0-9]/g, '');

  const tokenConditions = tokens.map(token => ({
    $or: [
      { name: new RegExp(token, 'i') },
      { shortName: new RegExp(token, 'i') },
      { collegeCode: new RegExp(token, 'i') },
      { city: new RegExp(token, 'i') },
      { district: new RegExp(token, 'i') },
      { taluka: new RegExp(token, 'i') }
    ]
  }));

  if (cleanStr.length > 1) {
    const flexPattern = cleanStr.split('').join('.*');
    tokenConditions.push({
      $or: [
        { name: new RegExp(flexPattern, 'i') },
        { shortName: new RegExp(flexPattern, 'i') }
      ]
    });
  }

  const res = await College.find({ $and: tokenConditions });
  console.log(`Query: "${q}" ➔ Found: ${res.length} matches. (${res[0]?.name || 'None'})`);
}

process.exit(0);
