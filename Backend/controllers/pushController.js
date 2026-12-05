import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendPushToUser } from '../services/pushService.js';

export const getPublicKey = (req, res) => res.json({ publicKey: process.env.VAPID_PUBLIC_KEY || null });

export const subscribe = asyncHandler(async (req, res) => {
  const { endpoint, keys } = req.body;
  await User.updateOne({ _id: req.user._id }, { $pull: { pushSubscriptions: { endpoint } } });
  await User.updateOne({ _id: req.user._id }, { $push: { pushSubscriptions: { endpoint, keys } } });
  res.status(201).json({ message: 'Subscribed to push notifications' });
});

export const unsubscribe = asyncHandler(async (req, res) => {
  const { endpoint } = req.body || {};
  if (endpoint) {
    await User.updateOne({ _id: req.user._id }, { $pull: { pushSubscriptions: { endpoint } } });
  }
  res.json({ message: 'Unsubscribed' });
});

export const sendTest = asyncHandler(async (req, res) => {
  const result = await sendPushToUser(req.user, {
    title: 'Test notification',
    body: 'Browser notifications are working!',
    tag: 'test',
    url: '/notifications',
  });
  if (result === 'skipped') {
    return res.status(400).json({ message: 'Push is not configured or this browser is not subscribed' });
  }
  res.json({ message: 'Test notification sent' });
});
