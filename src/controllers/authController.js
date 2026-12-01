import * as authService from '../services/authService.js';

export async function register(req, res) {
  await authService.register(req.body);
  res.status(201).json({
    message: 'Te registraste correctamente. Revisá tu email para activar la cuenta.',
  });
}

export async function verifyEmail(req, res) {
  await authService.verifyEmail(req.params.token);
  res.json({ message: 'Tu cuenta fue verificada. Ya podés iniciar sesión.' });
}

export async function login(req, res) {
  const result = await authService.login(req.body);
  res.json(result);
}

export async function getProfile(req, res) {
  const user = await authService.getProfile(req.userId);
  res.json({ user });
}
