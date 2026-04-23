import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

const resolveUploadRoot = () => {
  const rel = process.env.UPLOAD_DIR || './uploads';
  return path.isAbsolute(rel) ? rel : path.join(rootDir, rel);
};

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const storage = (subfolder) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dir = path.join(resolveUploadRoot(), subfolder);
      ensureDir(dir);
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || '';
      const base = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${base}${ext}`);
    },
  });

const fileFilter = (allowed) => (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) return cb(null, true);
  cb(new Error('Invalid file type'));
};

export const uploadProfile = multer({
  storage: storage('profiles'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: fileFilter(['.jpg', '.jpeg', '.png', '.gif', '.webp']),
});

export const uploadNotice = multer({
  storage: storage('notices'),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: fileFilter(['.pdf', '.png', '.jpg', '.jpeg', '.gif', '.webp']),
});

export const publicUploadPath = (subfolder, filename) =>
  `/uploads/${subfolder}/${filename}`.replace(/\\/g, '/');

export const getUploadRoot = resolveUploadRoot;
