<script setup lang="ts">
import { ref, watch } from 'vue';
import { Search } from 'lucide-vue-next';

const props = defineProps<{
  initialQuery: string;
  initialYear: string;
  isLoading: boolean;
}>();

const emit = defineEmits<{
  (e: 'search', payload: { q: string; year: string }): void;
}>();

const query = ref(props.initialQuery);
const year = ref(props.initialYear);

watch(() => props.initialQuery, (newVal) => query.value = newVal);
watch(() => props.initialYear, (newVal) => year.value = newVal);

const onSubmit = () => {
  emit('search', { q: query.value, year: year.value });
};
</script>

<template>
  <div class="max-w-2xl mx-auto mb-24 shadow-2xl shadow-black/50 rounded-xl overflow-hidden backdrop-blur-md bg-black/40 border border-white/10">
    <div class="flex items-center w-full transition-all duration-300 focus-within:bg-white/5">
      <input 
        v-model="query" 
        @keyup.enter="onSubmit"
        type="text" 
        placeholder="Titre du film..." 
        class="flex-1 bg-transparent border-none py-5 px-6 text-xl text-white placeholder-gray-400 outline-none focus:placeholder-gray-200 transition-colors"
      />
      <div class="h-8 w-px bg-white/20"></div>
      <input 
        v-model="year" 
        @keyup.enter="onSubmit"
        type="number" 
        placeholder="Année" 
        class="w-32 bg-transparent border-none py-5 px-4 text-lg text-center text-white placeholder-gray-400 outline-none focus:placeholder-gray-200 transition-colors"
      />
      <button 
        @click="onSubmit"
        :disabled="isLoading"
        class="px-8 py-5 bg-red-600 hover:bg-red-700 text-white transition-colors uppercase font-bold tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span v-if="!isLoading">GO</span>
        <Search v-else class="animate-spin" :size="20" />
      </button>
    </div>
  </div>
</template>