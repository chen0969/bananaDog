<script setup lang="ts">
import { useDogSheet } from '../../composables/DogSheet';
import { Coffee } from 'lucide-vue-next';
// This component only SHOWS the dog. All loading and saving lives in DogSheet,
// so there is nothing to fetch here.
const { dog, loading, error, signedIn } = useDogSheet();
</script>

<template>
  <!-- Messages for every situation, shown one at a time -->
  <p v-if="error" class="text-red-600">{{ error }}</p>
  <p v-else-if="loading" class="text-gray-500">Loading...</p>
  <p v-else-if="!signedIn" class="text-gray-500">Please sign in to see your banana dog.</p>
  <p v-else-if="!dog" class="text-gray-500">Can't find your banana dog 😭</p>

  <!-- The dog's information -->
  <div v-else class="flex flex-row w-screen items-center justify-between pr-2 pl-2">
    <div class="basis-lg flex flex-row items-center max-w-35">
      <span class="basis-3xs z-1"><img :src="dog.bdpic" :alt="dog.bdname" class="w-full reg-text-box" :class="{ grayscale: !dog.bdalive }" /></span>
      <h2 class="relative basis-md reg-text-box text-end p-1 pr-3 right-3 z-0">{{
        dog.bdparent }}</h2>
    </div>
    <div>
      <h2 class="text-end reg-text-box p-1 flex flex-row items-center"><Coffee :size="15" />{{ dog.visittime }}</h2>
    </div>
  </div>
</template>