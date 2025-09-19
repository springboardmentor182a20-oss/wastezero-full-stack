
import nodemailer from 'nodemailer';

const Transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  requireTLS: true,
  auth: {
    user: process.env.SMTP_MAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

export const sendMail = async (email: string, subject: string, content: string) => {
  try {
    const mailOption = {
      from: process.env.SMTP_MAIL,
      to: email,
      subject: subject,
      html: content,
    };
    Transporter.sendMail(mailOption, (error, info) => {
      if (error) {
        console.log('Mail error:', error);
        return;
      }
      console.log('Mail sent:', info.messageId);
    });
  } catch (error: any) {
    console.log(error.message);
  }
};

// Helper for verification email
export const sendVerificationEmail = async (to: string, name: string, userId: string) => {
  const verifyUrl = `${process.env.SERVER_URL || 'http://localhost:3000'}/api/users/verify?id=${userId}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Email Verification</h2>
      <p>Hello ${name},</p>
      <p>Please verify your email address by clicking the link below:</p>
      <p><a href="${verifyUrl}" style="background: #4caf50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email</a></p>
      <p>If you didn't create an account, please ignore this email.</p>
    </div>
  `;
  await sendMail(to, 'Email Verification', html);
};
