import { pgTable, serial, text, integer, boolean, timestamp, index, json, real } from 'drizzle-orm/pg-core';

export const userMovies = pgTable(
  'user_movies', 
  {
    id: serial('id')
    .primaryKey(),

    tmdbId: integer('tmdb_id')
    .notNull()
    .unique(),

    title: text('title'),

    posterPath: text('poster_path'),

    releaseDate: text('release_date'),

    voteAverage: real('vote_average'),

    updatedAt: timestamp('updated_at')
    .defaultNow(),

    createdAt: timestamp('created_at')
    .defaultNow(),

    genres: json('genres').$type<string[]>().default([]),

    // Favoris
    isFavorite: boolean('is_favorite')
    .default(false)
    .notNull(),

    // Note
    noteContent: text('note_content'),
  },
  (table) => {
    return{
      tmdbIndex: index('tmdb_index')
      .on(table.tmdbId),
    };
  }
);
