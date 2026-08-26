import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Base upload directory: server/uploads/
const uploadBaseDir = path.join(__dirname, '..', 'uploads');

// Ensure subdirectories exist
const subDirs = ['notes', 'assignments', 'results', 'notices', 'submissions', 'office-documents'];
subDirs.forEach((dir) => {
  const fullPath = path.join(uploadBaseDir, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

// Configure Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Determine category subfolder based on route or request body field
    let category = 'notes';
    if (req.baseUrl.includes('assignments') || req.path.includes('assignments')) {
      category = 'assignments';
    } else if (req.baseUrl.includes('submissions') || req.path.includes('submissions')) {
      category = 'submissions';
    } else if (req.baseUrl.includes('results') || req.path.includes('results')) {
      category = 'results';
    } else if (req.baseUrl.includes('notices') || req.path.includes('notices')) {
      category = 'notices';
    } else if (req.baseUrl.includes('applications') || req.path.includes('applications') || req.path.includes('document')) {
      category = 'office-documents';
    }

    const destPath = path.join(uploadBaseDir, category);
    cb(null, destPath);
  },
  filename: (req, file, cb) => {
    // Sanitize filename to prevent path traversal
    const cleanOriginalName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uniquePrefix = `${Date.now()}_${Math.round(Math.random() * 1e6)}`;
    cb(null, `${uniquePrefix}_${cleanOriginalName}`);
  }
});

// File filter (PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, JPG, JPEG, PNG)
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png'];
  const ext = path.extname(file.originalname).toLowerCase();

  // Reject executable or dangerous file types
  const forbiddenExtensions = ['.exe', '.bat', '.cmd', '.sh', '.js', '.zip', '.rar', '.vbs', '.php', '.py'];
  if (forbiddenExtensions.includes(ext)) {
    return cb(new Error('Invalid file type. Executable or archive files are not allowed.'), false);
  }

  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Please upload a supported PDF or document file.'), false);
  }
};

// Multer upload middleware (Max 10 MB per file)
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter
});

export default upload;
