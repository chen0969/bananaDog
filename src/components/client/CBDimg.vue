<script setup lang="ts">
import { computed } from 'vue';
import { useDogSheet } from '../../composables/DogSheet';
import BDdog from '../../assets/bd-dog.svg?raw';
import Dish from '../../assets/dogDeco/dish.svg';
import Avatar from '../../assets/dogDeco/ui/avatar.svg';
import { CATEGORIES } from '../../data/CBDdeco'; // change if you put the file elsewhere

const { dog, loading, error, signedIn } = useDogSheet();

// touch dog function
const emit = defineEmits<{ touch: [] }>();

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
  <div v-else-if="!signedIn" class="reg-text-box-dark flex flex-col items-center justify-center gap-2 p-2 w-screen">
    <h1>Please sign in to see your banana dog.</h1>
    <img :src="Avatar" alt="Avatar" class="w-20 h-20" />
    <RouterLink to="/Login" class="reg-text-box-dark p-3 flex h-full flex-1 flex-col items-center justify-center gap-1"
      active-class="text-blue-600">
      <Banana :size="22" />
      <h2 class="text-md special">See your dog now!</h2>
    </RouterLink>
  </div>
  <div v-else-if="!dog" class="reg-text-box-dark flex flex-col items-center justify-center gap-2 p-2 w-screen">
    <h1>Can't find your banana dog 😭</h1>
    <RouterLink to="/Login" class="reg-text-box-dark p-3 flex h-full flex-1 flex-col items-center justify-center gap-1"
      active-class="text-blue-600">
      <Banana :size="22" />
      <h2 class="text-md special">Try Again!</h2>
    </RouterLink>
  </div>

  <div v-else class="relative isolate flex flex-col w-screen max-w-80">
    <div v-html="BDdog" class="thedog w-full z-1 cursor-pointer" @click="emit('touch')"></div>
    <img :src="Dish" alt="Dish" class="absolute w-full" />
    <img v-for="layer in wornLayers" :key="layer.key" :src="layer.src" :alt="layer.alt"
      class="worn-layer pointer-events-none absolute inset-0 h-full w-full" :style="{ zIndex: layer.layer }" />
  </div>
</template>

<!-- the dog animation -->
<style lang="css" scoped>
@keyframes cloudMove {
  0% {
    transform: scaleX(1);
  }

  24% {
    transform: scaleX(1);
  }

  25% {
    transform: scaleX(0.9);
  }

  75% {
    transform: scaleX(0.9);
  }

  76% {
    transform: scaleX(1);
  }

  100% {
    transform: scaleX(1);
  }
}

@keyframes dogjump {
  0% {
    transform: scaleY(1);
  }

  24% {
    transform: scaleY(1);
  }

  25% {
    transform: scaleY(0.9);
  }

  75% {
    transform: scaleY(0.9);
  }

  76% {
    transform: scaleY(1);
  }

  100% {
    transform: scaleY(1);
  }
}

:deep(#dog) {
  transform-origin: bottom center;
  animation: dogjump 2s backwards infinite;
}

/* The worn items squash together with the dog, using the same animation.
   If the hat drifts away from the head while it animates, tune the second value
   of transform-origin (for example 85%). Delete this block if you do not want it. */
.worn-layer {
  transform-origin: 50% 100%;
  animation: dogjump 2s backwards infinite;
}
</style>