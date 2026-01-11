<script setup lang="ts">
import { RouterLink} from 'vue-router';

const emit = defineEmits<{
  (e: 'logoClick'): void
}>();
</script>

<template>
    <header class="text-center mb-16">
        <RouterLink
          to="/"
          @click="emit('logoClick')"
          class="inline-block hover:scale-105 transition-transform duration-300 group"
        >
          <h1 class="text-4xl md:text-6xl font-black tracking-tighter uppercase text-white mb-2 group-hover:text-red-600 transition-colors duration-300">
            CinéSteeple
          </h1>
        </RouterLink>

        <nav class="flex justify-center gap-12 text-sm font-bold tracking-[0.2em] uppercase mt-8">
          <RouterLink 
            to="/" 
            class="pb-2 border-b-2 border-transparent text-gray-500 hover:text-white transition-colors"
            exact-active-class="!text-white !border-red-600"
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
</template>