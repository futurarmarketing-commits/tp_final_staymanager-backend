import { User } from '../models/User.js';

export function findByEmail(email) {
  return User.findOne({ email });
}

export function findByEmailWithPassword(email) {
  return User.findOne({ email }).select('+password');
}

export function findById(id) {
  return User.findById(id);
}

export function findByValidVerificationToken(hashedToken) {
  return User.findOne({
    verificationToken: hashedToken,
    verificationTokenExpires: { $gt: new Date() },
  });
}

export function create(data) {
  return User.create(data);
}

export function updateById(id, data) {
  return User.findByIdAndUpdate(id, data, { returnDocument: 'after' });
}
