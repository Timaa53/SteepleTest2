<script setup lang="ts">
import { ref } from 'vue';
import { useMovies } from '../composables/useMovies';
import MovieCard from '../components/MovieCard.vue';
import { Search, ChevronLeft, ChevronRight } from 'lucide-vue-next';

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
  <div class="max-w-6xl mx-auto px-4 py-12">
    
    <header class="text-center mb-16">
      <RouterLink
        to="/"
        @click="resetSearch"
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

    <div class="max-w-2xl mx-auto mb-20">
      <div class="flex items-center w-full bg-white/5 border-b-2 border-white/20 transition-all duration-300 focus-within:border-white/60 focus-within:bg-white/10">
        <input 
          v-model="searchQuery" 
          @keyup.enter="onSearch"
          type="text" 
          placeholder="Titre du film..." 
          class="flex-1 bg-transparent border-none py-4 px-6 text-xl text-white placeholder-gray-500 outline-none"
        />
        <div class="h-8 w-px bg-white/20"></div>
        <input 
          v-model="searchYear" 
          @keyup.enter="onSearch"
          type="number" 
          placeholder="Année" 
          class="w-28 bg-transparent border-none py-4 px-4 text-xl text-center text-white placeholder-gray-500 outline-none"
        />
        <button 
          @click="onSearch"
          :disabled="isLoading"
          class="px-6 py-4 text-white/70 hover:text-white hover:bg-white/10 transition-colors uppercase font-bold tracking-wider disabled:opacity-50"
        >
          <span v-if="!isLoading">GO</span>
          <Search v-else class="animate-spin" :size="20" />
        </button>
      </div>
    </div>

    <main>
      <div v-if="isLoading" class="flex justify-center my-20">
        <div class="animate-pulse text-gray-500 text-2xl tracking-widest uppercase">
          Chargement...
        </div>
      </div>

      <div v-else-if="error" class="text-center text-red-400 my-20 bg-red-950/30 py-8 rounded-lg border border-red-900/50">
        <p class="text-xl">Une erreur est survenue.</p>
        <p class="text-sm opacity-70 mt-2">{{ error }}</p>
      </div>

      <div v-else-if="movies.length > 0">
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8 justify-items-center animate-fade-in">
          <MovieCard 
            v-for="movie in movies" 
            :key="movie.id" 
            :movie="movie" 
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
            Page {{ currentPage }} <span v-if="totalPages">/ {{ totalPages }}</span>
          </span>

          <button 
            @click="changePage(currentPage + 1)"
            :disabled="(totalPages && currentPage >= totalPages) || isLoading"
            class="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition text-white"
          >
            Suivant <ChevronRight :size="20" />
          </button>
        </div>
      </div>

      <div v-else-if="hasSearched && !isLoading" class="text-center text-gray-500 my-20 flex flex-col items-center gap-4">
        <p class="text-2xl">Aucun résultat pour</p>
        <p class="text-white text-3xl font-bold">"{{ searchQuery }}"</p>
      </div>
      
      <div v-else class="text-center text-gray-600 my-32 opacity-50">
        <p class="tracking-widest uppercase">Tapez le nom d'un film pour commencer</p>
      </div>
    </main>
  </div>
</template>
