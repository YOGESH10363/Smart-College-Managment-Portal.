import connectDB from './config/db.js';
import College from './models/College.js';

await connectDB();

const q = "N B mehata science college bordi";
const normalizedQ = q.replace(/mehata/gi, 'mehta');
const stopWords = ['college', 'of', 'and', '&', 'the', 'academy', 'institute', 'society', 'societys', "society's"];

const tokens = normalizedQ.split(/[\s\.\-]+/).filter(t => t.length > 0 && !stopWords.includes(t.toLowerCase()));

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
console.log(`Query "${q}" matched ${list.length} colleges:`);
list.forEach(c => console.log(` - ${c.name} (${c.city}, ${c.district})`));

process.exit(0);
