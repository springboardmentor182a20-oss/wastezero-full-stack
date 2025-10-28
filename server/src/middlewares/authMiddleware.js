import jwt from 'jsonwebtoken';
import Ngo from '../models/Ngo.js';
import Volunteer from '../models/Volunteer.js';

// 1. Changed to 'export const' for a named export
export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // 1. Check if the Authorization header exists and is correctly formatted
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res
        .status(401)
        .json({ message: 'Authorization token is required' });
    }

    // 2. Extract the token from the "Bearer <token>" format
    const token = authHeader.split(' ')[1];

    // 3. Verify the token using your secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user;

    // 4. Find the user in the appropriate database collection based on the role in the token
    if (decoded.role === 'ngo') {
      user = await Ngo.findById(decoded.id).select('-passwordHash');
    } else if (decoded.role === 'volunteer') {
      user = await Volunteer.findById(decoded.id).select('-passwordHash');
    }

    // 5. ✅ FIX: Check if the user was found *before* attaching to req.user
    if (!user) {
      return res
        .status(401)
        .json({ message: 'User associated with this token no longer exists' });
    }

    // 6. ✅ FIX: Attach the full user object to the request.
    // The 'role' is already part of the user object from the database.
    req.user = user;

    next(); // All checks passed, proceed to the next middleware or controller
  } catch (error) {
    // This block catches errors from jwt.verify (e.g., invalid signature, expired token)
    console.error('Authentication Error:', error.message);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

// 2. This named export is correct and needed by other files.
export const isNgo = (req, res, next) => {
  // This middleware runs *after* authMiddleware, so req.user will be populated.
  if (req.user && req.user.role === 'ngo') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. NGO role required.' });
  }
};