import { router, publicProcedure } from './trpc'
import { favoriteMovies } from './db/schema'
import z from "zod"
import { eq } from 'drizzle-orm'

export const appRouter = router({
  getFavorites: publicProcedure.query(async ({ ctx }) => {
    const movies = await ctx.db
      .select()
      .from(favoriteMovies);
    
    return movies;
  }),

  addFavorite: publicProcedure.input(
    z.object({
      tmdbId: z.number(),
      title: z.string(),
      posterPath: z.string().nullable(),
    })
  ).mutation(async ({ ctx, input }) => {
    const addMovie = await ctx.db
      .insert(favoriteMovies)
      .values(input)
      .onConflictDoNothing();

    return addMovie;
  }),

  removeFavorite: publicProcedure
    .input(
      z.object({
        tmdbId: z.number()
      })
    ).mutation(async ({ ctx, input }) => {
      const deleteMovie = await ctx.db
        .delete(favoriteMovies)
        .where(eq(favoriteMovies.tmdbId, input.tmdbId));

      return deleteMovie;
    })
});

export type AppRouter = typeof appRouter;