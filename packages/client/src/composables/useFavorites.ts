import { ref } from 'vue';
import { trpcClient } from '../api/trpc';
import type { inferRouterOutputs } from '@trpc/server';
import type { AppRouter } from '../../../server/src/router';
import type { MovieInput } from '../../../server/src/interfaces/types.interface';

type RouterOutput = inferRouterOutputs<AppRouter>;
type MovieFavorite = RouterOutput['movie']['getFavorites']['results'][0];

export function useFavorites() {
  const favorites = ref<MovieFavorite[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Liste favoris
  const getFavorites = async (page: number = 1) => {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await trpcClient.movie.getFavorites.query({ page });
      favorites.value = result.results;
    } catch (err: any) {
      console.error('Erreur chargement favoris:', err);
      error.value = "Impossible de charger les favoris.";
    } finally {
      isLoading.value = false;
    }
  };

  // Ajout/Suppression favori
  const setFavorite = async (movie: MovieInput, isFavorite: boolean) => {
    try {
      await trpcClient.movie.setFavorite.mutate({
        ...movie,
        isFavorite,
      });
      return true;
    } catch (err) {
      console.error('Erreur setFavorite:', err);
      throw err;
    }
  };

  return {
    favorites,
    isLoading,
    error,
    getFavorites,
    setFavorite
  };
}