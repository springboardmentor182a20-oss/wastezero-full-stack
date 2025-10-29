
import User from './user.model';
import PendingVerification from './pending-verification.model';
import bcrypt from 'bcryptjs';
import { sendVerificationEmail } from '../../../utils/mailer';
import { generateVerificationToken } from '../../../utils/token';

type RegisterUserPayload = {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string; // Optional for backward compatibility
  role: string;
  
  // Optional fields
  location?: string;
  bio?: string;
  skills?: string;
  availability?: string;
  organizationName?: string;
  organizationDescription?: string;
  website?: string;
};

type LoginUserPayload = {
  email: string;
  password: string;
};

export async function registerUserService(payload: RegisterUserPayload) {
  const { 
    name, 
    email, 
    password, 
    confirmPassword,
    role,
    location,
    bio,
    skills,
    availability,
    organizationName,
    organizationDescription,
    website
  } = payload;
  
  if (!name || !email || !password || !role) {
    throw { status: 400, message: 'All required fields must be provided.' };
  }
  
  // Password confirmation validation (if provided)
  if (confirmPassword && password !== confirmPassword) {
    throw { status: 400, message: 'Passwords do not match.' };
  }
  
  // Email validation
  const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
  if (!emailRegex.test(email)) {
    throw { status: 400, message: 'Invalid email format.' };
  }
  
  // Password validation (min 8 chars, at least 1 letter and 1 number)
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
  if (!passwordRegex.test(password)) {
    throw { status: 400, message: 'Password must be at least 8 characters long and contain at least one letter and one number.' };
  }
  
  // Check if user already exists in main users collection
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw { status: 409, message: 'Email already registered.' };
  }
  
  // Check if there's already a pending verification for this email
  const existingPending = await PendingVerification.findOne({ email });
  if (existingPending) {
    // Delete the old pending verification and create a new one
    await PendingVerification.deleteOne({ email });
  }
  
  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);
  
  // Generate verification token
  const verificationToken = generateVerificationToken();
  
  // Create pending verification record (NOT actual user account yet)
  const pendingData = {
    name,
    email,
    password: hashedPassword,
    role,
    verificationToken,
    ...(location && { location }),
    ...(bio && { bio }),
    ...(skills && { skills }),
    ...(availability && { availability }),
    ...(organizationName && { organizationName }),
    ...(organizationDescription && { organizationDescription }),
    ...(website && { website })
  };
  
  const pendingVerification = new PendingVerification(pendingData);
  await pendingVerification.save();

  // Send verification email with token instead of user ID
  await sendVerificationEmail(email, name, verificationToken);

  return { 
    message: 'Registration successful! Please verify your email to activate your account. Check your inbox for the verification link.' 
  };
}

// Placeholder for login logic
export async function loginUserService(payload: LoginUserPayload) {
  // To be implemented
}