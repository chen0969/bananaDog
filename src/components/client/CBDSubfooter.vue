<script lang="ts" setup>
import { ref, watch, onMounted, onUnmounted } from "vue";
import { getAuth, onAuthStateChanged, type Unsubscribe } from 'firebase/auth';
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
import { useDogs } from "../../composables/useDogs";
import { emptyDeco } from '../../data/CDBdeco';
import NavBar from '../../components/NavBar.vue';
import Dressup from './CBDDressup.vue';

// `updateDog` is new: it writes changes to the dog's Firestore document
const { dog, loading, error, fetchDogByEmail, updateDog } = useDogs();
const searched = ref(false);
const userEmail = ref<string | null>(null);
let unsubscribe: Unsubscribe;

// #region click
const emit = defineEmits<{ touch: [] }>();
// #endregion

// #region api check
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

// #region save dressup
// We control the drawer ourselves (v-model:open) so it only closes AFTER a successful save.
const drawerOpen = ref(false);

// The "draft": what the dog is wearing in the changing room right now.
// Dressup edits it through v-model; the Save button sends it to Firestore.
const deco = ref<Record<string, number>>(emptyDeco());
const isSaving = ref(false);
const saveError = ref<string | null>(null);

// Every time the drawer opens, load the saved look into the draft.
// So closing the drawer without saving throws the changes away.
watch(drawerOpen, (open) => {
  if (open) {
    deco.value = { ...emptyDeco(), ...(dog.value?.bddeco ?? {}) };
    saveError.value = null;
  }
});

async function saveChanges() {
  if (!dog.value?.id) return;

  isSaving.value = true;
  saveError.value = null;
  try {
    // { ...deco.value } makes a plain copy, which is the safest thing to send to Firestore
    await updateDog(dog.value.id, { bddeco: { ...deco.value } });
    // Keep our local copy up to date so we don't need to fetch it again
    dog.value = { ...dog.value, bddeco: { ...deco.value } };
    drawerOpen.value = false; // close only after a successful save
  } catch (err: unknown) {
    const code = (err as { code?: string }).code;
    console.error('[Save] failed:', code, err);
    saveError.value =
      code === 'permission-denied'
        ? 'Permission denied. Please sign in and verify your email.'
        : err instanceof Error
          ? err.message
          : String(err);
  } finally {
    isSaving.value = false;
  }
}
// #endregion
</script>

<template>
  <h3 v-if="!userEmail" class="reg-text-drawer p-5 w-75">
    <NavBar />
  </h3>
  <p v-if="error" class="text-red-600">{{ error }}</p>
  <p v-else-if="loading" class="text-gray-500">Loading...</p>
  <!-- if data okay -->
  <div v-else-if="dog" class="flex flex-col items-center justify-between w-screen gap-3">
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
              <!-- No DrawerClose here: it would close the drawer even if saving failed -->
              <button
                class="text-sm text-white rounded border p-1 disabled:opacity-60"
                :disabled="isSaving"
                @click="saveChanges"
              >
                {{ isSaving ? 'Saving...' : 'Save changes' }}
              </button>
              <p v-if="saveError" class="text-sm text-red-400">{{ saveError }}</p>
            </div>

            <div>
              <!-- v-model hands the draft to the changing room -->
              <Dressup v-model="deco" />
            </div>
          </div>
          <NavBar />
        </DrawerContent>
      </DrawerPortal>
    </DrawerRoot>
  </div>
  <p v-else-if="searched" class="text-gray-500">Can't find your banana dog 😭</p>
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