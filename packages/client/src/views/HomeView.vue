<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMovies } from '../composables/useMovies';
import MovieCard from '../components/MovieCard.vue';
import { Search } from 'lucide-vue-next';
import { getMovieId } from '@/utils/movie.formatters';
import AppPagination from '@/components/pagination/AppPagination.vue';
import AppHeader from '@/components/header/AppHeader.vue';

const router = useRouter();
const route = useRoute();

const { searchMovies, movies, isLoading, error, totalPages } = useMovies();

const searchQuery = ref('');
const currentPage = ref(1);
const hasSearched = ref(false);
const searchYear = ref('');

// Recherche de films
const onSearch = async () => {
  if (!searchQuery.value.trim()) return;

  router.push({
    query: {
      q: searchQuery.value,
      year: searchYear.value || undefined,
      page: 1
    }
  });
};

// Changement de page
const changePage = async (newPage: number) => {
  router.push({
    query: {
      ...route.query,
      page: newPage
    }
  });
};

// Reset recherche
const resetSearch = () => {
  router.push({
    query: {}
  });
};

watch(
  () => route.query,
  async (newQuery) => {
    const q = (newQuery.q as string) || '';
    const year = (newQuery.year as string) || '';
    const page = Number(newQuery.page) || 1;

    searchQuery.value = q;
    searchYear.value = year;
    currentPage.value = page;

    if (q) {
      hasSearched.value = true;
      const yearNum = year ? Number(year) : undefined;

      await searchMovies(q, page, yearNum);

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      hasSearched.value = false;
      movies.value = [];
    }
  }, { immediate: true }
);
</script>

<template>
  <div class="min-h-screen relative bg-[#141414] text-white">
    
    <div v-if="!hasSearched" class="absolute inset-0 h-[80vh] overflow-hidden z-0">
      <img 
        src="/hero.jpg" 
        class="w-full h-full object-cover opacity-40 animate-fade-in"
        alt="Hero Background"
      />
      <div class="absolute inset-0 bg-gradient-to-b from-[#141414]/30 via-[#141414]/80 to-[#141414]"></div>
    </div>

    <div class="relative z-10 max-w-6xl mx-auto px-4 py-12">

      <AppHeader @logo-click="resetSearch" />

      <div class="max-w-2xl mx-auto mb-24 shadow-2xl shadow-black/50 rounded-xl overflow-hidden backdrop-blur-md bg-black/40 border border-white/10">
        <div class="flex items-center w-full transition-all duration-300 focus-within:bg-white/5">
          <input 
            v-model="searchQuery" 
            @keyup.enter="onSearch"
            type="text" 
            placeholder="Titre du film..." 
            class="flex-1 bg-transparent border-none py-5 px-6 text-xl text-white placeholder-gray-400 outline-none focus:placeholder-gray-200 transition-colors"
          />
          <div class="h-8 w-px bg-white/20"></div>
          <input 
            v-model="searchYear" 
            @keyup.enter="onSearch"
            type="number" 
            placeholder="Année" 
            class="w-24 bg-transparent border-none py-5 px-4 text-lg text-center text-white placeholder-gray-400 outline-none focus:placeholder-gray-200 transition-colors"
          />
          <button 
            @click="onSearch"
            :disabled="isLoading"
            class="px-8 py-5 bg-red-600 hover:bg-red-700 text-white transition-colors uppercase font-bold tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!isLoading">GO</span>
            <Search v-else class="animate-spin" :size="20" />
          </button>
        </div>
      </div>

      <main>
        <div v-if="isLoading" class="flex flex-col items-center justify-center my-20 gap-4">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
          <p class="text-gray-500 text-sm tracking-widest uppercase animate-pulse">Chargement...</p>
        </div>

        <div v-else-if="error" class="text-center text-red-400 my-20 bg-red-950/30 py-8 rounded-lg border border-red-900/50">
          <p class="text-xl">Une erreur est survenue.</p>
          <p class="text-sm opacity-70 mt-2">{{ error }}</p>
        </div>

        <div v-else-if="movies.length > 0">
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8 justify-items-center animate-fade-in">
            <MovieCard 
              v-for="movie in movies" 
              :key="getMovieId(movie)" 
              :movie="movie" 
            />
          </div>

          <AppPagination
            :current-page="currentPage"
            :total-pages="totalPages || 0"
            :is-loading="isLoading"
            @page-change="changePage"
          />
        </div>

        <div v-else-if="hasSearched && !isLoading" class="text-center my-32">
          <p class="text-gray-500 text-xl mb-2">Aucun résultat trouvé pour</p>
          <p class="text-white text-4xl font-bold">"{{ searchQuery }}"</p>
        </div>
        
        <div v-else class="text-center text-white-600 my-32 opacity-50">
          <p class="tracking-widest uppercase">Tapez le nom d'un film pour commencer</p>
        </div>
      </main>
    </div>
  </div>
</template>