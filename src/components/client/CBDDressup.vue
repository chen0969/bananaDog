<script setup lang="ts">
import { computed } from 'vue';
import { ScrollAreaRoot, ScrollAreaViewport, ScrollAreaScrollbar, ScrollAreaThumb } from 'reka-ui';
import baseDog from '../../assets/bd-dog.svg'; // change to your dog picture path
import { CATEGORIES, emptyDeco } from '../../data/CBDdeco'; // change if you put the file elsewhere

// v-model: the PARENT owns "what the dog is wearing", this component only edits it.
// The value looks like { hat: 1, glasses: 0 } (0 = nothing, otherwise the item id).
// Because the parent holds the data, the parent's "Save changes" button can read it.
const equipped = defineModel<Record<string, number>>({ required: true });

// Is this item being worn right now?
// (`?? 0` covers a category that was added after the dog's data was saved.)
function isWorn(categoryKey: string, itemId: number): boolean {
  return (equipped.value[categoryKey] ?? 0) === itemId;
}

// Click an item: put it on. Click the same item again: take it off.
function toggleItem(categoryKey: string, itemId: number): void {
  // Build a NEW object instead of editing the old one.
  // Assigning to equipped.value tells the parent "the data changed".
  equipped.value = {
    ...equipped.value,
    [categoryKey]: isWorn(categoryKey, itemId) ? 0 : itemId,
  };
}

function takeEverythingOff(): void {
  equipped.value = emptyDeco();
}

// The pictures to draw on top of the dog.
// Vue recalculates this automatically whenever the data changes.
const wornLayers = computed(() =>
  CATEGORIES.flatMap((cat) => {
    const item = cat.items.find((i) => i.id === equipped.value[cat.key]);
    return item ? [{ key: cat.key, src: item.worn, alt: item.name, layer: cat.layer }] : [];
  }),
);
</script>

<template>
  <div class="flex flex-col items-center justify-between gap-3">
    <!-- Preview: the dog with the worn items stacked on top.
         "relative" lets the items sit exactly on the dog; "isolate" keeps their
         z-index values from fighting with other things on the page. -->
    <div class="relative isolate w-30">
      <img :src="baseDog" alt="your dog" class="block w-full bg-amber-50 rounded-[100px] relative top-5" />

      <!-- One image per worn item. inset-0 + full size = same position as the dog. -->
      <img
        v-for="layer in wornLayers"
        :key="layer.key"
        :src="layer.src"
        :alt="layer.alt"
        class="pointer-events-none absolute inset-0 h-full w-full top-5"
        :style="{ zIndex: layer.layer }"
      />
    </div>

    <button
      type="button"
      class="text-white bg-orange-800 rounded p-1 z-1"
      @click="takeEverythingOff"
    >
      <h4>Reset</h4>
    </button>

    <!-- The pickers: one row for every category in the deco data file -->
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
                  isWorn(cat.key, item.id)
                    ? 'border-yellow-500 ring-2 ring-yellow-300'
                    : 'border-gray-300'
                "
                :aria-pressed="isWorn(cat.key, item.id)"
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