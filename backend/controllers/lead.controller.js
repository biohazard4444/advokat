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

async function handleLead(req, res, next) {
  try {
    const { name, phone, message, page, referrer, utm, website } = req.body || {};

    // Honeypot: pretend success so bots do not retry.
    if (sanitize(website)) {
      return res.status(200).json({ success: true, message: 'Заявка отправлена' });
    }

    const lead = {
      name: sanitize(name),
      phone: sanitize(phone),
      message: sanitize(message),
      page: sanitize(page),
      referrer: sanitize(referrer),
      utm: sanitize(utm),
      date: new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' }),
    };

    if (!lead.name) {
      return res.status(400).json({ success: false, error: 'Укажите имя' });
    }
    if (!lead.phone) {
      return res.status(400).json({ success: false, error: 'Укажите телефон' });
    }
    if (!isValidPhone(lead.phone)) {
      return res.status(400).json({ success: false, error: 'Некорректный номер телефона' });
    }
    if (lead.name.length > 100 || lead.message.length > 1000 || lead.page.length > 500 || lead.referrer.length > 500 || lead.utm.length > 1000) {
      return res.status(400).json({ success: false, error: 'Некорректные данные заявки' });
    }

    try {
      await sendLeadEmail(lead);
    } catch (error) {
      console.error('Email delivery failed:', error.message);
      return res.status(502).json({
        success: false,
        error: 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните по телефону.',
      });
    }

    try {
      const email = sanitize(req.body.email);
      db.prepare(
        'INSERT INTO orders (name, phone, email, message, page, referrer, utm) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(lead.name, lead.phone, email || null, lead.message, lead.page, lead.referrer, lead.utm);
    } catch (dbError) {
      console.error('Failed to save order to DB:', dbError.message);
    }

    return res.json({ success: true, message: 'Заявка отправлена' });
  } catch (error) {
    return next(error);
  }
}

module.exports = { handleLead };
