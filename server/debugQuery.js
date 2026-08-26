import connectDB from './config/db.js';
import College from './models/College.js';

await connectDB();

const reqQuery = { search: '', district: 'All', collegeType: 'All', limit: '300' };
const { search, district, university, collegeType, limit } = reqQuery;

let baseConditions = [{ isActive: true }];

const hasSearch = search && search.trim() !== '';

if (!hasSearch && district && district !== 'All' && district !== 'Other') {
  baseConditions.push({ district: { $regex: new RegExp(district.trim(), 'i') } });
}

if (!hasSearch && university && university !== 'All') {
  baseConditions.push({ university: { $regex: new RegExp(university.trim(), 'i') } });
}

if (!hasSearch && collegeType && collegeType !== 'All') {
  const coreWord = collegeType.split('&')[0].trim();
  baseConditions.push({ collegeType: { $regex: new RegExp(coreWord, 'i') } });
}

const query = baseConditions.length > 1 ? { $and: baseConditions } : baseConditions[0];
console.log('Query:', JSON.stringify(query));

const list = await College.find(query).sort({ name: 1 }).limit(300);
console.log('List length:', list.length);

process.exit(0);
