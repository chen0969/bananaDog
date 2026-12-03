<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from "vue";
import { getAuth, onAuthStateChanged, type Unsubscribe } from 'firebase/auth';
import { useDogs } from "../../composables/useDogs";
import BDdog from '../../assets/bd-dog.svg?raw';
import Dish from '../../assets/dogDeco/dish.svg';
const { dog, loading, error, fetchDogByEmail } = useDogs();
const searched = ref(false);

const userEmail = ref<string | null>(null);
let unsubscribe: Unsubscribe;

// #region click
const emit = defineEmits<{ touch: [] }>();

// #endregion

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
  <h3 v-if="!userEmail" class="text-gray-500">Login to see your dog photo!</h3>
  <p v-if="error" class="text-red-600">{{ error }}</p>
  <p v-else-if="loading" class="text-gray-500">Loading...</p>
  <div v-else-if="dog" class="relative flex flex-col">
    <!-- <img :src="BDdog" alt="BDdog" class="w-full z-1" @click="emit('touch')" /> -->
    <div v-html="BDdog" class="thedog w-screen max-w-100 z-1 cursor-pointer" @click="emit('touch')"></div>
    <img :src="Dish" alt="Dish" class="absolute w-full" />
  </div>
  <p v-else-if="searched" class="text-gray-500">Can't find your banana dog 😭</p>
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
</style>