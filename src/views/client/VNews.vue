<script setup lang="ts">
import Subfooter from '../../components/REGSubfooter.vue'
import NewsLetter from '../../components/NewsLetter.vue'
</script>

<template>
  <div class="flex flex-col items-center justify-between">
    <!-- name and level -->
    <section>
      <h1 class="text-2xl font-bold text-center">Dog News</h1>
    </section>

    <!-- photo and basic info section -->
    <section>
      <div class="flex flex-col w-full">
        <NewsLetter />
      </div>
    </section>

    <!-- sub footer -->
    <section class="flex flex-col justify-end items-center">
      <Subfooter />
    </section>
  </div>
</template>