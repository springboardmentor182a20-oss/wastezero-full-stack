import { Request, Response } from 'express';
import { registerUserService } from './user.service';
import User from './user.model';

export const registerUser = async (req: Request, res: Response) => {
  try {
    const result = await registerUserService(req.body);
    return res.status(201).json(result);
  } catch (err) {
    if (typeof err === 'object' && err !== null && 'status' in err && 'message' in err) {
      const status = (err as any).status;
      const message = (err as any).message;
      return res.status(status).json({ message });
    }
    console.error('Registration error:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
};


// Email verification endpoint
export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const userId = req.query.id as string;
    if (!userId) {
      return res.redirect(`${process.env.CLIENT_URL}/mail-verification?status=error&message=Invalid verification link.`);
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.redirect(`${process.env.CLIENT_URL}/mail-verification?status=error&message=User not found.`);
    }
    if (user.is_verified) {
      return res.redirect(`${process.env.CLIENT_URL}/mail-verification?status=already-verified&message=Email already verified!`);
    }
    user.is_verified = true;
    await user.save();
    return res.redirect(`${process.env.CLIENT_URL}/mail-verification?status=success&message=Your account is verified!`);
  } catch (error: any) {
    console.error('Verification error:', error);
    return res.redirect(`${process.env.CLIENT_URL}/mail-verification?status=error&message=Server error during verification.`);
  }
};
