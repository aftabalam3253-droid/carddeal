import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;

export const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
    })
  : new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'giftcard_db',
      password: process.env.DB_PASSWORD,
      port: parseInt(process.env.DB_PORT || '5432', 10),
    });

pool
  .connect()
  .then((client) => {
    client.release();
    console.log(
      connectionString
        ? 'PostgreSQL Cloud Database (Neon) Connected Successfully!'
        : 'PostgreSQL Local Database Connected Successfully!'
    );
  })
  .catch((err) => console.error('Database connection error:', err.stack));

export default pool;