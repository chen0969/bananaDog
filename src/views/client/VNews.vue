<script setup lang="ts">
import Subfooter from '../../components/client/CPSubfooter.vue';
import { newsContent } from '../../data/NewsContent.ts';
</script>

<template>
  <div class="flex flex-col items-center justify-between">
    <!-- name and level -->
    <section>
      <h1 class="text-2xl font-bold text-center">Dog News</h1>
    </section>

    <!-- photo and basic info section -->
    <section class="aspect-square">
      <div class="static flex flex-col items-center justify-center w-full p-2">
        <ul class="news-list">
          <li v-for="item in newsContent" :key="`${item.date}-${item.thumbnail}`">
            <GestureSheet :title="item.title" :description="item.date">
              <template #trigger>
                <button type="button" class="news-item">
                  <time :datetime="item.date.replaceAll('/', '-')">{{ item.date }}</time>
                  <span>{{ item.thumbnail }}</span>
                </button>
              </template>

              <div v-html="item.content" />
            </GestureSheet>
          </li>
        </ul>
      </div>
    </section>

    <!-- sub footer -->
    <section class="flex flex-col justify-end items-center">
      <Subfooter />
    </section>
  </div>
</template>

<style scoped lang="css">
.news-list {
  display: grid;
  gap: 8px;
  max-width: 640px;
  margin: 0 auto;
  padding: 0;
  list-style: none;
}
.news-item {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 10px;
  background: #fff;
  color: #222;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.news-item time { color: #666; }
</style>