import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    // Always save as 'logo' with original extension
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `logo${ext}`);
  }
});

// File filter - only allow images
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PNG, JPEG, and WebP images are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB max
  }
});

// Upload logo
router.post('/', upload.single('logo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  res.json({
    success: true,
    filename: req.file.filename,
    path: `/api/logo/image/${req.file.filename}`
  });
});

// Get current logo info
router.get('/', (req, res) => {
  const extensions = ['.png', '.jpg', '.jpeg', '.webp'];

  for (const ext of extensions) {
    const logoPath = path.join(UPLOADS_DIR, `logo${ext}`);
    if (fs.existsSync(logoPath)) {
      return res.json({
        exists: true,
        filename: `logo${ext}`,
        path: `/api/logo/image/logo${ext}`
      });
    }
  }

  res.json({ exists: false });
});

// Serve logo image
router.get('/image/:filename', (req, res) => {
  const { filename } = req.params;
  const logoPath = path.join(UPLOADS_DIR, filename);

  if (!fs.existsSync(logoPath)) {
    return res.status(404).json({ error: 'Logo not found' });
  }

  res.sendFile(logoPath);
});

// Delete logo
router.delete('/', (req, res) => {
  const extensions = ['.png', '.jpg', '.jpeg', '.webp'];
  let deleted = false;

  for (const ext of extensions) {
    const logoPath = path.join(UPLOADS_DIR, `logo${ext}`);
    if (fs.existsSync(logoPath)) {
      fs.unlinkSync(logoPath);
      deleted = true;
    }
  }

  res.json({ success: true, deleted });
});

// Get logo file path (for internal use)
export function getLogoPath() {
  const extensions = ['.png', '.jpg', '.jpeg', '.webp'];

  for (const ext of extensions) {
    const logoPath = path.join(UPLOADS_DIR, `logo${ext}`);
    if (fs.existsSync(logoPath)) {
      return logoPath;
    }
  }

  return null;
}

export default router;
