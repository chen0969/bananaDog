<script setup lang="ts">
import { computed } from 'vue';
import { useDogSheet } from '../../composables/DogSheet';
import BDdog from '../../assets/bd-dog.svg?raw';
import Avatar from '../../assets/dogDeco/ui/avatar.svg';
import { CATEGORIES } from '../../data/CBDdeco'; // change if you put the file elsewhere
// This component only SHOWS the dog. All loading and saving lives in DogSheet,
// so there is nothing to fetch here.
const { dog, loading, error, signedIn } = useDogSheet();

const wornLayers = computed(() =>
  CATEGORIES.flatMap((cat) => {
    const itemId = dog.value?.bddeco?.[cat.key] ?? 0; // 0 = nothing worn in this category
    const item = cat.items.find((i) => i.id === itemId);
    return item ? [{ key: cat.key, src: item.worn, alt: item.name, layer: cat.layer }] : [];
  }),
);

</script>
<template>
  <!-- Messages for every situation, shown one at a time -->
  <p v-if="error" class="text-red-600">{{ error }}</p>
  <p v-else-if="loading" class="text-gray-500">Loading...</p>
  <div v-else-if="!signedIn" class="reg-text-box-dark flex flex-col items-center justify-center gap-2 p-2">
    <h1>Please sign in to see your banana dog.</h1>
    <img :src="Avatar" alt="Avatar" class="w-20 h-20" />
    <RouterLink to="/Login" class="reg-text-box-dark p-3 flex h-full flex-1 flex-col items-center justify-center gap-1"
      active-class="text-blue-600">
      <Banana :size="22" />
      <h2 class="text-md special">See your dog now!</h2>
    </RouterLink>
  </div>
  <div v-else-if="!dog" class="reg-text-box-dark flex flex-col items-center justify-center gap-2 p-2">
    <h1>Can't find your banana dog 😭</h1>
    <RouterLink to="/Login" class="reg-text-box-dark p-3 flex h-full flex-1 flex-col items-center justify-center gap-1"
      active-class="text-blue-600">
      <Banana :size="22" />
      <h2 class="text-md special">Try Again!</h2>
    </RouterLink>
  </div>
  <div v-else class="flex flex-col items-center static">
    <img :src="dog.bdpic" :alt="dog.bdparent" class="w-full " :class="{ grayscale: !dog.bdalive }" />
    <div class="absolute isolate flex flex-col w-50 right-1.5 bottom-50">
      <div v-html="BDdog" class="thedog w-full z-1 cursor-pointer"></div>

      <!-- One image per worn item, drawn exactly on top of the dog.
         No "top-5" here: the dog is not moved down, so the items must not be either. -->
      <img v-for="layer in wornLayers" :key="layer.key" :src="layer.src" :alt="layer.alt"
        class="worn-layer pointer-events-none absolute inset-0 h-full w-full" :style="{ zIndex: layer.layer }" />
    </div>
  </div>
  <!-- The dog's information -->
</template>
