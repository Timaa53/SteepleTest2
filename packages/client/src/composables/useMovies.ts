import { ref } from 'vue';
import { trpcClient } from '../api/trpc';
import type { inferRouterOutputs } from '@trpc/server';
import type { AppRouter } from '../../../server/src/router';

// Types
type RouterOutput = inferRouterOutputs<AppRouter>;
type MovieSearchResult = RouterOutput['movie']['search']['results'][0];
type MovieDetailResult = RouterOutput['movie']['getById'];

export function useMovies() {
  const movies = ref<MovieSearchResult[]>([]);
  const currentMovie = ref<MovieDetailResult | null>(null);
  
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const totalPages = ref(0);
  

  // Recherche films
  const searchMovies = async (query: string, page: number = 1, year?: number) => {
    if (!query.trim()) return;

    isLoading.value = true;
    error.value = null;

    try {
      const response = await trpcClient.movie.search.query({ query, page, year });
      
      movies.value = response.results;
      totalPages.value = response.totalPages;
    } catch (err: any) {
      console.error('Erreur recherche:', err);
      error.value = "Impossible de récupérer les films.";
      movies.value = [];
    } finally {
      isLoading.value = false;
    }
  };

  // Récupérer film par ID
  const getMovieById = async (id: number) => {
    isLoading.value = true;
    error.value = null;
    currentMovie.value = null; 

    try {
      const result = await trpcClient.movie.getById.query(id);
      currentMovie.value = result;
    } catch (err: any) {
      console.error('Erreur détail film:', err);
      error.value = "Impossible de charger le détail du film.";
    } finally {
      isLoading.value = false;
    }
  };

  return {
    movies,
    currentMovie,
    isLoading,
    error,
    totalPages,
    searchMovies,
    getMovieById
  };
}