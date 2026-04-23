import nodemailer from 'nodemailer';

let transporter = null;
let previewUrl = null;

export const initMailer = async () => {
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    previewUrl = 'https://ethereal.email';
    console.log('Nodemailer: Ethereal test account ready');
    console.log('Ethereal user:', testAccount.user);
  } catch (err) {
    console.error('Mailer init failed:', err.message);
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }
};

export const getTransporter = () => transporter;
export const getMailPreviewHint = () => previewUrl;
