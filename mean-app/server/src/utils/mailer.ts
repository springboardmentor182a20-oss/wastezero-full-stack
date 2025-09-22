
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
export const sendVerificationEmail = async (to: string, name: string, verificationToken: string) => {
  const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:4200'}/auth/verify-email?token=${verificationToken}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Email Verification</h2>
      <p>Hello ${name},</p>
      <p>Thank you for registering! Please verify your email address to activate your account by clicking the link below:</p>
      <p><a href="${verifyUrl}" style="background: #4caf50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email & Activate Account</a></p>
      <p><strong>Important:</strong> Your account will be created only after you verify your email.</p>
      <p><strong>⏰ This link expires in 5 minutes.</strong></p>
      <p>If you didn't create an account, please ignore this email.</p>
      <p><strong>Note:</strong> Stay on the registration page - it will update automatically after verification!</p>
    </div>
  `;
  await sendMail(to, 'Email Verification - Activate Your Account', html);
};
