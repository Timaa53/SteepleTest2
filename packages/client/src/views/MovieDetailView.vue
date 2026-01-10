<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { trpcClient } from '@/api/trpc';
import type { inferRouterOutputs } from '@trpc/server';
import type { AppRouter } from '../../../server/src/router';
import type { MovieInput } from '../../../server/src/interfaces/types.interface';
import { useFavorites } from '@/composables/useFavorites';
import { Loader2, ArrowLeft, Star, Calendar, Heart, Save, Check, Trash2 } from 'lucide-vue-next';

type RouterOutput = inferRouterOutputs<AppRouter>;
type MovieDetail = RouterOutput['movie']['getById'];

const route = useRoute();
const router = useRouter();
const { setFavorite } = useFavorites();

const movie = ref<MovieDetail | null>(null);
const isLoading = ref(true);

const isFavLoading = ref(false);
const isFav = ref(false);

const noteContent = ref('');
const isNoteSaving = ref(false);
const noteSaved = ref(false);


onMounted(async () => {
  const movieId = Number(route.params.id);
  if (!movieId) return;

  try {
    const result = await trpcClient.movie.getById.query(movieId);
    movie.value = result;

    if(result) {
        isFav.value = result.isFavorite;
        noteContent.value = result.personalNote || '';
    }
  } catch (e) {
    console.error("Erreur chargement détail", e);
  } finally {
    isLoading.value = false;
  }
});

const onSetFavorite = async () => {
  if (isFavLoading.value || !movie.value) return;

  const newState = !isFav.value;
  isFav.value = newState;
  isFavLoading.value = true;

  try {
    const payload: MovieInput = {
      tmdbId: movie.value.id,
      title: movie.value.title,
      posterPath: movie.value.posterPath || null,
      releaseDate: movie.value.releaseDate || null,
      voteAverage: movie.value.voteAverage || 0,
      genres: movie.value.genres || [],
    };

    await setFavorite(payload, newState);
  } catch (error) {
    console.error(error);
    isFav.value = !newState;
  } finally {
    isFavLoading.value = false;
  }
};

// Sauvegarde note perso
const onSaveNote = async () => {
  if (isNoteSaving.value || !movie.value) return;

  isNoteSaving.value = true;
  noteSaved.value = false;

  try {
    const payload: MovieInput = {
      tmdbId: movie.value.id,
      title: movie.value.title,
      posterPath: movie.value.posterPath || null,
      releaseDate: movie.value.releaseDate || null,
      voteAverage: movie.value.voteAverage || 0,
      genres: movie.value.genres || [],
    };

    await trpcClient.movie.updateNote.mutate({
      ...payload,
      noteContent: noteContent.value,
    });

    noteSaved.value = true;
    setTimeout(() => {
      noteSaved.value = false;
    }, 3000);
  } catch (error) {
    console.error("Erreur sauvegarde note", error);
  } finally {
    isNoteSaving.value = false;
  }
};

const onDeleteNote = async () => {
  if (!confirm("Supprimer la note sur ce film ?")) return;

  noteContent.value = '';

  await onSaveNote();
};

// Génération images
const PosterUrl = (path: string | null) =>
  path 
    ? `https://image.tmdb.org/t/p/w500${path}`
    : undefined;
const backgroundPosterUrl = (path: string | null) =>
  path
    ? `https://image.tmdb.org/t/p/original${path}`
    : undefined;

// Bouton retour
const buttonBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/');
  }
};
</script>

<template>
  <div class="min-h-screen bg-[#141414] text-white">
    
    <nav class="fixed top-6 left-6 z-50">
      <button
        @click="buttonBack"
        class="flex items-center gap-2 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full hover:bg-white hover:text-black transition-all duration-300"
      >
        <ArrowLeft :size="20" />
        <span class="font-bold text-sm uppercase tracking-widest">Retour</span>
      </button>
    </nav>

    <div v-if="isLoading" class="h-screen flex items-center justify-center">
      <Loader2 class="animate-spin text-red-600" :size="50" />
    </div>

    <div v-else-if="movie" class="relative">
      
      <div class="absolute inset-0 h-[70vh] w-full">
        <img 
          v-if="movie.posterPath" 
          :src="backgroundPosterUrl(movie.posterPath)" 
          class="w-full h-full object-cover opacity-30" 
          alt="Backdrop"
        />
        <div class="absolute inset-0 bg-gradient-to-b from-transparent via-[#141414]/80 to-[#141414]"></div>
      </div>

      <div class="relative z-10 max-w-6xl mx-auto px-4 pt-[20vh] pb-20">
        <div class="flex flex-col md:flex-row gap-12 items-start">
          
          <div class="w-full md:w-[350px] shrink-0 rounded-xl overflow-hidden shadow-2xl shadow-black/80 rotate-1 hover:rotate-0 transition-transform duration-500">
            <img
              :src="PosterUrl(movie.posterPath)"
              :alt="movie.title"
              class="w-full h-auto"
            />
          </div>

          <div class="flex-1 space-y-6 animate-fade-in-up">
            <h1 class="text-4xl md:text-6xl font-black uppercase leading-tight">
              {{ movie.title }}
            </h1>

            <button 
              @click="onSetFavorite"
              :disabled="isFavLoading"
              class="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all duration-200 group shrink-0"
            >
              <Heart 
                :size="32" 
                :stroke-width="2"
                :fill="isFav ? 'currentColor' : 'none'"
                :class="isFav ? 'text-red-600' : 'text-gray-400 group-hover:text-white'"
              />
            </button>

            <div class="flex flex-wrap gap-4 text-sm font-bold tracking-widest text-gray-300 uppercase">
              <span v-if="movie.releaseDate" class="flex items-center gap-2">
                <Calendar :size="16" />
                {{ movie.releaseDate.split('-')[0] }}
              </span>
              <span v-if="movie.voteAverage" class="flex items-center gap-2 text-yellow-500">
                <Star :size="16" fill="currentColor" />
                {{ Math.round(movie.voteAverage * 10) / 10 }}/10
              </span>
            </div>

            <div class="flex flex-wrap gap-2">
              <span 
                v-for="genre in movie.genres" 
                :key="genre" 
                class="px-3 py-1 bg-white/10 rounded-md text-xs font-semibold hover:bg-red-600 transition-colors cursor-default"
              >
                {{ genre }}
              </span>
            </div>

            <div class="border-l-4 border-red-600 pl-6 py-2">
              <h3 class="text-lg font-bold text-gray-400 mb-2 uppercase tracking-wider">Résumé</h3>
              <p class="text-lg leading-relaxed text-gray-100">
                {{ movie.overview || "Aucun résumé disponible pour ce film." }}
              </p>
            </div>

            <div class="pt-6 border-t border-white/10">
              <h3 class="text-lg font-bold text-gray-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                Ma Note Personnelle
                <span v-if="noteSaved" class="text-green-500 text-xs normal-case flex items-center gap-1 animate-pulse">
                  <Check :size="14" /> Sauvegardé
                </span>
              </h3>
              
              <div class="relative group">
                <textarea 
                  v-model.trim="noteContent"
                  placeholder="Ma note personnelle sur ce film..."
                  class="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition-all duration-300 min-h-[120px] resize-none"
                ></textarea>

                <div class="absolute bottom-4 right-4 flex items-center gap-2">
                  <button 
                    v-if="noteContent.trim().length > 0"
                    @click="onDeleteNote"
                    :disabled="isNoteSaving"
                    class="p-2.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-500 transition-all duration-300"
                    title="Supprimer ma note"
                  >
                    <Trash2 :size="18" />
                  </button>

                  <button 
                    @click="onSaveNote"
                    :disabled="isNoteSaving"
                    class="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-red-900/20"
                  >
                    <Loader2 v-if="isNoteSaving" class="animate-spin" :size="16" />
                    <Save v-else :size="16" />
                    {{ isNoteSaving ? 'Sauvegarde...' : 'Enregistrer' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
