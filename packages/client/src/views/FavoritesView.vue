<script setup lang="ts">
import { ref, watch } from 'vue';
import { trpcClient } from '@/api/trpc';
import type { inferRouterOutputs } from '@trpc/server';
import type { AppRouter } from '../../../server/src/router';
import MovieCard from '../components/MovieCard.vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { Loader2 } from 'lucide-vue-next';
import { getMovieId } from '@/utils/movie.formatters';
import AppPagination from '@/components/pagination/AppPagination.vue';
import AppHeader from '@/components/header/AppHeader.vue';

const route = useRoute();
const router = useRouter();

type RouterOutput = inferRouterOutputs<AppRouter>;
type FavoriteMovie = RouterOutput['movie']['getFavorites']['results'][0];

const favorites = ref<FavoriteMovie[]>([]);
const isLoading = ref(false);
const totalPages = ref(0);

const currentPage = ref(1);

// Changement de page
const changePage = (newPage: number) => {
  router.push({ 
    query: { ...route.query, page: newPage } 
  });
};

//Watcher query.page
watch(
  () => route.query.page,
  async (newPageParam) => {
    const page = Number(newPageParam) || 1;
    currentPage.value = page;
    isLoading.value = true;

    try{
      const response = await trpcClient.movie.getFavorites.query({ page });
      favorites.value = response.results;
      totalPages.value = response.totalPages;

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      console.error("Erreur chargement favoris", e);
    } finally {
      isLoading.value = false;
    }
  },{ immediate: true}
);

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
    
    <AppHeader />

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

        <AppPagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :is-loading="isLoading"
          @page-change="changePage"
        />
      </div>
    </main>
  </div>
</template>