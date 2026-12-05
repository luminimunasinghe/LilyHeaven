import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { env } from '../config/env.js';
import { asyncHandler, HttpError } from '../utils/helpers.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Authentication required.');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new HttpError(401, 'Session expired or invalid. Please log in again.');
  }
  const admin = await Admin.findById(payload.id);
  if (!admin) throw new HttpError(401, 'Account no longer exists.');
  req.admin = admin;
  next();
});
