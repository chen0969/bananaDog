<script lang="ts" setup>
import { ref, watch } from "vue";
import {
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerOverlay,
  DrawerPortal,
  DrawerRoot,
  DrawerTitle,
  DrawerTrigger,
} from 'reka-ui';
import { Laugh } from 'lucide-vue-next';
import { useDogSheet } from "../../composables/DogSheet";
import NavBar from '../../components/NavBar.vue';
import Dressup from './CBDDressup.vue';

// Everything about the dog comes from DogSheet (one shared copy for the whole app):
//   dog        = the saved dog (read only)
//   draft      = the outfit being edited, not saved yet
//   isDirty    = true when the draft is different from the saved outfit
//   save()     = upload the draft to Firestore, returns true when it worked
//   cancel()   = throw the draft away
// There is nothing to fetch or update here, DogSheet does all of it.
const {
  dog, draft, isDirty, loading, error, signedIn,
  isSaving, saveError, saveNotice, save, cancel,
} = useDogSheet();

// #region save dressup
// We control the drawer ourselves (v-model:open) so it only closes AFTER a successful save.
const drawerOpen = ref(false);

// Closing the drawer WITHOUT saving (X, swipe down, tap outside) throws the edits away.
// After a successful save isDirty is already false, so nothing is cancelled.
watch(drawerOpen, (open) => {
  if (!open && isDirty.value) cancel();
});

async function saveChanges() {
  // save() returns true when saving worked
  if (await save()) drawerOpen.value = false;
}
// #endregion
</script>

<template>
  <p v-if="error" class="text-red-600">{{ error }}</p>
  <p v-else-if="loading" class="text-gray-500">Loading...</p>
  <p v-else-if="!signedIn" class="text-gray-500">Please sign in to see your banana dog.</p>
  <p v-else-if="!dog" class="text-gray-500">Can't find your banana dog 😭</p>
  <!-- if data okay -->
  <div v-else class="flex flex-col items-center justify-between w-screen gap-3">
    <h2 class="text-center reg-text-box p-2 flex items-center">
      <Laugh :size="20" />{{ dog.bdpick }}
    </h2>

    <DrawerRoot v-model:open="drawerOpen">
      <DrawerTrigger class="w-50 pt-2 reg-text-drawer">
        <h1>Open Drawer</h1>
      </DrawerTrigger>
      <DrawerPortal>
        <DrawerOverlay class="DrawerOverlay fixed inset-0 z-30 bg-black/40" />
        <!-- `--bleed` is extra drawer area hanging below the viewport edge, kept
           off-screen by an equal negative margin. Pulling the drawer away from
           its edge slides the bleed into view instead of exposing the overlay,
           so the drawer stretches rather than detaching while it rubber-bands. -->
        <DrawerContent
          class="DrawerContent reg-text-drawer fixed inset-x-0 bottom-0 z-100 mx-auto flex flex-col outline-none [--bleed:48px] -mb-(--bleed) pb-[calc(env(safe-area-inset-bottom,0px)+var(--bleed))]">
          <DrawerHandle class="mx-auto" />
          <div class="p-2">
            <DrawerTitle>
              <h1 class="text-center">Edit profile</h1>
            </DrawerTitle>

            <!-- Short invisible text for screen readers (DrawerDescription is a <p>,
                 so the changing room lives in a plain <div> below instead) -->
            <DrawerDescription class="sr-only">Change what your dog is wearing.</DrawerDescription>

            <div class="mt-1 flex flex-col items-center gap-1">
              <!-- No DrawerClose here: it would close the drawer even if saving failed.
                   Disabled while saving, or when there is nothing new to save. -->
              <button
                class="text-sm text-white rounded border p-1 disabled:opacity-60"
                :disabled="isSaving || !isDirty"
                @click="saveChanges"
              >
                {{ isSaving ? 'Saving...' : 'Save changes' }}
              </button>
              <p v-if="saveError" class="text-sm text-red-400">{{ saveError }}</p>
            </div>

            <div>
              <!-- v-model hands the draft to the changing room -->
              <Dressup v-model="draft" />
            </div>
          </div>
          <NavBar />
        </DrawerContent>
      </DrawerPortal>
    </DrawerRoot>

    <!-- Shown OUTSIDE the drawer, because a successful save closes the drawer.
         For example: "You are offline. Your changes are kept on this device..." -->
    <p v-if="saveNotice" class="reg-text-box p-1 text-sm">{{ saveNotice }}</p>
  </div>
</template>

<style lang="css" scoped>
.DrawerOverlay[data-state="open"] {
  animation: drawer-overlay-in 450ms cubic-bezier(0.32, 0.72, 0, 1);
}

.DrawerOverlay[data-state="closed"] {
  animation: drawer-overlay-out 450ms cubic-bezier(0.32, 0.72, 0, 1);
}

.DrawerContent {
  /* `--drawer-swipe-movement-y` is written by DrawerContent while dragging. */
  transform: translateY(var(--drawer-swipe-movement-y, 0px));
  transition: transform 450ms cubic-bezier(0.32, 0.72, 0, 1);
  will-change: transform;
}

/* Enter/exit keyframes animate the independent `translate` property so they
   compose with the inline `transform` carrying the live drag offset. */
.DrawerContent[data-state="open"] {
  animation: drawer-slide-bottom-in 450ms cubic-bezier(0.32, 0.72, 0, 1);
}

.DrawerContent[data-state="closed"] {
  animation: drawer-slide-bottom-out 450ms cubic-bezier(0.32, 0.72, 0, 1);
}

/* Silence the transform transition during an active drag so it tracks the
   pointer in real time. */
.DrawerContent[data-swiping] {
  transition-duration: 0ms;
  user-select: none;
}

@keyframes drawer-overlay-in {
  from {
    opacity: 0;
  }
}

@keyframes drawer-overlay-out {
  to {
    opacity: 0;
  }
}

/* The bleed already sits below the viewport edge, so the drawer only has to
   travel `height - bleed` to clear it. A full 100% would overshoot by the
   bleed and make the slide look faster than it is. */
@keyframes drawer-slide-bottom-in {
  from {
    translate: 0 calc(100% - var(--bleed));
  }
}

@keyframes drawer-slide-bottom-out {
  to {
    translate: 0 calc(100% - var(--bleed));
  }
}
</style>