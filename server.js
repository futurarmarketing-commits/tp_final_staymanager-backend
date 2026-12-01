import 'dotenv/config';
import app from './src/app.js';
import { connectDB } from './src/config/db.js';

const requiredVariables = [
  'MONGODB_URI',
  'JWT_SECRET',
  'CORS_ORIGIN',
  'FRONTEND_URL',
  'EMAIL_HOST',
  'EMAIL_PORT',
  'EMAIL_USER',
  'EMAIL_PASS',
  'EMAIL_FROM',
];

const missingVariables = requiredVariables.filter((name) => !process.env[name]);

if (missingVariables.length > 0) {
  console.error(`Faltan variables de entorno: ${missingVariables.join(', ')}`);
  process.exit(1);
}

const PORT = process.env.PORT || 3000;

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
  });
}

startServer();
