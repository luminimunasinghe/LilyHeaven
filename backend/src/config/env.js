import 'dotenv/config';

const required = ['MONGODB_URI', 'JWT_SECRET'];
export const assertEnv = () => {
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(`Missing required environment variables: ${missing.join(', ')}\nCopy .env.example to .env and fill them in.`);
    process.exit(1);
  }
};

export const env = {
  port: Number(process.env.PORT) || 5003,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
      .split(',')
      .map((s) => s.trim().replace(/\/+$/, ''))
      .filter(Boolean),
};
