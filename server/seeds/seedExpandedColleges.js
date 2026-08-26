import mongoose from 'mongoose';
import College from '../models/College.js';

const expandedColleges = [
  {
    collegeCode: 'SRK-PALGHAR-075',
    name: 'Sau Sitabai Ramkrushna Karandikar Senior College of Commerce and Late Mehernosh Boman Burjor Irani College of Arts',
    shortName: 'Karandikar & Irani College',
    city: 'Dahanu',
    taluka: 'Dahanu',
    district: 'Palghar',
    pincode: '401601',
    collegeType: 'Commerce & Arts',
    category: 'Aided',
    university: 'University of Mumbai',
    website: 'https://www.srkandmbicollege.edu.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'CGP-PALGHAR-076',
    name: 'Comrade Godavari Shamrao Parulekar College of Arts, Commerce and Science',
    shortName: 'Parulekar College',
    city: 'Thakarpada, Dahanu',
    taluka: 'Dahanu',
    district: 'Palghar',
    pincode: '401601',
    collegeType: 'Arts & Commerce & Science',
    category: 'Aided',
    university: 'University of Mumbai',
    website: 'https://www.cgspcollege.edu.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'PLS-PALGHAR-002',
    name: "Chinchan Education Society's P.L. Shroff College of Arts & Commerce",
    shortName: 'P.L. Shroff College',
    city: 'Chinchani',
    taluka: 'Dahanu',
    district: 'Palghar',
    pincode: '401503',
    collegeType: 'Arts & Commerce & Science',
    category: 'Aided',
    university: 'University of Mumbai',
    website: 'https://www.plshroffcollege.edu.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'SDM-PALGHAR-003',
    name: 'Sonopant Dandekar Arts, V.S. Apte Commerce & M.H. Mehta Science College',
    shortName: 'Sonopant Dandekar College (SDSM)',
    city: 'Palghar',
    taluka: 'Palghar',
    district: 'Palghar',
    pincode: '401404',
    collegeType: 'Arts & Commerce & Science',
    category: 'Aided',
    university: 'University of Mumbai',
    website: 'https://www.sdsmcollege.edu.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'SJH-PALGHAR-077',
    name: 'St. John College of Humanities and Sciences',
    shortName: 'St. John Humanities',
    city: 'Palghar',
    taluka: 'Palghar',
    district: 'Palghar',
    pincode: '401404',
    collegeType: 'Arts & Commerce & Science',
    category: 'Self-Financed',
    university: 'University of Mumbai',
    website: 'https://www.sjchs.edu.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'SJC-PALGHAR-078',
    name: 'St. John College of Engineering and Management (SJCEM)',
    shortName: 'St. John Engineering (SJCEM)',
    city: 'Palghar',
    taluka: 'Palghar',
    district: 'Palghar',
    pincode: '401404',
    collegeType: 'Engineering & Technology & Management',
    category: 'Self-Financed',
    university: 'University of Mumbai',
    website: 'https://www.sjcem.edu.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'SDS-PALGHAR-079',
    name: 'Sonopant Dandekar Shikshan Mandali (SDSM College)',
    shortName: 'SDSM College',
    city: 'Palghar',
    taluka: 'Palghar',
    district: 'Palghar',
    pincode: '401404',
    collegeType: 'Arts & Commerce & Science & Biotechnology',
    category: 'Aided',
    university: 'University of Mumbai',
    website: 'https://www.sdsm.edu.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'TCE-PALGHAR-080',
    name: 'Theem College of Engineering',
    shortName: 'Theem Engineering Boisar',
    city: 'Boisar',
    taluka: 'Palghar',
    district: 'Palghar',
    pincode: '401501',
    collegeType: 'Engineering',
    category: 'Self-Financed',
    university: 'University of Mumbai',
    website: 'https://www.theemcoe.org',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'SJP-PALGHAR-081',
    name: 'St. John Institute of Pharmacy and Research',
    shortName: 'St. John Pharmacy',
    city: 'Palghar',
    taluka: 'Palghar',
    district: 'Palghar',
    pincode: '401404',
    collegeType: 'Pharmacy',
    category: 'Self-Financed',
    university: 'University of Mumbai',
    website: 'https://www.sjipr.edu.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'VVC-PALGHAR-082',
    name: 'Viva College of Arts, Commerce and Science',
    shortName: 'Viva College Virar',
    city: 'Virar',
    taluka: 'Vasai',
    district: 'Palghar',
    pincode: '401303',
    collegeType: 'Arts & Commerce & Science',
    category: 'Aided',
    university: 'University of Mumbai',
    website: 'https://www.vivacollege.org',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'VIT-PALGHAR-083',
    name: 'Viva Institute of Technology',
    shortName: 'Viva Tech Virar',
    city: 'Virar',
    taluka: 'Vasai',
    district: 'Palghar',
    pincode: '401303',
    collegeType: 'Engineering & Technology',
    category: 'Self-Financed',
    university: 'University of Mumbai',
    website: 'https://www.viva-technology.org',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'VIP-PALGHAR-084',
    name: 'Viva Institute of Pharmacy',
    shortName: 'Viva Pharmacy Virar',
    city: 'Virar',
    taluka: 'Vasai',
    district: 'Palghar',
    pincode: '401303',
    collegeType: 'Pharmacy',
    category: 'Self-Financed',
    university: 'University of Mumbai',
    website: 'https://www.vivapharmacy.org',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'STX-MUMBAI-085',
    name: "St. Xavier's College (Autonomous), Mumbai",
    shortName: "St. Xavier's Mumbai",
    city: 'Fort, Mumbai',
    taluka: 'Mumbai City',
    district: 'Mumbai City',
    pincode: '400001',
    collegeType: 'Arts & Science & Commerce',
    category: 'Autonomous',
    university: 'University of Mumbai',
    website: 'https://xaviers.ac',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'JHC-MUMBAI-086',
    name: 'Jai Hind College (Autonomous)',
    shortName: 'Jai Hind Churchgate',
    city: 'Churchgate, Mumbai',
    taluka: 'Mumbai City',
    district: 'Mumbai City',
    pincode: '400020',
    collegeType: 'Arts & Commerce & Science',
    category: 'Autonomous',
    university: 'University of Mumbai',
    website: 'https://www.jaihindcollege.com',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'KJS-MUMBAI-087',
    name: 'K. J. Somaiya College of Engineering',
    shortName: 'Somaiya Engineering Vidyavihar',
    city: 'Vidyavihar, Mumbai',
    taluka: 'Kurla',
    district: 'Mumbai Suburban',
    pincode: '400077',
    collegeType: 'Engineering',
    category: 'Autonomous',
    university: 'Somaiya Vidyavihar University',
    website: 'https://kjsce.somaiya.edu',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'KSC-MUMBAI-088',
    name: 'K. J. Somaiya College of Science and Commerce',
    shortName: 'Somaiya Science Vidyavihar',
    city: 'Vidyavihar, Mumbai',
    taluka: 'Kurla',
    district: 'Mumbai Suburban',
    pincode: '400077',
    collegeType: 'Science & Commerce',
    category: 'Autonomous',
    university: 'University of Mumbai',
    website: 'https://kjssc.somaiya.edu',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'MBC-MUMBAI-089',
    name: 'Mithibai College of Arts, Chauhan Institute of Science & A.J. College of Commerce & Economics (Autonomous)',
    shortName: 'Mithibai College Vile Parle',
    city: 'Vile Parle, Mumbai',
    taluka: 'Andheri',
    district: 'Mumbai Suburban',
    pincode: '400056',
    collegeType: 'Arts & Commerce & Science',
    category: 'Autonomous',
    university: 'University of Mumbai',
    website: 'https://www.mithibai.ac.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'NMC-MUMBAI-090',
    name: 'Narsee Monjee College of Commerce and Economics (Autonomous)',
    shortName: 'NM College Vile Parle',
    city: 'Vile Parle, Mumbai',
    taluka: 'Andheri',
    district: 'Mumbai Suburban',
    pincode: '400056',
    collegeType: 'Commerce & Economics',
    category: 'Autonomous',
    university: 'University of Mumbai',
    website: 'https://www.nmcollege.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'RAP-MUMBAI-091',
    name: 'R. A. Podar College of Commerce and Economics (Autonomous)',
    shortName: 'Podar College Matunga',
    city: 'Matunga, Mumbai',
    taluka: 'Mumbai City',
    district: 'Mumbai City',
    pincode: '400019',
    collegeType: 'Commerce & Economics',
    category: 'Autonomous',
    university: 'University of Mumbai',
    website: 'https://www.rapodar.ac.in',
    isActive: true,
    portalEnabled: true
  },
  {
    collegeCode: 'SIE-MUMBAI-092',
    name: 'SIES College of Arts, Science and Commerce (Autonomous)',
    shortName: 'SIES College Sion',
    city: 'Sion, Mumbai',
    taluka: 'Mumbai City',
    district: 'Mumbai City',
    pincode: '400022',
    collegeType: 'Arts & Science & Commerce',
    category: 'Autonomous',
    university: 'University of Mumbai',
    website: 'https://siesascs.edu.in',
    isActive: true,
    portalEnabled: true
  }
];

export const seedExpandedCollegesDirect = async () => {
  try {
    let upsertedCount = 0;
    for (const data of expandedColleges) {
      const existing = await College.findOne({
        $or: [
          { collegeCode: data.collegeCode },
          { name: data.name }
        ]
      });

      if (existing) {
        await College.findByIdAndUpdate(existing._id, { $set: data });
        upsertedCount++;
      } else {
        await College.create(data);
        upsertedCount++;
      }
    }

    const totalActive = await College.countDocuments({ isActive: true });
    console.log(`[SUCCESS] Processed ${upsertedCount} requested colleges. Total Active: ${totalActive}`);
    return totalActive;
  } catch (error) {
    console.error('Error seeding expanded colleges:', error.message);
  }
};

export const seedExpandedColleges = seedExpandedCollegesDirect;
