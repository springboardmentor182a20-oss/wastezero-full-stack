import express from 'express';

// This file augments the Express Request interface
declare global {
  namespace Express {
    interface Request {
      userId?: string; // Add the userId property for authenticated requests
      user?: any; // Add the user property to Express Request
    }
  }
}

export { express };
export default express;
