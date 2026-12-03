<script lang="ts" setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { getAuth, onAuthStateChanged, type Unsubscribe } from 'firebase/auth';
import { useDogs } from "../../composables/useDogs";
const { dog, loading, error, fetchDogByEmail } = useDogs();
const searched = ref(false);
const userEmail = ref<string | null>(null);
let unsubscribe: Unsubscribe;

import BDdog from '../../assets/bd-dog.svg?raw';
import Dish from '../../assets/dogDeco/dish.svg';
import { CATEGORIES } from '../../data/CDBdeco'; // change if you put the file elsewhere

const emit = defineEmits<{ touch: [] }>();

// The pictures to draw on top of the dog.
// Vue recalculates this automatically whenever the dog's saved outfit changes.
const wornLayers = computed(() =>
  CATEGORIES.flatMap((cat) => {
    const item = cat.items.find((i) => i.id === (dog.value?.bddeco?.[cat.key] ?? 0));
    return item ? [{ key: cat.key, src: item.worn, alt: item.name, layer: cat.layer }] : [];
  }),
);

onMounted(() => {
  const auth = getAuth();

  // 1. 監聽登入狀態
  unsubscribe = onAuthStateChanged(auth, async (user) => {
    if (user && user.email) {
      userEmail.value = user.email;

      // 2. 取得 email 後「自動」觸發查詢
      await fetchDogByEmail(user.email);
      searched.value = true;
    } else {
      userEmail.value = null;
      dog.value = null; // 確保登出時清空資料
    }
  });
});

onUnmounted(() => {
  if (unsubscribe) {
    unsubscribe();
  }
});
</script>

<template>
    <h3 v-if="!userEmail" class="text-gray-500">Login to see your dog img!</h3>
  <p v-if="error" class="text-red-600">{{ error }}</p>
  <p v-else-if="loading" class="text-gray-500">Loading...</p>
  <!-- if works -->
  <div v-else-if="dog" class="relative isolate flex flex-col w-screen max-w-100">
    <div v-html="BDdog" class="thedog w-full z-1 cursor-pointer" @click="emit('touch')"></div>
    <img :src="Dish" alt="Dish" class="absolute w-full" />

    <!-- One image per worn item, drawn exactly on top of the dog -->
    <img
      v-for="layer in wornLayers"
      :key="layer.key"
      :src="layer.src"
      :alt="layer.alt"
      class="worn-layer pointer-events-none absolute inset-0 h-full w-full"
      :style="{ zIndex: layer.layer }"
    />
  </div>
</template>

<!-- the dog animation -->
<style lang="css" scoped>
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
   of transform-origin (for example 85%) until it lines up with the dog's feet. */
.worn-layer {
  transform-origin: 50% 100%;
  animation: dogjump 2s backwards infinite;
}
</style>