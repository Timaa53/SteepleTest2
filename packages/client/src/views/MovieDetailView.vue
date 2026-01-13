<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { trpcClient } from '@/api/trpc';
import type { inferRouterOutputs } from '@trpc/server';
import type { AppRouter } from '../../../server/src/router';
import type { MovieInput } from '../../../server/src/interfaces/types.interface';
import { useFavorites } from '@/composables/useFavorites';
import MovieNote from '@/components/MovieNote.vue';
import { Loader2, ArrowLeft, Star, Calendar, Heart, Save, Check, Trash2 } from 'lucide-vue-next';
import { getPosterUrl, formatRating, getYear, getMovieId } from '@/utils/movie.formatters';

type RouterOutput = inferRouterOutputs<AppRouter>;
type MovieDetail = RouterOutput['movie']['getById'];

const route = useRoute();
const router = useRouter();

// Composables
const { setFavorite } = useFavorites();

const movie = ref<MovieDetail | null>(null);
const isLoading = ref(true);

const isFavLoading = ref(false);
const isFav = ref(false);

onMounted(async () => {
  const movieId = Number(route.params.id);
  if (!movieId) return;

  try {
    const result = await trpcClient.movie.getById.query(movieId);
    movie.value = result;

    if(result) {
        isFav.value = result.isFavorite;
    }
  } catch (e) {
    console.error("Erreur chargement détail", e);
  } finally {
    isLoading.value = false;
  }
});

// Helper pour payload movie
const getMoviePayload = (): MovieInput | null => {
  if (!movie.value) return null;
  return {
    tmdbId: getMovieId(movie.value),
    title: movie.value.title,
    posterPath: movie.value.posterPath || null,
    releaseDate: movie.value.releaseDate || null,
    voteAverage: movie.value.voteAverage || 0,
    genres: movie.value.genres || [],
  };
};

const onSetFavorite = async () => {
  if (isFavLoading.value || !movie.value) return;
  const newState = !isFav.value;
  isFav.value = newState;
  isFavLoading.value = true;

  try {
    const payload = getMoviePayload();
    if (payload) await setFavorite(payload, newState);
  } catch (error) {
    isFav.value = !newState;
  } finally {
    isFavLoading.value = false;
  }
};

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
          :src="getPosterUrl(movie.posterPath, 'original')" 
          class="w-full h-full object-cover opacity-30" 
          alt="Backdrop"
        />
        <div class="absolute inset-0 bg-gradient-to-b from-transparent via-[#141414]/80 to-[#141414]"></div>
      </div>

      <div class="relative z-10 max-w-6xl mx-auto px-4 pt-[20vh] pb-20">
        <div class="flex flex-col md:flex-row gap-12 items-start">
          
          <div class="w-full md:w-[350px] shrink-0 rounded-xl overflow-hidden shadow-2xl shadow-black/80 rotate-1 hover:rotate-0 transition-transform duration-500">
            <img
              :src="getPosterUrl(movie.posterPath, 'w500')"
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
                {{ getYear(movie.releaseDate) }}
              </span>
              <span v-if="movie.voteAverage" class="flex items-center gap-2 text-yellow-500">
                <Star :size="16" fill="currentColor" />
                {{ formatRating(movie.voteAverage) }}/10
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

            <MovieNote 
              :movie="movie" 
              :initial-note="movie.personalNote"
            />

          </div>
        </div>
      </div>
    </div>
  </div>
</template>
