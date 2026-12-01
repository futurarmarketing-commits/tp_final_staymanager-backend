import bcrypt from 'bcrypt';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import * as userRepository from '../repositories/userRepository.js';
import { sendVerificationEmail } from './emailService.js';
import { AppError } from '../utils/AppError.js';

const SALT_ROUNDS = 10;
const VERIFICATION_TOKEN_HOURS = 24;

// En la base se guarda el hash del token y no el token en sí:
// si alguien accediera a la base, no podría usarlo para verificar cuentas.
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function toPublicUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

export async function register({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await userRepository.findByEmail(normalizedEmail);

  if (existingUser && existingUser.isVerified) {
    throw new AppError('Ya existe una cuenta registrada con ese email', 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const verificationToken = crypto.randomBytes(32).toString('hex');

  const userData = {
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    verificationToken: hashToken(verificationToken),
    verificationTokenExpires: new Date(Date.now() + VERIFICATION_TOKEN_HOURS * 60 * 60 * 1000),
  };

  // Si la cuenta existe pero nunca se verificó (por ejemplo, porque venció el enlace),
  // se actualizan sus datos y se envía un enlace nuevo.
  const user = existingUser
    ? await userRepository.updateById(existingUser._id, userData)
    : await userRepository.create(userData);

  try {
    await sendVerificationEmail(user, verificationToken);
  } catch (error) {
    console.error('Error al enviar el email de verificación:', error.message);
    throw new AppError('No se pudo enviar el email de verificación. Intentá registrarte nuevamente.', 502);
  }
}

export async function verifyEmail(token) {
  const user = await userRepository.findByValidVerificationToken(hashToken(token));

  if (!user) {
    throw new AppError('El enlace de verificación es inválido o ya expiró', 400);
  }

  await userRepository.updateById(user._id, {
    isVerified: true,
    $unset: { verificationToken: 1, verificationTokenExpires: 1 },
  });
}

export async function login({ email, password }) {
  const user = await userRepository.findByEmailWithPassword(email.trim().toLowerCase());

  // Mismo mensaje para email inexistente y contraseña incorrecta,
  // así no se revela qué emails están registrados.
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError('Email o contraseña incorrectos', 401);
  }

  if (!user.isVerified) {
    throw new AppError('Tenés que verificar tu email antes de iniciar sesión', 403);
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

  return { token, user: toPublicUser(user) };
}

export async function getProfile(userId) {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new AppError('Usuario no encontrado', 404);
  }

  return toPublicUser(user);
}
