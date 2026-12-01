import { transporter } from '../config/mailer.js';

// El nombre lo escribe el usuario, así que se escapa antes de meterlo en el HTML del correo.
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendVerificationEmail(user, token) {
  const verificationLink = `${process.env.FRONTEND_URL}/verify/${token}`;
  const safeName = escapeHtml(user.name);

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Verificá tu cuenta de StayManager',
    text: `Hola ${user.name}, para activar tu cuenta abrí este enlace: ${verificationLink}. El enlace vence en 24 horas.`,
    html: `
      <p>Hola ${safeName},</p>
      <p>Gracias por registrarte en StayManager. Para activar tu cuenta hacé clic en el siguiente enlace:</p>
      <p><a href="${verificationLink}">Verificar mi cuenta</a></p>
      <p>El enlace vence en 24 horas. Si no te registraste, podés ignorar este correo.</p>
    `,
  });
}
