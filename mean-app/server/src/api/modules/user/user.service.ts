
import User from './user.model';
import bcrypt from 'bcryptjs';
import { sendVerificationEmail } from '../../../utils/mailer';

type RegisterUserPayload = {
  name: string;
  email: string;
  password: string;
  role: string;
};

type LoginUserPayload = {
  email: string;
  password: string;
};

export async function registerUserService(payload: RegisterUserPayload) {
  const { name, email, password, role } = payload;
  if (!name || !email || !password || !role) {
    throw { status: 400, message: 'All fields are required.' };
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
  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw { status: 409, message: 'Email already registered.' };
  }
  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);
  // Create user
  const user = new User({ name, email, password: hashedPassword, role });
  await user.save();

  // Send verification email
  await sendVerificationEmail(email, name, user._id.toString());

  return { message: 'User registered successfully. Please check your email to verify your account.' };
}

// Placeholder for login logic
export async function loginUserService(payload: LoginUserPayload) {
  // To be implemented
}