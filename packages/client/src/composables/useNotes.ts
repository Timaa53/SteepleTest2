import { ref } from 'vue'
import { trpc } from '../trpc'

export function useNotes() {
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Ajout/modif note perso
  const addNote = async (tmdbId: number, content: string) => {
    isLoading.value = true
    error.value = null
    
    try {
      await trpc.addMovieNote.mutate({ tmdbId, content })
    } catch (e) {
      error.value = "Erreur d'enregistrement note"
      console.error(e)
    } finally {
      isLoading.value = false
    }
  }

  // Get note sur un film précis
  const getNote = async (tmdbId: number) => {
    try {
      return await trpc.getMovieNote.query({ tmdbId })
    } catch (e) {
      console.error("Erreur de récupération de la note", e)
      return null
    }
  }

  // Supprimer une note
  const deleteNote = async (tmdbId: number) => {
    try {
      await trpc.deleteMovieNote.mutate({ tmdbId })
    } catch (e) {
      console.error("Erreur lors de la suppression", e)
    }
  }

  return {
    addNote,
    getNote,
    deleteNote,
    isLoading,
    error
  }
}