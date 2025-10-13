import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

// Minimal auth middleware for local/dev testing.
// It sets req.user to a test ObjectId so dashboard routes don't fail.
// Replace with real auth in production.
export default function authMiddleware(req: Request, res: Response, next: NextFunction) {
  // If an Authorization header exists, you can parse a token here.
  // For now, set a valid-looking ObjectId.
  const testId = process.env.TEST_USER_ID || "000000000000000000000001";

  // attach user id to request (middleware in project expects this)
  // @ts-ignore
  req.user = testId;

  // ensure it's a valid ObjectId for mongoose checks in controllers
  if (!mongoose.Types.ObjectId.isValid(testId)) {
    return res.status(400).json({ message: "Invalid test user id" });
  }

  return next();
}
