<script setup lang="ts">
import { reactive, computed } from 'vue';
import { ScrollAreaRoot, ScrollAreaViewport, ScrollAreaScrollbar, ScrollAreaThumb } from 'reka-ui';
import baseDog from '../../assets/bd-dog.svg'; // change to your dog picture path
import { CATEGORIES } from '../../data/CDBdeco'; // change if you put the file elsewhere

// What the dog is wearing right now: one number per category.
// 0 = nothing, otherwise the id of the item, for example { hat: 1, glasses: 0 }
// (This is the same shape you could later save to Firestore.)
const equipped = reactive<Record<string, number>>(
  Object.fromEntries(CATEGORIES.map((cat) => [cat.key, 0])),
);

// Click an item: put it on. Click the same item again: take it off.
function toggleItem(categoryKey: string, itemId: number): void {
  equipped[categoryKey] = equipped[categoryKey] === itemId ? 0 : itemId;
}

function takeEverythingOff(): void {
  for (const cat of CATEGORIES) equipped[cat.key] = 0;
}

// The pictures to draw on top of the dog.
// Vue recalculates this automatically whenever `equipped` changes.
const wornLayers = computed(() =>
  CATEGORIES.flatMap((cat) => {
    const item = cat.items.find((i) => i.id === equipped[cat.key]);
    return item ? [{ key: cat.key, src: item.worn, alt: item.name, layer: cat.layer }] : [];
  }),
);
</script>

<template>
  <div class="flex flex-col items-center justify-between gap-3">
    <!-- Preview: the dog with the worn items stacked on top.
         "relative" lets the items sit exactly on the dog; "isolate" keeps their
         z-index values from fighting with other things on the page. -->
    <div class="relative isolate w-50">
      <img :src="baseDog" alt="your dog" class="block w-full" />

      <!-- One image per worn item. inset-0 + full size = same position as the dog. -->
      <img
        v-for="layer in wornLayers"
        :key="layer.key"
        :src="layer.src"
        :alt="layer.alt"
        class="pointer-events-none absolute inset-0 h-full w-full"
        :style="{ zIndex: layer.layer }"
      />
    </div>

    <button
      type="button"
      class="rounded-md border border-gray-300 bg-white px-3 py-1 text-sm hover:bg-gray-50"
      @click="takeEverythingOff"
    >
      Take everything off
    </button>

    <!-- The pickers: one row for every category in decorations.ts -->
    <div class="flex h-fit w-full flex-col overflow-x-hidden overflow-y-scroll">
      <div v-for="cat in CATEGORIES" :key="cat.key" class="static flex flex-col">
        <span class="reg-text-box relative top-2 z-2 flex w-fit flex-row items-center justify-around p-1">
          <component :is="cat.icon" />
          <h2>{{ cat.label }}</h2>
        </span>

        <ScrollAreaRoot>
          <ScrollAreaViewport class="reg-text-box w-full">
            <div class="flex w-max gap-3 p-4">
              <!-- One button for every item in this category -->
              <button
                v-for="item in cat.items"
                :key="item.id"
                type="button"
                class="h-10 w-10 rounded-md border bg-white p-1"
                :class="
                  equipped[cat.key] === item.id
                    ? 'border-yellow-500 ring-2 ring-yellow-300'
                    : 'border-gray-300'
                "
                :aria-pressed="equipped[cat.key] === item.id"
                :title="item.name"
                @click="toggleItem(cat.key, item.id)"
              >
                <img :src="item.thumb" :alt="item.name" />
              </button>
            </div>
          </ScrollAreaViewport>

          <ScrollAreaScrollbar
            orientation="horizontal"
            class="flex h-2.5 touch-none select-none bg-black/5 p-0.5"
          >
            <ScrollAreaThumb class="relative flex-1 rounded-full" />
          </ScrollAreaScrollbar>
        </ScrollAreaRoot>
      </div>
    </div>
  </div>
</template>