// This file augments the Express Request interface
// It doesn't replace the entire Express module

declare global {
  namespace Express {
    interface Request {
      user?: any; // Add the user property to Express Request
    }
  }
}

export {};
