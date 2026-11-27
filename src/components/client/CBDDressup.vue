<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from "vue";
import { getAuth, onAuthStateChanged, type Unsubscribe } from 'firebase/auth';
import { useDogs } from "../../composables/useDogs.ts";
import NavBar from '../../components/NavBar.vue';
import {
  ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport,
} from 'reka-ui'
import Dog from '../../assets/bd-dog.svg';

// #region decos
import MRhat from '../../assets/dogDeco/closet/MRhat.svg';
import MBrGlas from '../../assets/dogDeco/closet/MBrGlas.svg';
import BtnRhat from '../../assets/dogDeco/closet/BRhat.svg';
import BtnYhat from '../../assets/dogDeco/closet/BYhat.svg';
import BtnBrGlas from '../../assets/dogDeco/closet/BBrGlas.svg';
// #endregion

import { ChefHat, Glasses } from 'lucide-vue-next';
const { dog, loading, error, fetchDogByEmail } = useDogs();
const searched = ref(false);

const userEmail = ref<string | null>(null);
let unsubscribe: Unsubscribe;

// #region click
const emit = defineEmits<{ touch: [] }>();

// #endregion

// #region api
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

// #endregion
</script>

<template>
  <h3 v-if="!userEmail" class="reg-text-drawer p-5 w-75">
    <NavBar />
  </h3>
  <p v-if="error" class="text-red-600">{{ error }}</p>
  <p v-else-if="loading" class="text-gray-500">Loading...</p>
  <!-- if data okay -->
  <div v-else-if="dog" class="flex flex-col items-center justify-between gap-3">
    <div class="flex flex-col">
      <img :src="Dog" alt="the av" class="w-50">
      <img :src="MRhat" alt="red hat" class="absolute w-50">
      <img :src="MBrGlas" alt="brown glasses" class="absolute w-50">
    </div>
    <div class="w-full h-fit overflow-x-hidden overflow-y-scroll flex flex-col">
      <!-- hat -->
      <div class="flex flex-col static">
        <span class="flex flex-row reg-text-box w-fit p-1 justify-around items-center relative top-2 z-2">
          <ChefHat />
          <h2>hat</h2>
        </span>
        <ScrollAreaRoot>
          <ScrollAreaViewport class="w-full reg-text-box">
            <div class="flex w-max gap-3 p-4">
              <button class="h-10 w-10 rounded-md border bg-white p-1">
                <img :src="BtnRhat" alt="the hat">
              </button>
              <button class="h-10 w-10 rounded-md border bg-white p-1">
                <img :src="BtnYhat" alt="the hat">
              </button>
            </div>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar orientation="horizontal" class="flex h-2.5 touch-none select-none bg-black/5 p-0.5">
            <ScrollAreaThumb class="relative flex-1 rounded-full" />
          </ScrollAreaScrollbar>
        </ScrollAreaRoot>
      </div>
      <!-- glasses -->
      <div class="flex flex-col static">
        <span class="flex flex-row reg-text-box w-fit p-1 justify-around items-center relative top-2 z-2">
          <Glasses />
          <h2>Glasses</h2>
        </span>
        <ScrollAreaRoot>
          <ScrollAreaViewport class="w-full reg-text-box">
            <div class="flex w-max gap-3 p-4">
              <button class="h-10 w-10 rounded-md border bg-white p-1">
                <img :src="BtnBrGlas" alt="the hat">
              </button>
            </div>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar orientation="horizontal" class="flex h-2.5 touch-none select-none bg-black/5 p-0.5">
            <ScrollAreaThumb class="relative flex-1 rounded-full" />
          </ScrollAreaScrollbar>
        </ScrollAreaRoot>
      </div>

    </div>

  </div>
  <p v-else-if="searched" class="text-gray-500">Can't find your banana dog 😭</p>
</template>