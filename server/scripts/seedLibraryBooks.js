import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Book from '../models/Book.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart-college-portal';

// Helper to generate ISBN-13
const generateISBN = (prefix, index) => {
  const paddedIndex = String(index).padStart(6, '0');
  return `978-81-${prefix}-${paddedIndex}`;
};

// Department Catalog Specs
const catalogSpecs = [
  // IT & Computer Science & Applications
  { dept: 'Information Technology', cat: 'Web Development', subject: 'Advanced Web Tech', count: 80, isbnPrefix: '7011', lang: 'English' },
  { dept: 'Computer Science', cat: 'Programming', subject: 'Data Structures & Algorithms', count: 80, isbnPrefix: '7012', lang: 'English' },
  { dept: 'Computer Applications', cat: 'Textbook', subject: 'Core Java & Python', count: 40, isbnPrefix: '7013', lang: 'English' },
  { dept: 'Artificial Intelligence', cat: 'Reference Book', subject: 'Machine Learning & Deep Learning', count: 40, isbnPrefix: '7014', lang: 'English' },
  { dept: 'Data Science', cat: 'Reference Book', subject: 'Big Data & Data Analytics', count: 40, isbnPrefix: '7015', lang: 'English' },
  { dept: 'Cyber Security', cat: 'Handbook', subject: 'Network Security & Cryptography', count: 30, isbnPrefix: '7016', lang: 'English' },
  { dept: 'Networking', cat: 'Textbook', subject: 'Computer Networks & TCP/IP', count: 30, isbnPrefix: '7017', lang: 'English' },
  { dept: 'Database Systems', cat: 'Textbook', subject: 'DBMS & SQL', count: 40, isbnPrefix: '7018', lang: 'English' },

  // Sciences
  { dept: 'Mathematics', cat: 'Textbook', subject: 'Linear Algebra & Calculus', count: 50, isbnPrefix: '7021', lang: 'English' },
  { dept: 'Physics', cat: 'Textbook', subject: 'Quantum Mechanics & Electronics', count: 50, isbnPrefix: '7022', lang: 'English' },
  { dept: 'Chemistry', cat: 'Textbook', subject: 'Organic & Inorganic Chemistry', count: 50, isbnPrefix: '7023', lang: 'English' },
  { dept: 'Microbiology', cat: 'Textbook', subject: 'Bacteriology & Virology', count: 70, isbnPrefix: '7024', lang: 'English' },
  { dept: 'Biotechnology', cat: 'Reference Book', subject: 'Genetic Engineering', count: 50, isbnPrefix: '7025', lang: 'English' },
  { dept: 'Botany', cat: 'Practical Book', subject: 'Plant Anatomy & Diversity', count: 40, isbnPrefix: '7026', lang: 'English' },
  { dept: 'Zoology', cat: 'Practical Book', subject: 'Animal Diversity & Physiology', count: 40, isbnPrefix: '7027', lang: 'English' },
  { dept: 'Environmental Science', cat: 'Handbook', subject: 'Ecology & Pollution Control', count: 30, isbnPrefix: '7028', lang: 'English' },

  // Commerce & Management & Economics
  { dept: 'Commerce', cat: 'Textbook', subject: 'Financial Accounting & Banking', count: 70, isbnPrefix: '7031', lang: 'English' },
  { dept: 'Accounting', cat: 'Textbook', subject: 'Corporate & Cost Accounting', count: 50, isbnPrefix: '7032', lang: 'English' },
  { dept: 'Economics', cat: 'Reference Book', subject: 'Micro & Macro Economics', count: 40, isbnPrefix: '7033', lang: 'English' },
  { dept: 'Management', cat: 'Textbook', subject: 'Principles of Business Management', count: 50, isbnPrefix: '7034', lang: 'English' },
  { dept: 'Business Administration', cat: 'Reference Book', subject: 'Business Strategy & Marketing', count: 40, isbnPrefix: '7035', lang: 'English' },
  { dept: 'Statistics', cat: 'Textbook', subject: 'Probability & Statistical Inference', count: 40, isbnPrefix: '7036', lang: 'English' },

  // Languages & Humanities
  { dept: 'English', cat: 'General Reading', subject: 'English Literature & Drama', count: 40, isbnPrefix: '7041', lang: 'English' },
  { dept: 'Marathi', cat: 'General Reading', subject: 'Marathi Sahitya & Kavyasangrah', count: 30, isbnPrefix: '7042', lang: 'Marathi' },
  { dept: 'Hindi', cat: 'General Reading', subject: 'Hindi Sahitya & Bhasha Vigyan', count: 30, isbnPrefix: '7043', lang: 'Hindi' },
  { dept: 'Communication Skills', cat: 'Handbook', subject: 'Professional Communication', count: 30, isbnPrefix: '7044', lang: 'English' },

  // Exam Prep & General Knowledge & Research
  { dept: 'Competitive Examination', cat: 'Competitive Exam', subject: 'MPSC, UPSC & Banking Prep', count: 50, isbnPrefix: '7051', lang: 'English' },
  { dept: 'General Knowledge', cat: 'General Reading', subject: 'Yearbook & General Studies', count: 30, isbnPrefix: '7052', lang: 'English' },
  { dept: 'Research Methodology', cat: 'Research', subject: 'Research Papers & Thesis Writing', count: 20, isbnPrefix: '7053', lang: 'English' }
];

// Sample Authors Array per department
const authorPools = {
  'Information Technology': ['Dr. R. G. Patil', 'Prof. S. V. Sharma', 'A. Silberschatz', 'W. Stallings', 'E. Gamma'],
  'Computer Science': ['T. Cormen', 'R. Sedgewick', 'B. Stroustrup', 'D. Knuth', 'E. Balagurusamy'],
  'Microbiology': ['Prescott', 'Harley & Klein', 'Michael Pelczar', 'R. Y. Stanier', 'Dr. A. N. Joshi'],
  'Commerce': ['M. C. Shukla', 'S. P. Jain', 'K. L. Narang', 'Dr. S. N. Maheshwari', 'Prof. V. K. Saxena'],
  'Mathematics': ['E. Kreyszig', 'S. C. Gupta', 'V. K. Kapoor', 'Dr. B. S. Grewal', 'N. Piskunov'],
  'Physics': ['H. C. Verma', 'Resnick & Halliday', 'S. Chand', 'Arthur Beiser', 'Dr. D. S. Mathur'],
  'Chemistry': ['O. P. Tandon', 'Morrison & Boyd', 'P. Puri & Sharma', 'Dr. J. D. Lee', 'I. L. Finar'],
  'English': ['William Shakespeare', 'R. K. Narayan', 'Anita Desai', 'Prof. M. K. Naik', 'Dr. B. Prasad'],
  'Marathi': ['Pu. La. Deshpande', 'V. P. Kale', 'Kusumagraj', 'Vinda Karandikar', 'Dr. Shivaji Sawant'],
  'Hindi': ['Premchand', 'Harivansh Rai Bachchan', 'Ramdhari Singh Dinkar', 'Dr. Namwar Singh', 'Mahadevi Verma'],
  'Default': ['Dr. Academic Author', 'Prof. College Faculty', 'Standard Academic Desk', 'University Press']
};

const publishers = [
  'McGraw Hill Education',
  'Pearson Education',
  'Oxford University Press',
  'Cambridge University Press',
  'S. Chand Publishing',
  'Nirali Prakashan',
  'TechMax Publications',
  'Himalaya Publishing House',
  'PHI Learning',
  'Wiley India'
];

async function seedLibraryBooks() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB Connected successfully!');

    const existingCount = await Book.countDocuments();
    console.log(`Current existing books in MongoDB: ${existingCount}`);

    let newAddedCount = 0;
    let skippedCount = 0;

    for (const spec of catalogSpecs) {
      const authors = authorPools[spec.dept] || authorPools['Default'];

      for (let i = 1; i <= spec.count; i++) {
        const bookId = `BK-${spec.isbnPrefix}-${String(i).padStart(3, '0')}`;
        const isbn = generateISBN(spec.isbnPrefix, i);

        // Check if bookId or isbn already exists (Idempotent Guard)
        const exists = await Book.findOne({ $or: [{ bookId }, { isbn }] });
        if (exists) {
          skippedCount++;
          continue;
        }

        const author = authors[(i - 1) % authors.length];
        const publisher = publishers[(i - 1) % publishers.length];
        const edition = `${(i % 5) + 1}th Edition`;
        const pubYear = 2015 + (i % 9);
        const rackNum = `R${String((i % 20) + 1).padStart(2, '0')}`;
        const shelfCode = `${spec.dept.substring(0, 3).toUpperCase()}-${String((i % 10) + 1).padStart(2, '0')}`;

        const bookDoc = new Book({
          bookId,
          isbn,
          title: `${spec.subject} — Vol. ${i} (${spec.dept})`,
          author,
          publisher,
          category: spec.cat,
          department: spec.dept,
          subject: spec.subject,
          edition,
          publicationYear: pubYear,
          bookLanguage: spec.lang,
          bookType: spec.cat.includes('Exam') ? 'Competitive Exam' : spec.cat.includes('Reference') ? 'Reference Book' : 'Textbook',
          shelf: shelfCode,
          rack: rackNum,
          shelfNumber: `${shelfCode}/${rackNum}`,
          quantity: 5,
          totalQuantity: 5,
          availableQuantity: 5,
          status: 'active'
        });

        await bookDoc.save();
        newAddedCount++;
      }
    }

    const finalCount = await Book.countDocuments();

    console.log('\n==================================================');
    console.log('📚 LIBRARY CATALOG SEEDING COMPLETED SUCCESSFULLY!');
    console.log('==================================================');
    console.log(`Existing Books Preserved : ${existingCount}`);
    console.log(`New Books Added          : ${newAddedCount}`);
    console.log(`Skipped Duplicates       : ${skippedCount}`);
    console.log(`FINAL TOTAL CATALOG      : ${finalCount} BOOKS`);
    console.log('==================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding library books:', error);
    process.exit(1);
  }
}

seedLibraryBooks();
