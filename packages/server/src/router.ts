import { z } from 'zod';
import { router, publicProcedure } from './trpc';
import { movieService } from './services/movie.service';
import { userMovies } from './db/schema';
import { eq, and, or, isNull } from 'drizzle-orm';

export const appRouter = router({
  movie: router({
    
    // Appel mergedResults
    search: publicProcedure
      .input(
        z.object({
          query: z.string().min(1),
          page: z.number().default(1),
        })
      )
      .query(async ({ input }) => {
        return await movieService.searchMovies(input.query, input.page);
      }),

    // Gestion favoris
    setFavorite: publicProcedure
      .input(
        z.object({
          tmdbId: z.number(),
          isFavorite: z.boolean(),
          title: z.string(),
          posterPath: z.string().nullable(),
          releaseDate: z.string().nullable(),
          genres: z.array(z.string()),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await ctx.db
          .insert(userMovies)
          .values({
            tmdbId: input.tmdbId,
            isFavorite: input.isFavorite,
            title: input.title,
            posterPath: input.posterPath,
            releaseDate: input.releaseDate,
            genres: input.genres,
          })
          .onConflictDoUpdate({
            target: userMovies.tmdbId,
            set: { 
              isFavorite: input.isFavorite,
              updatedAt: new Date(),
            }, 
          });
          
          // Supp ligne
          if (!input.isFavorite) {
           await ctx.db.delete(userMovies).where(
             and(
               eq(userMovies.tmdbId, input.tmdbId),
               eq(userMovies.isFavorite, false),
               or(isNull(userMovies.noteContent), eq(userMovies.noteContent, ''))
             )
           );
        }
        
        return { success: true };
      }),
      

    // Gestion note
    updateNote: publicProcedure
      .input(
        z.object({
          tmdbId: z.number(),
          noteContent: z.string(),
          title: z.string(),
          posterPath: z.string().nullable(),
          releaseDate: z.string().nullable(),
          genres: z.array(z.string()),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await ctx.db
          .insert(userMovies)
          .values({
            tmdbId: input.tmdbId,
            noteContent: input.noteContent,
            title: input.title,
            posterPath: input.posterPath,
            releaseDate: input.releaseDate,
            genres: input.genres,
          })
          .onConflictDoUpdate({
            target: userMovies.tmdbId,
            set: { 
              noteContent: input.noteContent,
              updatedAt: new Date(),
            },
          });

          // Supp ligne DB postgres
          if (input.noteContent === '') {
           await ctx.db.delete(userMovies).where(
             and(
               eq(userMovies.tmdbId, input.tmdbId),
               eq(userMovies.isFavorite, false),
               or(isNull(userMovies.noteContent), eq(userMovies.noteContent, ''))
             )
           );
        }

        return { success: true };
      }),

      // Liste favoris
      getFavorites: publicProcedure
        .input(z.object({
            page: z.number().default(1),
        }))
        .query(async ({ ctx, input }) => {
            const limit = 20;
            const offset = (input.page - 1) * limit;
            
            return await ctx.db
                .select()
                .from(userMovies)
                .where(eq(userMovies.isFavorite, true))
                .limit(limit)
                .offset(offset);
        }),
        
       // Détail film
       getById: publicProcedure
        .input(z.number())
        .query(async ({ input }) => {
            return await movieService.getMovieById(input);
        })
  }),
});

export type AppRouter = typeof appRouter;