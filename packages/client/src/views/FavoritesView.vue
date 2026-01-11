<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { trpcClient } from '@/api/trpc';
import type { inferRouterOutputs } from '@trpc/server';
import type { AppRouter } from '../../../server/src/router';
import MovieCard from '../components/MovieCard.vue';
import { RouterLink } from 'vue-router';
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { getMovieId } from '@/utils/movie.formatters';

type RouterOutput = inferRouterOutputs<AppRouter>;
type FavoriteMovie = RouterOutput['movie']['getFavorites']['results'][0];

const favorites = ref<FavoriteMovie[]>([]);
const isLoading = ref(true);

const currentPage = ref(1);
const totalPages = ref(0);

// Fonction de chargement
const loadFavorites = async (page: number) => {
  isLoading.value = true;
  try {
    const response = await trpcClient.movie.getFavorites.query({ page });
    
    favorites.value = response.results;
    totalPages.value = response.totalPages;
    
  } catch (e) {
    console.error("Erreur chargement favoris", e);
  } finally {
    isLoading.value = false;
  }
};

// Chargement loadFavorites
onMounted(async () => {
  await loadFavorites(1);
});

// Changement de page
const changePage = async (newPage: number) => {
  if (newPage < 1 || (totalPages.value > 0 && newPage > totalPages.value) || isLoading.value)
  return;
  
  currentPage.value = newPage;

  await loadFavorites(newPage);
  
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Supp favoris réactif
const onRemoveFavorite = (movie: FavoriteMovie, isFav: boolean) => {
  if (!isFav) {
    const idToRemove = getMovieId(movie);
    favorites.value = favorites.value.filter(m => getMovieId(m) !== idToRemove);

    // Supp dernier film currentPage
    if (favorites.value.length === 0 && currentPage.value > 1) {
      changePage(currentPage.value - 1);
    }
  }
};
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-12">
    
    <header class="text-center mb-16">
      <RouterLink
        to="/"
        class="inline-block hover:scale-105 transition-transform duration-300"
      >
        <h1 class="text-4xl md:text-5xl font-bold tracking-[0.2em] uppercase text-white mb-6">
          CinéSteeple
        </h1>
      </RouterLink>
      
      <nav class="flex justify-center gap-12 text-sm font-bold tracking-[0.3em] uppercase">
        <RouterLink 
          to="/" 
          class="pb-2 border-b-2 border-transparent text-gray-500 hover:text-white transition-colors"
          active-class="!text-white !border-red-600"
        >
          Catalogue
        </RouterLink>
        
        <RouterLink 
          to="/favorites" 
          class="pb-2 border-b-2 border-transparent text-gray-500 hover:text-white transition-colors"
          active-class="!text-white !border-red-600"
        >
          Ma collection
        </RouterLink>
      </nav>
    </header>

    <main>
      <div class="mb-8 border-l-4 border-red-600 pl-4">
        <h2 class="text-2xl font-bold text-white uppercase tracking-widest">Mes Favoris</h2>
      </div>

      <div v-if="isLoading" class="flex justify-center my-20">
        <Loader2 class="animate-spin text-white" :size="40" />
      </div>

      <div v-else-if="favorites.length === 0 && currentPage === 1" class="text-center text-gray-600 my-32 animate-fade-in">
        <p class="uppercase tracking-widest mb-4">Votre collection est vide</p>
        <RouterLink to="/" class="text-white border-b border-white pb-1 hover:text-red-500 hover:border-red-500 transition">
          Ajouter des films
        </RouterLink>
      </div>

      <div v-else>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8 justify-items-center animate-fade-in">
          <MovieCard 
            v-for="movie in favorites" 
            :key="getMovieId(movie)" 
            :movie="movie" 
            @change="(newState) => onRemoveFavorite(movie, newState)"
          />
        </div>

        <div class="flex justify-center items-center gap-4 mt-16">
          <button 
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1 || isLoading"
            class="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition text-white"
          >
            <ChevronLeft :size="20" /> Précédent
          </button>

          <span class="text-gray-400 font-mono">
            Page {{ currentPage }} <span v-if="totalPages > 0">/ {{ totalPages }}</span>
          </span>

          <button 
            @click="changePage(currentPage + 1)"
            :disabled="(totalPages > 0 && currentPage >= totalPages) || isLoading"
            class="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition text-white"
          >
            Suivant <ChevronRight :size="20" />
          </button>
        </div>
      </div>
    </main>
  </div>
</template>