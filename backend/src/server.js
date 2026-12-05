import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { assertEnv, env } from './config/env.js';
import { connectDB } from './config/db.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.js';
import { uploadsRoot } from './utils/helpers.js';

assertEnv();

const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));


const isLocalOrigin = (origin) =>
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

const isNetworkOrigin = (origin) =>
    /^https?:\/\/10\.72\.11\.47:5174$/.test(origin);

app.use(cors({
    origin(origin, callback) {
        if (
            !origin ||
            env.clientOrigins.includes(origin) ||
            (process.env.NODE_ENV !== 'production' &&
                (isLocalOrigin(origin) || isNetworkOrigin(origin)))
        ) {
            callback(null, true);
        } else {
            callback(new Error(`CORS blocked origin: ${origin}`));
        }
    },
}));

app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.use('/uploads', express.static(uploadsRoot, { maxAge: '7d' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

connectDB()
  .then(() => app.listen(env.port, () => console.log(`Lily Heaven API running on http://localhost:${env.port}`)))
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
