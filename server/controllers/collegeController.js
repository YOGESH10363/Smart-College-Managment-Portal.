import College from '../models/College.js';

// Get Searchable & Filterable Colleges List (with tokenized regex, stop-word filtering & typo normalization)
export const getColleges = async (req, res) => {
  try {
    const { search, district, university, collegeType, limit } = req.query;

    let baseConditions = [{ isActive: true }];

    // Check if search query has non-whitespace content
    const rawSearch = search ? String(search).trim() : '';
    const hasSearch = rawSearch.length > 0;

    if (!hasSearch && district && district !== 'All' && district !== 'Other') {
      baseConditions.push({ district: { $regex: new RegExp(String(district).trim(), 'i') } });
    }

    if (!hasSearch && university && university !== 'All') {
      baseConditions.push({ university: { $regex: new RegExp(String(university).trim(), 'i') } });
    }

    if (!hasSearch && collegeType && collegeType !== 'All') {
      const firstKeyword = String(collegeType).split('&')[0].trim();
      baseConditions.push({
        $or: [
          { collegeType: { $regex: new RegExp(firstKeyword, 'i') } },
          { category: { $regex: new RegExp(firstKeyword, 'i') } }
        ]
      });
    }

    if (hasSearch) {
      // Normalize common spelling typos (e.g. "mehata" -> "mehta")
      const normalizedQ = rawSearch.replace(/mehata/gi, 'mehta');

      // Stop words to ignore during tokenized search
      const stopWords = ['college', 'of', 'and', '&', 'the', 'academy', 'institute', 'society', 'societys', "society's"];

      const tokens = normalizedQ
        .split(/[\s\.\-]+/)
        .filter(t => t.length > 0 && !stopWords.includes(t.toLowerCase()));

      if (tokens.length > 0) {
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
      }

      // Character-spacing fallback for concatenated search terms e.g. "NBMehta" -> "N.*B.*Mehta"
      const cleanStr = rawSearch.replace(/[^a-zA-Z0-9]/g, '');
      if (cleanStr.length > 2 && tokens.length === 1) {
        const flexPattern = cleanStr.split('').join('.*');
        const flexRegex = new RegExp(flexPattern, 'i');
        baseConditions.push({
          $or: [
            { name: flexRegex },
            { shortName: flexRegex }
          ]
        });
      }
    }

    const query = baseConditions.length > 1 ? { $and: baseConditions } : baseConditions[0];
    const maxResults = limit ? parseInt(limit, 10) : 300;

    const list = await College.find(query).sort({ name: 1 }).limit(maxResults);
    
    console.log(`[API GET /api/colleges] Params: ${JSON.stringify(req.query)} ➔ Matched: ${list.length} colleges.`);

    // Return structured object format and raw array compatibility
    res.json({
      success: true,
      count: list.length,
      colleges: list,
      data: list
    });
  } catch (error) {
    console.error('Error in getColleges controller:', error);
    res.status(500).json({ message: 'Error fetching colleges master list', error: error.message });
  }
};

// Get College Details By ID
export const getCollegeById = async (req, res) => {
  try {
    const college = await College.findById(req.params.id);
    if (!college) {
      return res.status(404).json({ message: 'College not found' });
    }
    res.json(college);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching college details', error: error.message });
  }
};
