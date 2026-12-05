import nodemailer from 'nodemailer';

let transporter; // undefined = not initialised, null = not configured

function getTransporter() {
  if (transporter !== undefined) return transporter;
  if (!process.env.SMTP_HOST) {
    transporter = null;
    return null;
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function sendReminderEmail(user, task, whenText) {
  const t = getTransporter();
  if (!t) {
    console.warn('[email] SMTP not configured, skipping email');
    return 'skipped';
  }
  const subject = `Reminder: ${task.title}`;
  const text = [
    `Reminder! Your task '${task.title}' is scheduled for ${whenText}.`,
    task.description ? `\nDescription: ${task.description}` : '',
    `Priority: ${task.priority}`,
    "\nDon't forget to complete it!",
  ].join('\n');
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px">
      <h2 style="margin-top:0;color:#4f46e5">Task reminder</h2>
      <p>Reminder! Your task <b>${esc(task.title)}</b> is scheduled for <b>${esc(whenText)}</b>.</p>
      ${task.description ? `<p style="color:#4b5563">${esc(task.description)}</p>` : ''}
      <p><b>Priority:</b> ${esc(task.priority)}</p>
      <p>Don't forget to complete it!</p>
    </div>`;
  await t.sendMail({ from: process.env.EMAIL_FROM || process.env.SMTP_USER, to: user.email, subject, text, html });
  return 'sent';
}
