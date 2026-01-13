import { ref } from 'vue';
import { trpcClient } from '@/api/trpc';

// On définit un type minimal pour le film (basé sur ton MovieWriteSchema serveur)
interface MovieInput {
  tmdbId: number;
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
  voteAverage: number;
  genres: string[];
}

export function useNotes() {
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const myNote = ref<string>('');

  // Enregistrer note
  // ⚠️ Changement : On doit passer l'objet movie complet, pas juste l'ID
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

  // Charger note
  const fetchNote = async (tmdbId: number) => {
    myNote.value = '';
    
    try {
      const result = await trpcClient.movie.getById.query(tmdbId);
      
      if (result) {
        myNote.value = result.personalNote || result.personalNote || ''; 
      }
    } catch (e) {
      console.error("Erreur chargement note", e);
    }
  };

  // Supprimer note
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
    fetchNote,
    deleteNote,
    isLoading,
    error
  };
}