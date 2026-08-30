const { sendLeadEmail } = require('../services/email.service');
const db = require('../db/database');

function sanitize(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '').trim();
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function handleLead(req, res, next) {
  const { name, phone, message, page, referrer, utm, website } = req.body || {};

  // Honeypot: pretend success so bots do not retry.
  if (sanitize(website)) {
    return res.status(200).json({ success: true, message: 'Заявка отправлена' });
  }

  const leadName = sanitize(name);
  const leadPhone = sanitize(phone);

  if (!leadName) {
    return res.status(400).json({ success: false, error: 'Укажите имя' });
  }
  if (!leadPhone) {
    return res.status(400).json({ success: false, error: 'Укажите телефон' });
  }
  if (!isValidPhone(leadPhone)) {
    return res.status(400).json({ success: false, error: 'Некорректный номер телефона' });
  }

  const leadMessage = sanitize(message);
  if (leadMessage.length > 500) {
    return res.status(400).json({ success: false, error: 'Сообщение не должно превышать 500 символов' });
  }

  // Respond immediately — process DB + email in background
  res.json({ success: true, message: 'Заявка отправлена' });

  const lead = {
    name: leadName,
    phone: leadPhone,
    message: leadMessage,
    page: sanitize(page),
    referrer: sanitize(referrer),
    utm: sanitize(utm),
    date: new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' }),
  };

  try {
    const email = sanitize(req.body.email);
    db.prepare(
      'INSERT INTO orders (name, phone, email, message, page, referrer, utm) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(lead.name, lead.phone, email || null, lead.message, lead.page, lead.referrer, lead.utm);
  } catch (dbError) {
    console.error('Failed to save order to DB:', dbError.message);
  }

  sendLeadEmail(lead).catch((error) => {
    console.error('Email delivery failed:', error.message);
  });
}

module.exports = { handleLead };
