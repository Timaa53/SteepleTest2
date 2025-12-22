import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const urlDBPostgres = process.env.DATABASE_URL!;

const client = postgres(urlDBPostgres);

export const db = drizzle(client, { schema });