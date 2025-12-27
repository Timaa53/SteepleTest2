import { router, publicProcedure } from './trpc'
import { favoriteMovies,moviesNotes } from './db/schema'
import z from "zod"
import { eq } from 'drizzle-orm'

export const appRouter = router({
  getFavorites: publicProcedure.query(async ({ ctx }) => {
    const movies = await ctx.db
      .select()
      .from(favoriteMovies)
      .leftJoin(moviesNotes,
        eq(favoriteMovies.tmdbId,
          moviesNotes.tmdbId
        )
      )
    
    return movies;
  }),

  // Gestion table FAVORIS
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
    }),

  // Gestion NOTES PERSO
  addMovieNote: publicProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        content: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await ctx.db
        .insert(moviesNotes)
        .values({
          tmdbId: input.tmdbId,
          content: input.content,
        })
        .onConflictDoUpdate({
          target: moviesNotes.tmdbId,
          set: { content: input.content },
        });
    }),

  getMovieNote: publicProcedure
    .input(z.object({
      tmdbId: z.number()
    }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.db
        .select()
        .from(moviesNotes)
        .where(eq(moviesNotes.tmdbId, input.tmdbId));
      
      return result[0] ?? null;
    }),

  deleteMovieNote: publicProcedure
    .input(z.object({
      tmdbId: z.number()
    }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.db
        .delete(moviesNotes)
        .where(eq(moviesNotes.tmdbId, input.tmdbId));
    }),
});

export type AppRouter = typeof appRouter;