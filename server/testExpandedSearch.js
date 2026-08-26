import connectDB from './config/db.js';
import College from './models/College.js';

await connectDB();

console.log('--- TESTING LOCATION SEARCH ENGINE ON EXPANDED DATASET ---');

const searchTerms = [
  'N.B. Mehta',
  'Bordi',
  'Dahanu',
  'Palghar',
  'Mumbai',
  'Vile Parle',
  'Matunga',
  'Sion',
  'Virar',
  'Boisar'
];

for (const term of searchTerms) {
  const q = term.trim();
  const stopWords = ['college', 'of', 'and', '&', 'the'];
  const tokens = q.split(/[\s\.\-]+/).filter(t => t.length > 0 && !stopWords.includes(t.toLowerCase()));

  const baseConditions = [{ isActive: true }];
  tokens.forEach(token => {
    const tokenRegex = new RegExp(token, 'i');
    baseConditions.push({
      $or: [
        { name: tokenRegex },
        { shortName: tokenRegex },
        { collegeCode: tokenRegex },
        { city: tokenRegex },
        { district: tokenRegex },
        { taluka: tokenRegex },
        { university: tokenRegex }
      ]
    });
  });

  const list = await College.find({ $and: baseConditions });
  console.log(`Search: "${term}" ➔ Matched ${list.length} colleges. (Sample: ${list[0]?.name || 'None'})`);
}

process.exit(0);
