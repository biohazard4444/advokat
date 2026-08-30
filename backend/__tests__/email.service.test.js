// Setup test environment
require('./setup');

// Mock nodemailer
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' })
  })
}));

const nodemailer = require('nodemailer');
const { sendLeadEmail } = require('../services/email.service');

describe('Email Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create transporter with correct config', async () => {
    const lead = {
      name: 'Тест',
      phone: '+7 999 123 4567',
      message: 'Тестовое сообщение',
      page: 'http://localhost:3001/',
      referrer: '',
      utm: '',
      date: new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' })
    };

    await sendLeadEmail(lead);

    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 5000
    });
  });

  it('should send email with correct content', async () => {
    const lead = {
      name: 'Тест Тестович',
      phone: '+7 999 123 4567',
      message: 'Тестовое сообщение',
      page: 'http://localhost:3001/',
      referrer: 'http://google.com',
      utm: 'utm_source=test',
      date: '01.01.2024, 12:00:00'
    };

    const transporter = nodemailer.createTransport();
    await sendLeadEmail(lead);

    expect(transporter.sendMail).toHaveBeenCalledWith({
      from: process.env.MAIL_FROM,
      to: process.env.MAIL_TO,
      subject: 'Новая заявка с сайта — консультация',
      text: expect.stringContaining('Тест Тестович'),
      html: expect.stringContaining('Тест Тестович')
    });
  });

  it('should handle lead without optional fields', async () => {
    const lead = {
      name: 'Тест',
      phone: '+7 999 123 4567',
      date: '01.01.2024'
    };

    const transporter = nodemailer.createTransport();
    await sendLeadEmail(lead);

    expect(transporter.sendMail).toHaveBeenCalled();
  });
});
