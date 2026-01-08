import { db } from '../db';
import { userMovies } from '../db/schema';
import { inArray, eq, and, or, isNull, count } from 'drizzle-orm';

type MovieData = typeof userMovies.$inferInsert;

export const movieRepository = {
  
  // Liste films par IDs
  async findManyByIds(ids: number[]) {
    if (ids.length === 0) return [];
    
    return await db
      .select()
      .from(userMovies)
      .where(inArray(userMovies.tmdbId, ids));
  },

  // Film par ID
  async findOneById(tmdbId: number) {
    const result = await db
      .select()
      .from(userMovies)
      .where(eq(userMovies.tmdbId, tmdbId))
      .limit(1);
    
    return result[0] || null;
  },

  // Mutation post/patch
  async upsert(data: MovieData) {
    return await db
      .insert(userMovies)
      .values(data)
      .onConflictDoUpdate({
        target: userMovies.tmdbId,
        set: {
            isFavorite: data.isFavorite,
            noteContent: data.noteContent,
            title: data.title,
            posterPath: data.posterPath,
            releaseDate: data.releaseDate,
            voteAverage: data.voteAverage,
            genres: data.genres,
            updatedAt: new Date() 
        },
      });
  },

  // Supp ligne film
  async deleteRow(tmdbId: number) {
    return await db.delete(userMovies).where(
      and(
        eq(userMovies.tmdbId, tmdbId),
        eq(userMovies.isFavorite, false),
        or(isNull(userMovies.noteContent), eq(userMovies.noteContent, ''))
      )
    );
  },

  // Favoris
  async findFavorites(limit: number, offset: number) {
    return await db
      .select()
      .from(userMovies)
      .where(eq(userMovies.isFavorite, true))
      .limit(limit)
      .offset(offset);
  },

  async countFavorites() {
    const [result] = await db
      .select({ value: count() })
      .from(userMovies)
      .where(eq(userMovies.isFavorite, true));
    return result?.value || 0;
  }
};