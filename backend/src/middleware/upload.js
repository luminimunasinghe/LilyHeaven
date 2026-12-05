
import multer from 'multer';
import { HttpError } from '../utils/helpers.js';

const ALLOWED = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const uploadProductImages = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },

  fileFilter: (_req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) {
      return cb(null, true);
    }

    return cb(
        new HttpError(
            400,
            'Only JPG, PNG, WEBP or GIF images are allowed.'
        )
    );
  },
}).array('images', 5);
