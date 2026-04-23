import { getTransporter } from '../config/mailer.js';
import nodemailer from 'nodemailer';

export const sendEmail = async ({ to, subject, text, html }) => {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn('Email skipped: transporter not initialized');
    return null;
  }
  try {
    const info = await transporter.sendMail({
      from: '"CampusConnect" <no-reply@campusconnect.local>',
      to,
      subject,
      text,
      html: html || text,
    });
    if (nodemailer.getTestMessageUrl) {
      const url = nodemailer.getTestMessageUrl(info);
      if (url) console.log('Preview email:', url);
    }
    return info;
  } catch (err) {
    console.error('sendEmail error:', err.message);
    throw err;
  }
};
