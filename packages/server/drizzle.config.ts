import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  // 1. Où est ton "plan" (le schéma des tables)
  schema: './src/db/schema.ts',
  
  // 2. Où stocker l'historique des changements (migrations)
  out: './drizzle',
  
  // 3. Le langage de la base de données
  dialect: 'postgresql',
  
  // 4. Les accès au chantier (ta base Docker)
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});