<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';

const props = defineProps<{
  currentPage: number;
  totalPages: number;
  isLoading: boolean;
}>();

const emit = defineEmits<{
  (e: 'page-change', newPage: number): void
}>();

const onPageClick = (newPage: number) => {
  if (newPage < 1 || (props.totalPages > 0
    && newPage > props.totalPages)
    || props.isLoading
  ) return;

  emit('page-change', newPage);
  window.scrollTo({ top: 0, behavior: 'smooth' });
};
</script>

<template>
  <div class="flex justify-center items-center gap-4 mt-16 md:mt-20">
    
    <button 
      @click="onPageClick(currentPage - 1)"
      :disabled="currentPage <= 1 || isLoading"
      class="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 hover:border-red-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 text-white group"
    >
      <ChevronLeft :size="20" class="group-hover:-translate-x-1 transition-transform" /> 
      <span class="hidden sm:inline">Précédent</span>
    </button>

    <span class="text-gray-400 font-mono bg-black/50 px-4 py-2 rounded-lg border border-white/5">
      {{ currentPage }} <span v-if="totalPages > 0" class="text-gray-600">/ {{ totalPages }}</span>
    </span>

    <button 
      @click="onPageClick(currentPage + 1)"
      :disabled="(totalPages > 0 && currentPage >= totalPages) || isLoading"
      class="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 hover:border-red-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 text-white group"
    >
      <span class="hidden sm:inline">Suivant</span>
      <ChevronRight :size="20" class="group-hover:translate-x-1 transition-transform" />
    </button>
    
  </div>
</template>