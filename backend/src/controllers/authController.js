import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { env } from '../config/env.js';
import { asyncHandler, HttpError } from '../utils/helpers.js';

export const login = asyncHandler(async (req, res) => {
  const username = String(req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!username || !password) throw new HttpError(400, 'Username and password are required.');

  const admin = await Admin.findOne({ username }).select('+password');
  if (!admin || !(await admin.comparePassword(password))) {
    throw new HttpError(401, 'Incorrect username or password.');
  }
  const token = jwt.sign({ id: admin._id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  res.json({ token, user: { id: admin._id, username: admin.username } });
});

export const me = (req, res) => {
  res.json({ user: { id: req.admin._id, username: req.admin.username } });
};
