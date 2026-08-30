const nodemailer = require('nodemailer');

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'MAIL_FROM', 'MAIL_TO'];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length) {
    throw new Error(`SMTP configuration is incomplete: ${missing.join(', ')}`);
  }

  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 5000,
  });

  return cachedTransporter;
}

function formatText(lead) {
  return [
    'Новая заявка с сайта',
    '',
    `Имя: ${lead.name}`,
    `Телефон: ${lead.phone}`,
    lead.message ? `Сообщение:\n${lead.message}` : null,
    lead.page ? `Страница: ${lead.page}` : null,
    lead.referrer ? `Источник: ${lead.referrer}` : null,
    lead.utm ? `UTM: ${lead.utm}` : null,
    `Дата и время: ${lead.date}`,
  ].filter(Boolean).join('\n');
}

function formatHtml(lead) {
  const row = (label, value) => value
    ? `<tr><th style="padding:8px 12px;text-align:left;vertical-align:top;border-bottom:1px solid #e5e7eb">${escapeHtml(label)}</th><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb">${escapeHtml(value).replace(/\n/g, '<br>')}</td></tr>`
    : '';

  return `<!doctype html><html lang="ru"><body style="margin:0;background:#f5f5f5;font-family:Arial,sans-serif;color:#333"><main style="max-width:640px;margin:24px auto;background:#fff;padding:24px;border-radius:12px"><h1 style="margin:0 0 20px;font-size:22px">Новая заявка с сайта</h1><table style="width:100%;border-collapse:collapse;font-size:16px">${row('Имя', lead.name)}${row('Телефон', lead.phone)}${row('Сообщение', lead.message)}${row('Страница', lead.page)}${row('Источник', lead.referrer)}${row('UTM', lead.utm)}${row('Дата и время', lead.date)}</table></main></body></html>`;
}

async function sendLeadEmail(lead) {
  const transporter = getTransporter();

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: process.env.MAIL_TO,
    subject: 'Новая заявка с сайта — консультация',
    text: formatText(lead),
    html: formatHtml(lead),
  });
}

module.exports = { sendLeadEmail };
