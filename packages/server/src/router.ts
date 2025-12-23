import { router, publicProcedure } from './trpc'
import { favoriteMovies } from './db/schema';

export const appRouter = router({
  getFavorites: publicProcedure.query(async ({ ctx }) => {
    const movies = await ctx.db.select().from(favoriteMovies);
    
    return movies;
  }),
});

export type AppRouter = typeof appRouter;