<script lang="ts" setup>
import { ChessPawn } from "lucide-vue-next";
import BDava from "../../assets/dogDeco/ui/avatar.svg";
import { useDogSheet } from "../../composables/DogSheet";

// This uses the shared store. It does not create a separate Firestore request.
const { dogSheet, myDog } = useDogSheet();
</script>

<template>
  <h3 v-if="!dogSheet.userUid" class="text-gray-500">
    Login to see your dog level!
  </h3>

  <p v-if="dogSheet.error" class="text-red-600">
    {{ dogSheet.error }}
  </p>
  <p v-else-if="dogSheet.loading" class="text-gray-500">
    Loading...
  </p>

  <div
    v-else-if="myDog"
    class="flex flex-row w-screen items-center justify-between pr-2 pl-2"
  >
    <div class="basis-lg flex flex-row items-center max-w-35">
      <span class="basis-3xs z-1">
        <img class="w-full" :src="BDava" alt="BDava" />
      </span>
      <h2 class="relative basis-md reg-text-box text-end p-1 pr-3 right-3 z-0">
        {{ myDog.bdname }}
      </h2>
    </div>

    <div>
      <h2 class="text-end reg-text-box p-1 flex flex-row items-center">
        <ChessPawn :size="15" />{{ myDog.bdlevel }}
      </h2>
    </div>
  </div>

  <p v-else-if="dogSheet.loaded" class="text-gray-500">
    Can't find your banana dog 😭
  </p>
</template>
