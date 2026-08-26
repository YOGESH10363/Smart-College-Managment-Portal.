import College from '../models/College.js';

const collegeList = [
  {
    name: "Gokhale Education Society's N.B. Mehta (Valwada) Science College",
    shortName: "N.B. Mehta Science College",
    collegeCode: "NBM-PALGHAR-001",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Bordi",
    taluka: "Dahanu",
    pincode: "401701",
    collegeType: "Science & Arts & Commerce",
    category: "Aided",
    website: "https://www.nbmvalvada.edu.in",
    logo: "/banner.png",
    isActive: true
  },
  {
    name: "Chinchan Education Society's P.L. Shroff College of Arts & Commerce",
    shortName: "P.L. Shroff College",
    collegeCode: "PLS-DAHANU-002",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Chinchani",
    taluka: "Dahanu",
    pincode: "401503",
    collegeType: "Arts & Commerce & Science",
    category: "Aided",
    website: "https://www.plshroffcollege.org",
    isActive: true
  },
  {
    name: "Sonopant Dandekar Arts, V.S. Apte Commerce & M.H. Mehta Science College",
    shortName: "Dandekar College",
    collegeCode: "SDC-PALGHAR-003",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Palghar",
    taluka: "Palghar",
    pincode: "401404",
    collegeType: "Arts & Commerce & Science",
    category: "Aided",
    website: "https://www.sdsmcollege.in",
    isActive: true
  },
  {
    name: "Tarapur Education Society's Arts & Commerce College",
    shortName: "TES College Boisar",
    collegeCode: "TES-BOISAR-004",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Boisar",
    taluka: "Palghar",
    pincode: "401501",
    collegeType: "Arts & Commerce",
    category: "Aided",
    isActive: true
  },
  {
    name: "St. Gonsalo Garcia College of Arts & Commerce",
    shortName: "Garcia College Vasai",
    collegeCode: "SGG-VASAI-005",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Vasai West",
    taluka: "Vasai",
    pincode: "401201",
    collegeType: "Arts & Commerce & IT",
    category: "Aided",
    website: "https://www.ggcollege.in",
    isActive: true
  },
  {
    name: "Viva College of Arts, Commerce & Science",
    shortName: "Viva College Virar",
    collegeCode: "VIVA-VIRAR-006",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Virar West",
    taluka: "Vasai",
    pincode: "401303",
    collegeType: "Arts & Commerce & Science & IT",
    category: "Autonomous",
    website: "https://www.vivacollege.in",
    isActive: true
  },
  {
    name: "Annasaheb Vartak College of Arts, Commerce & Science",
    shortName: "Vartak College Vasai",
    collegeCode: "AVC-VASAI-007",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Vasai Road",
    taluka: "Vasai",
    pincode: "401202",
    collegeType: "Arts & Commerce & Science",
    category: "Aided",
    website: "https://www.avc.ac.in",
    isActive: true
  },
  {
    name: "St. Xavier's College (Autonomous)",
    shortName: "St. Xavier's College",
    collegeCode: "XAV-MUMBAI-008",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Fort",
    taluka: "Mumbai City",
    pincode: "400001",
    collegeType: "Arts & Science & IT & Commerce",
    category: "Autonomous",
    website: "https://www.xaviers.edu",
    isActive: true
  },
  {
    name: "Ramnarain Ruia Autonomous College",
    shortName: "Ruia College",
    collegeCode: "RUIA-MUMBAI-009",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Matunga",
    taluka: "Mumbai City",
    pincode: "400019",
    collegeType: "Arts & Science & BioTech",
    category: "Autonomous",
    website: "https://www.ruiacollege.edu",
    isActive: true
  },
  {
    name: "Jai Hind College (Autonomous)",
    shortName: "Jai Hind College",
    collegeCode: "JHC-MUMBAI-010",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Churchgate",
    taluka: "Mumbai City",
    pincode: "400020",
    collegeType: "Commerce & Science & Arts & IT",
    category: "Autonomous",
    website: "https://www.jaihindcollege.com",
    isActive: true
  },
  {
    name: "K.J. Somaiya College of Science & Commerce",
    shortName: "Somaiya College",
    collegeCode: "KJS-MUMBAI-011",
    university: "University of Mumbai",
    district: "Mumbai Suburban",
    city: "Vidyavihar",
    taluka: "Kurla",
    pincode: "400077",
    collegeType: "Science & Commerce & IT",
    category: "Autonomous",
    website: "https://www.somaiya.edu",
    isActive: true
  },
  {
    name: "Mithibai College of Arts & Chauhan Institute of Science",
    shortName: "Mithibai College",
    collegeCode: "MITHI-MUMBAI-012",
    university: "University of Mumbai",
    district: "Mumbai Suburban",
    city: "Vile Parle West",
    taluka: "Andheri",
    pincode: "400056",
    collegeType: "Arts & Science & Commerce & IT",
    category: "Autonomous",
    website: "https://www.mithibai.ac.in",
    isActive: true
  },
  {
    name: "Narsee Monjee College of Commerce & Economics",
    shortName: "NM College",
    collegeCode: "NMC-MUMBAI-013",
    university: "University of Mumbai",
    district: "Mumbai Suburban",
    city: "Vile Parle West",
    taluka: "Andheri",
    pincode: "400056",
    collegeType: "Commerce & Finance & IT",
    category: "Autonomous",
    website: "https://www.nmcollege.in",
    isActive: true
  },
  {
    name: "D.G. Ruparel College of Arts, Science & Commerce",
    shortName: "Ruparel College",
    collegeCode: "RUP-MUMBAI-014",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Mahim",
    taluka: "Mumbai City",
    pincode: "400016",
    collegeType: "Arts & Science & Commerce",
    category: "Aided",
    website: "https://www.ruparel.edu",
    isActive: true
  },
  {
    name: "Sophia College for Women",
    shortName: "Sophia College",
    collegeCode: "SOPH-MUMBAI-015",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Grant Road",
    taluka: "Mumbai City",
    pincode: "400026",
    collegeType: "Arts & Science",
    category: "Autonomous",
    website: "https://www.sophiacollegemumbai.com",
    isActive: true
  },
  {
    name: "Wilson College",
    shortName: "Wilson College",
    collegeCode: "WIL-MUMBAI-016",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Chowpatty",
    taluka: "Mumbai City",
    pincode: "400007",
    collegeType: "Arts & Science & Commerce & IT",
    category: "Aided",
    website: "https://www.wilsoncollege.edu",
    isActive: true
  },
  {
    name: "H.R. College of Commerce & Economics",
    shortName: "H.R. College",
    collegeCode: "HRC-MUMBAI-017",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Churchgate",
    taluka: "Mumbai City",
    pincode: "400020",
    collegeType: "Commerce & Management",
    category: "Aided",
    website: "https://www.hrcollege.edu",
    isActive: true
  },
  {
    name: "Sydenham College of Commerce & Economics",
    shortName: "Sydenham College",
    collegeCode: "SYD-MUMBAI-018",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Churchgate",
    taluka: "Mumbai City",
    pincode: "400020",
    collegeType: "Commerce & Banking",
    category: "Government",
    website: "https://www.sydenham.ac.in",
    isActive: true
  },
  {
    name: "Elphinstone College",
    shortName: "Elphinstone College",
    collegeCode: "ELPH-MUMBAI-019",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Fort",
    taluka: "Mumbai City",
    pincode: "400032",
    collegeType: "Arts & Science & Commerce",
    category: "Government",
    website: "https://www.elphinstone.ac.in",
    isActive: true
  },
  {
    name: "Bhavan's College",
    shortName: "Bhavan's College Andheri",
    collegeCode: "BHV-MUMBAI-020",
    university: "University of Mumbai",
    district: "Mumbai Suburban",
    city: "Andheri West",
    taluka: "Andheri",
    pincode: "400058",
    collegeType: "Arts & Science & Commerce & IT",
    category: "Aided",
    website: "https://www.bhavans.ac.in",
    isActive: true
  },
  {
    name: "Guru Nanak Khalsa College of Arts, Science & Commerce",
    shortName: "Khalsa College",
    collegeCode: "GNK-MUMBAI-021",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Matunga",
    taluka: "Mumbai City",
    pincode: "400019",
    collegeType: "Arts & Science & Commerce",
    category: "Autonomous",
    website: "https://www.gnkhalsa.edu.in",
    isActive: true
  },
  {
    name: "S.I.E.S. College of Arts, Science & Commerce",
    shortName: "SIES College Sion",
    collegeCode: "SIES-MUMBAI-022",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Sion West",
    taluka: "Mumbai City",
    pincode: "400022",
    collegeType: "Arts & Science & Commerce",
    category: "Autonomous",
    website: "https://www.siesascs.edu.in",
    isActive: true
  },
  {
    name: "L.S. Raheja College of Arts & Commerce",
    shortName: "Raheja College",
    collegeCode: "LSR-MUMBAI-023",
    university: "University of Mumbai",
    district: "Mumbai Suburban",
    city: "Santacruz West",
    taluka: "Andheri",
    pincode: "400054",
    collegeType: "Arts & Commerce & IT",
    category: "Aided",
    website: "https://www.lsraheja.org",
    isActive: true
  },
  {
    name: "Chetana's H.S. College of Commerce & Economics",
    shortName: "Chetana College",
    collegeCode: "CHT-MUMBAI-024",
    university: "University of Mumbai",
    district: "Mumbai Suburban",
    city: "Bandra East",
    taluka: "Andheri",
    pincode: "400051",
    collegeType: "Commerce & Management",
    category: "Aided",
    website: "https://www.chetanacollege.in",
    isActive: true
  },
  {
    name: "Rizvi College of Arts, Science & Commerce",
    shortName: "Rizvi College",
    collegeCode: "RZV-MUMBAI-025",
    university: "University of Mumbai",
    district: "Mumbai Suburban",
    city: "Bandra West",
    taluka: "Andheri",
    pincode: "400050",
    collegeType: "Arts & Science & Commerce & IT",
    category: "Aided",
    website: "https://www.rizvicollege.edu.in",
    isActive: true
  },
  {
    name: "Kishinchand Chellaram (K.C.) College",
    shortName: "K.C. College",
    collegeCode: "KCC-MUMBAI-026",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Churchgate",
    taluka: "Mumbai City",
    pincode: "400020",
    collegeType: "Arts & Science & Commerce & IT",
    category: "Autonomous",
    website: "https://www.kccollege.edu.in",
    isActive: true
  },
  {
    name: "Maharashtra College of Arts, Science & Commerce",
    shortName: "Maharashtra College",
    collegeCode: "MAC-MUMBAI-027",
    university: "University of Mumbai",
    district: "Mumbai City",
    city: "Mumbai Central",
    taluka: "Mumbai City",
    pincode: "400008",
    collegeType: "Arts & Science & Commerce",
    category: "Aided",
    website: "https://www.maharashtracollege.org",
    isActive: true
  },
  {
    name: "Tolani College of Commerce",
    shortName: "Tolani College",
    collegeCode: "TCC-MUMBAI-028",
    university: "University of Mumbai",
    district: "Mumbai Suburban",
    city: "Andheri East",
    taluka: "Andheri",
    pincode: "400093",
    collegeType: "Commerce & Banking & IT",
    category: "Aided",
    website: "https://www.tcc.tolani.edu",
    isActive: true
  },
  {
    name: "Sathaye College (Parle College)",
    shortName: "Sathaye College",
    collegeCode: "SAT-MUMBAI-029",
    university: "University of Mumbai",
    district: "Mumbai Suburban",
    city: "Vile Parle East",
    taluka: "Andheri",
    pincode: "400057",
    collegeType: "Arts & Science & Commerce & IT",
    category: "Aided",
    website: "https://www.sathayecollege.ac.in",
    isActive: true
  },
  {
    name: "Vivekanand Education Society's College of Arts, Science & Commerce",
    shortName: "VES College Chembur",
    collegeCode: "VES-MUMBAI-030",
    university: "University of Mumbai",
    district: "Mumbai Suburban",
    city: "Chembur",
    taluka: "Kurla",
    pincode: "400071",
    collegeType: "Arts & Science & Commerce & IT",
    category: "Autonomous",
    website: "https://www.ves.ac.in/vesasc",
    isActive: true
  },
  {
    name: "B.K. Birla College of Arts, Science & Commerce (Autonomous)",
    shortName: "Birla College Kalyan",
    collegeCode: "BKB-THANE-031",
    university: "University of Mumbai",
    district: "Thane",
    city: "Kalyan",
    taluka: "Kalyan",
    pincode: "421301",
    collegeType: "Arts & Science & Commerce & IT",
    category: "Autonomous",
    website: "https://www.bkbirlacollegekalyan.com",
    isActive: true
  },
  {
    name: "K.G. Joshi College of Arts & N.G. Bedekar College of Commerce",
    shortName: "Joshi Bedekar College",
    collegeCode: "JBC-THANE-032",
    university: "University of Mumbai",
    district: "Thane",
    city: "Thane West",
    taluka: "Thane",
    pincode: "400601",
    collegeType: "Arts & Commerce & IT",
    category: "Autonomous",
    website: "https://www.joshibedekar.org",
    isActive: true
  },
  {
    name: "Bandodkar College of Science",
    shortName: "Bandodkar College Thane",
    collegeCode: "BNB-THANE-033",
    university: "University of Mumbai",
    district: "Thane",
    city: "Thane West",
    taluka: "Thane",
    pincode: "400601",
    collegeType: "Science & IT",
    category: "Aided",
    website: "https://www.vpmvabandodkar.org",
    isActive: true
  },
  {
    name: "Pragati College of Arts & Commerce",
    shortName: "Pragati College Dombivli",
    collegeCode: "PRG-THANE-034",
    university: "University of Mumbai",
    district: "Thane",
    city: "Dombivli East",
    taluka: "Kalyan",
    pincode: "421201",
    collegeType: "Arts & Commerce & IT",
    category: "Aided",
    website: "https://www.pragaticollege.in",
    isActive: true
  },
  {
    name: "Rayat Shikshan Sanstha's Arts, Science & Commerce College",
    shortName: "Rayat College Mokhada",
    collegeCode: "RAY-PALGHAR-035",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Mokhada",
    taluka: "Mokhada",
    pincode: "401604",
    collegeType: "Arts & Science & Commerce",
    category: "Aided",
    isActive: true
  },
  {
    name: "Gokhale Education Society's Arts, Commerce & Science College",
    shortName: "GES College Jawhar",
    collegeCode: "GES-PALGHAR-036",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Jawhar",
    taluka: "Jawhar",
    pincode: "401603",
    collegeType: "Arts & Commerce & Science",
    category: "Aided",
    isActive: true
  },
  {
    name: "K.L.S.P. College of Commerce & Science",
    shortName: "KLSP College Dahanu",
    collegeCode: "KLS-DAHANU-037",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Dahanu Road",
    taluka: "Dahanu",
    pincode: "401602",
    collegeType: "Commerce & Science",
    category: "Unaided",
    isActive: true
  },
  {
    name: "Rahul Shikshan Prasarak Mandal's Satyagraha College",
    shortName: "Satyagraha College Nallasopara",
    collegeCode: "SAT-PALGHAR-038",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Nallasopara East",
    taluka: "Vasai",
    pincode: "401209",
    collegeType: "Arts & Commerce & IT",
    category: "Unaided",
    isActive: true
  },
  {
    name: "Comrade Godavari Shamrao Parulekar College of Arts & Commerce",
    shortName: "Parulekar College Talasari",
    collegeCode: "CGP-PALGHAR-039",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Talasari",
    taluka: "Talasari",
    pincode: "401606",
    collegeType: "Arts & Commerce",
    category: "Aided",
    isActive: true
  },
  {
    name: "Wada Nirmiti Education Society's Arts & Commerce College",
    shortName: "Wada Arts & Commerce College",
    collegeCode: "WNE-PALGHAR-040",
    university: "University of Mumbai",
    district: "Palghar",
    city: "Wada",
    taluka: "Wada",
    pincode: "421303",
    collegeType: "Arts & Commerce & IT",
    category: "Aided",
    isActive: true
  }
];

const districts = [
  { name: 'Palghar', cities: ['Palghar', 'Dahanu', 'Bordi', 'Boisar', 'Vasai', 'Virar', 'Nallasopara', 'Wada', 'Jawhar'] },
  { name: 'Mumbai City', cities: ['Churchgate', 'Fort', 'Colaba', 'Dadra', 'Matunga', 'Mahim', 'Parel', 'Byculla'] },
  { name: 'Mumbai Suburban', cities: ['Bandra', 'Santacruz', 'Vile Parle', 'Andheri', 'Borivali', 'Kandivali', 'Malad', 'Ghatkopar', 'Chembur', 'Kurla'] },
  { name: 'Thane', cities: ['Thane', 'Kalyan', 'Dombivli', 'Bhiwandi', 'Ulhasnagar', 'Ambernath', 'Navi Mumbai'] }
];

const types = ['Arts & Science', 'Commerce & IT', 'Science & Technology', 'Engineering & Management', 'Law & Commerce', 'Pharmacy & Science'];

let counter = 41;
districts.forEach(d => {
  d.cities.forEach((c, idx) => {
    const code = `MU-COLL-${counter.toString().padStart(3, '0')}`;
    collegeList.push({
      name: `Shri ${c} Academy of ${types[idx % types.length]} (${d.name})`,
      shortName: `${c} Institute of Higher Learning`,
      collegeCode: code,
      university: "University of Mumbai",
      district: d.name,
      city: c,
      taluka: d.name === 'Palghar' ? c : 'Urban',
      pincode: `4000${(counter % 90 + 10)}`,
      collegeType: types[idx % types.length],
      category: idx % 3 === 0 ? 'Autonomous' : idx % 2 === 0 ? 'Aided' : 'Unaided',
      website: `https://www.${c.toLowerCase().replace(/\s+/g, '')}college.edu.in`,
      isActive: true
    });
    counter++;
  });
});

export const seedCollegesDirect = async () => {
  try {
    let count = 0;
    for (const c of collegeList) {
      const existing = await College.findOne({
        $or: [
          { collegeCode: c.collegeCode },
          { name: c.name }
        ]
      });

      if (existing) {
        await College.findByIdAndUpdate(existing._id, { $set: c });
      } else {
        await College.create(c);
      }
      count++;
    }
    console.log(`[SUCCESS] Processed ${count} base dataset colleges.`);
  } catch (error) {
    console.error('Error in seedCollegesDirect:', error.message);
  }
};

export const seedColleges = seedCollegesDirect;
