import { pgTable, serial, text, integer, timestamp } from 'drizzle-orm/pg-core';

// table films favoris
export const favoriteMovies = pgTable(
  'favorite_movies', {
    id: serial('id')
      .primaryKey(),

    tmdbId: integer('tmdb_id')
      .notNull()
      .unique(),

    title: text('title')
      .notNull(),

    posterPath: text('poster_path'),
    
    addedAt: timestamp('added_at')
      .defaultNow()
      .notNull(),
  }
);
