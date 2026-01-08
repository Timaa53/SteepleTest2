import { z } from 'zod';
import { router, publicProcedure } from './trpc';
import { movieService } from './services/movie.service';

// Schema pour setFavorite et updateNote
const MovieWriteSchema = z.object({
  tmdbId: z.number(),
  title: z.string(),
  posterPath: z.string().nullable(),
  releaseDate: z.string().nullable(),
  voteAverage: z.number(), 
  genres: z.array(z.string()),
});

export const appRouter = router({
  movie: router({
    
    // Appel mergedResults
    search: publicProcedure
      .input(
        z.object({
          query: z.string().min(1),
          page: z.number().default(1),
          year: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        return await movieService.searchMovies(input.query, input.page, input.year);
      }),

    // Gestion favoris
    setFavorite: publicProcedure
      .input(
        MovieWriteSchema.extend({ isFavorite: z.boolean() })
      )
      .mutation(async ({ input }) => {
        const { isFavorite, ...movieData } = input;
        
        return await movieService.setFavorite(movieData, isFavorite);
      }),
      

    // Gestion note
    updateNote: publicProcedure
      .input(
        MovieWriteSchema.extend({ noteContent: z.string() })
      )
      .mutation(async ({ input }) => {
        const { noteContent, ...movieData } = input;

        return await movieService.updatePersonalNote(movieData, noteContent);
      }),

      // Liste favoris
      getFavorites: publicProcedure
        .input(z.object({
            page: z.number().default(1),
        }))
        .query(async ({ input }) => {
            return await movieService.getFavorites(input.page);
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