<script setup lang="ts">
import { ref } from 'vue';
import { useMovies } from '../composables/useMovies';
import MovieCard from '../components/MovieCard.vue';
import { Search, ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { getMovieId } from '@/utils/movie.formatters';

const { searchMovies, movies, isLoading, error, totalPages } = useMovies();

const searchQuery = ref('');
const currentPage = ref(1);
const hasSearched = ref(false);
const searchYear = ref('');

// Recherche de films
const onSearch = async () => {
  if (!searchQuery.value.trim() || isLoading.value) return;
  hasSearched.value = true;
  currentPage.value = 1;

  const yearToSend = searchYear.value ? parseInt(searchYear.value) : undefined;
  await searchMovies(searchQuery.value, 1, yearToSend);
};

// Changement de page
const changePage = async (newPage: number) => {
  if (newPage < 1 || (totalPages.value && newPage > totalPages.value) || isLoading.value)
  return;
  
  currentPage.value = newPage;

  const yearToSend = searchYear.value ? parseInt(searchYear.value) : undefined;
  await searchMovies(searchQuery.value, newPage, yearToSend);
  
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

// Reset recherche
const resetSearch = () => {
  searchQuery.value = '';
  searchYear.value = '';
  hasSearched.value = false;
  movies.value = [];
};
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
      
      <header class="text-center mb-16">
        <RouterLink
          to="/"
          @click="resetSearch"
          class="inline-block hover:scale-105 transition-transform duration-300 group"
        >
          <h1 class="text-4xl md:text-6xl font-black tracking-tighter uppercase text-white mb-2 group-hover:text-red-600 transition-colors duration-300">
            CinéSteeple
          </h1>
        </RouterLink>

        <nav class="flex justify-center gap-12 text-sm font-bold tracking-[0.2em] uppercase mt-8">
          <RouterLink 
            to="/" 
            class="pb-2 border-b-2 border-red-600 text-white"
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

          <div class="flex justify-center items-center gap-4 mt-20">
            <button 
              @click="changePage(currentPage - 1)"
              :disabled="currentPage === 1 || isLoading"
              class="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 hover:border-red-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 text-white group"
            >
              <ChevronLeft :size="20" class="group-hover:-translate-x-1 transition-transform" /> 
              <span class="hidden sm:inline">Précédent</span>
            </button>

            <span class="text-gray-400 font-mono bg-black/50 px-4 py-2 rounded-lg border border-white/5">
              {{ currentPage }} <span v-if="totalPages" class="text-gray-600">/ {{ totalPages }}</span>
            </span>

            <button 
              @click="changePage(currentPage + 1)"
              :disabled="(totalPages && currentPage >= totalPages) || isLoading"
              class="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 hover:border-red-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 text-white group"
            >
              <span class="hidden sm:inline">Suivant</span>
              <ChevronRight :size="20" class="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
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