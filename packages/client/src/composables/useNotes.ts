import { ref } from 'vue';
import { trpcClient } from '@/api/trpc';
import type { MovieInput } from '../../../server/src/interfaces/types.interface';


export function useNotes() {
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const myNote = ref<string>('');

  // Ajout/modif note perso
  const saveNote = async (movie: MovieInput) => {
    isLoading.value = true;
    error.value = null;

    try {
      await trpcClient.movie.updateNote.mutate({
        ...movie,
        noteContent: myNote.value
      });
    } catch (e) {
      console.error(e);
      error.value = "Erreur d'enregistrement";
    } finally {
      isLoading.value = false;
    }
  };

  // Get note sur un film précis
  const getNote = async (tmdbId: number) => {
    myNote.value = '';
    
    try {
      const result = await trpcClient.movie.getById.query(tmdbId);
      
      if (result) {
        myNote.value = result.personalNote || ''; 
      }
    } catch (e) {
      console.error("Erreur chargement note", e);
    }
  };

  // Supprimer une note
  const deleteNote = async (movie: MovieInput) => {
    try {
      await trpcClient.movie.updateNote.mutate({
        ...movie,
        noteContent: '' 
      });
      myNote.value = '';
    } catch (e) {
      console.error("Erreur de suppression", e);
    }
  };

  return {
    myNote,
    saveNote,
    getNote,
    deleteNote,
    isLoading,
    error
  };
}