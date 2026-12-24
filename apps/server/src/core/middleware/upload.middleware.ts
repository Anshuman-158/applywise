import path from 'node:path';
import multer from 'multer';
import {
  ALLOWED_RESUME_EXTENSIONS,
  ALLOWED_RESUME_MIME_TYPES,
  MAX_RESUME_FILE_SIZE_BYTES,
} from '@applywise/shared';
import { ValidationError } from '../errors/app-error.js';

const storage = multer.memoryStorage();

export const resumeUploadMiddleware = multer({
  storage,
  limits: {
    fileSize: MAX_RESUME_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isAllowedExt = (ALLOWED_RESUME_EXTENSIONS as readonly string[]).includes(ext);
    const isAllowedMime = (ALLOWED_RESUME_MIME_TYPES as readonly string[]).includes(file.mimetype);

    if (!isAllowedExt || !isAllowedMime) {
      cb(
        new ValidationError('Only PDF (.pdf) and Word (.docx) resume files up to 5 MB are supported'),
      );
      return;
    }

    cb(null, true);
  },
}).single('file');
