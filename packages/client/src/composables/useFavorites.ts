import { ref } from 'vue'
import { trpc } from '../trpc'

export function useFavorites() {
  const isLoading = ref(false)

  // Ajouter un film
  const addToFavorite = async (movie: {
    tmdbId: number;
    title: string;
    posterPath: string | null
  }) => {
    isLoading.value = true
    try {
      await trpc.addFavorite.mutate(movie)
    } catch (e) {
      console.error("Erreur ajout favori", e)
    } finally {
      isLoading.value = false
    }
  }

  // Supprimer un film
  const removeFromFavorite = async (tmdbId: number) => {
    isLoading.value = true
    try {
      await trpc.removeFavorite.mutate({ tmdbId })
    } catch (e) {
      console.error("Erreur suppression favori", e)
    } finally {
      isLoading.value = false
    }
  }

  return {
    addToFavorite,
    removeFromFavorite,
    isLoading
  }
}