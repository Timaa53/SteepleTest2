<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Heart, Star, MessageSquareQuote } from 'lucide-vue-next';
import { useFavorites } from '../composables/useFavorites';
import type { MovieInput } from '../../../server/src/interfaces/types.interface';
import { useRouter } from 'vue-router';

const emit = defineEmits<{
  (e: 'change', isFav: boolean): void
}>();

const props = defineProps<{
  movie: any; // à typer plus tard
}>();

const router = useRouter();
const { setFavorite } = useFavorites();
const isLoading = ref(false);
const isFav = ref(props.movie.isFavorite || false);

// Synchro isFav et props
watch(() => props.movie.isFavorite, (isFavUpdated) => {
  isFav.value = isFavUpdated;
});

const hasNote = computed(() => {
  return props.movie.personalNote && props.movie.personalNote.trim().length > 0;
});

const posterUrl = computed(() => 
  props.movie.posterPath 
    ? `https://image.tmdb.org/t/p/w500${props.movie.posterPath}` 
    : null
);

const formatRating = (n: number) => Math.round(n * 10) / 10;
const getYear = (d: string) => d.split('-')[0];

const movieDetail = () => {
  const id = props.movie.tmdbId || props.movie.id;
  
  router.push({ 
    name: 'movie-detail', 
    params: { id: id } 
  });
};

const onSetFavorite = async () => {
  if (isLoading.value) return;

  const newState = !isFav.value;
  isFav.value = newState;
  isLoading.value = true;

  try {
    const payload: MovieInput = {
      tmdbId: props.movie.tmdbId || props.movie.id, 
      title: props.movie.title,
      posterPath: props.movie.posterPath,
      releaseDate: props.movie.releaseDate || null,
      voteAverage: props.movie.voteAverage || 0,
      genres: props.movie.genres || [],
    };

    await setFavorite(payload, newState);
    emit('change', newState);

  } catch (error) {
    console.error(error);
    isFav.value = !newState;
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div
  @click="movieDetail"
  class="relative w-[220px] h-[330px] bg-black overflow-hidden group/card shadow-lg shadow-black/50 transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/70">
    
    <img 
      v-if="posterUrl"
      :src="posterUrl" 
      :alt="movie.title" 
      class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
      loading="lazy"
    />
    <div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-70 group-hover/card:opacity-90 transition-opacity duration-300"></div>

    <div 
      v-if="hasNote" 
      class="absolute top-3 left-3 z-10 bg-blue-600/80 backdrop-blur-sm p-1.5 rounded-lg shadow-lg"
      title="Vous avez écrit une note sur ce film"
    >
      <MessageSquareQuote 
        :size="16" 
        class="text-white" 
        :stroke-width="2"
      />
    </div>

    <button 
      @click.stop="onSetFavorite"
      :disabled="isLoading"
      class="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/40 backdrop-blur-sm transition-all duration-200 hover:bg-black/70 hover:scale-110 disabled:opacity-50"
    >
      <Heart 
        :size="20" 
        :stroke-width="2"
        :fill="isFav ? 'currentColor' : 'none'"
        :class="isFav ? 'text-red-600' : 'text-white/80'"
      />
    </button>

    <div class="absolute bottom-0 left-0 right-0 p-4 z-10 flex flex-col gap-1">
      
      <h3 class="text-white font-bold text-lg truncate" :title="movie.title">
        {{ movie.title }}
      </h3>

      <p class="text-xs text-gray-400 truncate">
        {{ movie.genres ? movie.genres.join(', ') : '' }}
      </p>

      <div class="flex justify-between items-center text-sm text-gray-300 mt-1">
        <div v-if="movie.voteAverage" class="flex items-center gap-1">
          <Star
          :size="14"
          fill="currentColor"
          :stroke-width="0"
          class="text-yellow-500"
          />
          <span>{{ formatRating(movie.voteAverage) }}</span>
        </div>
        
        <div v-if="movie.releaseDate">
          {{ getYear(movie.releaseDate) }}
        </div>
      </div>
    </div>
  </div>
</template>