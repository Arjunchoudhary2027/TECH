import webpush from 'web-push';
import User from '../models/User.js';

let ready; // undefined = not initialised

function init() {
  if (ready !== undefined) return ready;
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails(VAPID_SUBJECT || 'mailto:admin@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    ready = true;
  } else {
    ready = false;
  }
  return ready;
}

export async function sendPushToUser(user, payload) {
  if (!init() || !user.pushSubscriptions?.length) return 'skipped';

  const subs = user.pushSubscriptions.map((s) => ({
    endpoint: s.endpoint,
    keys: { p256dh: s.keys?.p256dh, auth: s.keys?.auth },
  }));
  const results = await Promise.allSettled(
    subs.map((s) => webpush.sendNotification(s, JSON.stringify(payload)))
  );

  const dead = [];
  let sent = 0;
  let failed = 0;
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') sent += 1;
    else if ([404, 410].includes(r.reason?.statusCode)) dead.push(subs[i].endpoint);
    else failed += 1;
  });

  if (dead.length) {
    await User.updateOne({ _id: user._id }, { $pull: { pushSubscriptions: { endpoint: { $in: dead } } } });
  }
  if (sent === 0 && failed > 0) throw new Error('Push delivery failed');
  return sent ? 'sent' : 'skipped';
}
