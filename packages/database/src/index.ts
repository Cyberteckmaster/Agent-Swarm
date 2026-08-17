import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export { schema };

let client: ReturnType<typeof postgres> | null = null;
let db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb(databaseUrl?: string) {
  const url = databaseUrl || process.env.DATABASE_URL;
  
  if (!url) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  if (!client || !db) {
    client = postgres(url, { prepare: false });
    db = drizzle(client, { schema });
  }

  return db;
}

export async function closeDb() {
  if (client) {
    await client.end();
    client = null;
    db = null;
  }
}

export type Db = ReturnType<typeof getDb>;
