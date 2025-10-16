import * as nodemailer from 'nodemailer';
import { sendMail, sendVerificationEmail } from '../../utils/mailer';

jest.mock('nodemailer');

describe('mailer utils', () => {
  let sendMailMock: jest.Mock;

  beforeAll(() => {
    // @ts-ignore
    sendMailMock = jest.fn();
    // @ts-ignore
    nodemailer.createTransport.mockReturnValue({ sendMail: sendMailMock });
  });

  it('sendMail should call transporter.sendMail with correct params', async () => {
    // Ensure env var for FROM
    process.env.SMTP_MAIL = 'from@test.com';
    await sendMail('to@test.com', 'Subject', '<p>hi</p>');

    expect(sendMailMock).toHaveBeenCalled();
    const args = sendMailMock.mock.calls[0][0];
    expect(args.to).toBe('to@test.com');
    expect(args.subject).toBe('Subject');
  });

  it('sendVerificationEmail builds correct URL and calls sendMail', async () => {
    process.env.CLIENT_URL = 'http://localhost:4200';
    await sendVerificationEmail('user@test.com', 'User', 'token123');

    expect(sendMailMock).toHaveBeenCalled();
    const args = sendMailMock.mock.calls[sendMailMock.mock.calls.length - 1][0];
    expect(args.to).toBe('user@test.com');
    expect(args.html).toContain('/auth/verify-email?token=token123');
  });
});
