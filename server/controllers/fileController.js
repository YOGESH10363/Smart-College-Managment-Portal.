import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getFile = (req, res) => {
  try {
    const { category, filename } = req.params;
    const isDownload = req.query.download === 'true';

    // Prevent path traversal
    const safeCategory = path.basename(category);
    const safeFilename = path.basename(filename);

    const filePath = path.join(__dirname, '..', 'uploads', safeCategory, safeFilename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Requested document file not found.' });
    }

    const ext = path.extname(safeFilename).toLowerCase();

    if (isDownload) {
      // Clean original filename for download disposition
      const originalName = safeFilename.replace(/^\d+_\d+_/, '');
      return res.download(filePath, originalName);
    } else {
      // Serve inline for viewing in browser (e.g. PDF)
      let contentType = 'application/pdf';
      if (['.jpg', '.jpeg'].includes(ext)) contentType = 'image/jpeg';
      else if (ext === '.png') contentType = 'image/png';
      else if (['.doc', '.docx'].includes(ext)) contentType = 'application/msword';
      else if (['.ppt', '.pptx'].includes(ext)) contentType = 'application/vnd.ms-powerpoint';

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', 'inline');
      const fileStream = fs.createReadStream(filePath);
      return fileStream.pipe(res);
    }
  } catch (error) {
    res.status(500).json({ message: 'Error serving document file', error: error.message });
  }
};
