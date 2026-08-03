import nodemailer from 'nodemailer';
const enabled = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
const transport = enabled ? nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: Number(process.env.SMTP_PORT) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } }) : null;
export async function sendEmail({ to, subject, html, text }) {
  if (!transport) { console.info(`[email disabled] to=${to} subject=${subject}\n${text || html}`); return { preview: true }; }
  return transport.sendMail({ from: process.env.SMTP_FROM, to, subject, html, text });
}
