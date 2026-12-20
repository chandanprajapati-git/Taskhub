import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const jwtOptions = {
  expiresIn: '1d',
  issuer: 'cognifyz-taskhub',
  audience: 'cognifyz-taskhub-client',
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const error = new Error('JWT_SECRET is not configured.');
    error.status = 500;
    throw error;
  }
  return secret;
}

function createToken(userId) {
  return jwt.sign({ sub: String(userId) }, getJwtSecret(), jwtOptions);
}

export function toSafeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.exists({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error('An account with this email already exists.');
    error.status = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: passwordHash,
  });

  return { token: createToken(user._id), user: toSafeUser(user) };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;

  if (!passwordMatches) {
    const error = new Error('Invalid email or password.');
    error.status = 401;
    throw error;
  }

  return { token: createToken(user._id), user: toSafeUser(user) };
}

export async function getAuthenticatedUser(userId) {
  return User.findById(userId);
}
