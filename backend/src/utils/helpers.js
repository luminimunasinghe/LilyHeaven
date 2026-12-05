
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const uploadsRoot = path.resolve(
    __dirname,
    '../../uploads'
);

export const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

export class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message);

    this.status = status;
    this.extra = extra;
  }
}

export const slugify = (text) =>
    String(text)
        .toLowerCase()
        .trim()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

export const escapeRegex = (s) =>
    String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Legacy local disk cleanup.
 * Cloudinary images should be deleted using deleteImage()
 * from imageStorage.js.
 */
export const removeUploadedFile = (publicPath) => {
  if (
      !publicPath ||
      !publicPath.startsWith('/uploads/products/')
  ) {
    return;
  }

  const file = path.resolve(
      uploadsRoot,
      publicPath.replace('/uploads/', '')
  );

  if (
      file.startsWith(`${uploadsRoot}${path.sep}`)
  ) {
    fs.unlink(file, () => {});
  }
};
