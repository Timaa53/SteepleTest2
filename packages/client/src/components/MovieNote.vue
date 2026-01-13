<script setup lang="ts">
import { ref, watch } from 'vue';
import { useNotes } from '@/composables/useNotes';
import { Loader2, Save, Check, Trash2 } from 'lucide-vue-next';
import { getMovieId } from '@/utils/movie.formatters';
import type { MovieInput } from '../../../server/src/interfaces/types.interface';
import type { AppRouter } from '../../../server/src/router';
import type { inferRouterOutputs } from '@trpc/server';

type RouterOutput = inferRouterOutputs<AppRouter>;
type MovieDetail = NonNullable<RouterOutput['movie']['getById']>;

const props = defineProps<{
  movie: MovieDetail;
  initialNote?: string | null;
}>();

const { saveNote, deleteNote, myNote, isLoading } = useNotes();

const noteSaved = ref(false);

watch(() => props.initialNote, (newVal) => {
  myNote.value = newVal || '';
}, { immediate: true });

const getMoviePayload = (): MovieInput => {
  return {
    tmdbId: getMovieId(props.movie),
    title: props.movie.title,
    posterPath: props.movie.posterPath || null,
    releaseDate: props.movie.releaseDate || null,
    voteAverage: props.movie.voteAverage || 0,
    genres: props.movie.genres || [],
  };
};

const onSave = async () => {
  if (!myNote.value.trim()) return;
  noteSaved.value = false;

  const payload = getMoviePayload();
  await saveNote(payload);

  noteSaved.value = true;
  setTimeout(() => {
    noteSaved.value = false;
  }, 3000);
};

const onDelete = async () => {
  if(!confirm("Supprimer la note ?")) return;

  const payload = getMoviePayload();
  await deleteNote(payload);
  myNote.value = '';

  noteSaved.value = true;
  setTimeout(() => {
    noteSaved.value = false;
  }, 3000);
};
</script>

<template>
  <div class="pt-6 border-t border-white/10">
    <h3 class="text-lg font-bold text-gray-400 mb-4 uppercase tracking-wider flex items-center gap-2">
      Ma Note Personnelle
      <span v-if="noteSaved" class="text-green-500 text-xs normal-case flex items-center gap-1 animate-pulse">
        <Check :size="14" /> Sauvegardé
      </span>
    </h3>
    
    <div class="relative group">
      <textarea 
        v-model.trim="myNote"
        placeholder="Ma note personnelle sur ce film..."
        class="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition-all duration-300 min-h-[120px] resize-none"
      ></textarea>

      <div class="absolute bottom-4 right-4 flex items-center gap-2">
        <button 
          v-if="myNote.length > 0"
          @click="onDelete"
          :disabled="isLoading"
          class="p-2.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-500 transition-all duration-300"
          title="Supprimer ma note"
        >
          <Trash2 :size="18" />
        </button>

        <button 
          @click="onSave"
          :disabled="isLoading"
          class="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-red-900/20"
        >
          <Loader2 v-if="isLoading" class="animate-spin" :size="16" />
          <Save v-else :size="16" />
          {{ isLoading ? 'Sauvegarde...' : 'Enregistrer' }}
        </button>
      </div>
    </div>
  </div>
</template>