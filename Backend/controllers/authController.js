import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { isValidZone } from '../utils/time.js';

const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, timezone } = req.body;
  if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' });
  const user = await User.create({ name, email, password, timezone: isValidZone(timezone) ? timezone : 'UTC' });
  res.status(201).json({ token: sign(user._id), user });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: sign(user._id), user });
});

export const me = (req, res) => res.json({ user: req.user });

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, timezone, notificationPreferences } = req.body;
  const user = req.user;
  if (name) user.name = name;
  if (timezone) {
    if (!isValidZone(timezone)) return res.status(400).json({ message: 'Invalid timezone' });
    user.timezone = timezone;
  }
  if (notificationPreferences) {
    for (const [k, v] of Object.entries(notificationPreferences)) {
      if (v !== undefined) user.notificationPreferences[k] = v;
    }
  }
  await user.save();
  res.json({ user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated' });
});
