import { ref, computed } from 'vue';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../firebase';
import { emptyDeco } from '../data/CBDdeco';
import type { Dog } from './useDogs';

// ---------------------------------------------------------------------------
// DogSheet = the ONE place that holds the signed-in user's dog.
//
// Every component that calls useDogSheet() gets the SAME data, so they can
// never disagree with each other. Components never talk to Firestore themselves.
//
//   saved = what is stored in Firestore (read only for components)
//   draft = what the user is editing right now, not saved yet
//
// Firestore's offline cache (see firebase.ts) makes the data appear quickly on
// start-up and keeps the app usable when the connection drops.
// ---------------------------------------------------------------------------

type Deco = Record<string, number>; // e.g. { hat: 1, glasses: 0 }

const COLLECTION = 'bana_dogs';

// --- State: declared OUTSIDE the function, so it is shared by every component ---
const saved = ref<Dog | null>(null); // the dog as stored in Firestore
const draft = ref<Deco>(emptyDeco()); // the outfit being edited
const signedIn = ref<boolean>(false);
const loading = ref<boolean>(true); // true until we know who is signed in and the dog arrived
const error = ref<string | null>(null); // problem while READING the dog
const fromCache = ref<boolean>(false); // true = showing the offline copy, not the server's
const isSaving = ref<boolean>(false);
const saveError = ref<string | null>(null); // problem while SAVING
const saveNotice = ref<string | null>(null); // friendly info, for example "saved offline"

// Components read the dog through this (a computed value cannot be edited by mistake)
const dog = computed<Dog | null>(() => saved.value);

// Fill in any missing category with 0, e.g. {} becomes { hat: 0, glasses: 0 }
function normalize(d?: Deco): Deco {
  return { ...emptyDeco(), ...(d ?? {}) };
}

// Has the user changed the outfit since the last save?
const isDirty = computed<boolean>(() => {
  const a = normalize(saved.value?.bddeco);
  const b = normalize(draft.value);
  return Object.keys({ ...a, ...b }).some((key) => (a[key] ?? 0) !== (b[key] ?? 0));
});

// --- Listening to Firebase ---------------------------------------------------

let started = false;
let stopAuth: (() => void) | null = null; // stops listening to sign-in changes
let stopDog: (() => void) | null = null; // stops listening to the dog document

function startListening(): void {
  console.log('[DogSheet] startListening called, started =', started);   // for test
  if (started) return;
  started = true;

  // Runs now, and again every time someone signs in or out
  stopAuth = onAuthStateChanged(auth, (user) => {
    console.log('[DogSheet] auth state:', user?.uid ?? 'signed out');     // for test
    // Forget everything about the previous user first
    stopDog?.();
    stopDog = null;
    saved.value = null;
    draft.value = emptyDeco();
    error.value = null;
    saveError.value = null;
    saveNotice.value = null;
    fromCache.value = false;
    signedIn.value = !!user;

    if (!user) {
      loading.value = false; // signed out: nothing to load
      return;
    }

    loading.value = true;

    // Live listener on the user's own dog (the document ID is the user's uid).
    // Firestore calls this function once with the cached copy (if there is one),
    // then again whenever the server's data changes.
    stopDog = onSnapshot(
      doc(db, COLLECTION, user.uid),
      { includeMetadataChanges: true }, // so `fromCache` also updates when the server confirms
      (snap) => {
        console.log('[DogSheet] snapshot: exists =', snap.exists(), 'id =', snap.id, 'fromCache =', snap.metadata.fromCache);  // for test
        const wasEditing = isDirty.value; // check BEFORE the new data replaces the old
        saved.value = snap.exists() ? { ...(snap.data() as Dog), id: snap.id } : null;

        // If the user is in the middle of editing, do not wipe their draft.
        if (!wasEditing) draft.value = normalize(saved.value?.bddeco);

        fromCache.value = snap.metadata.fromCache;
        loading.value = false;
      },
      (e) => {
        console.error('[DogSheet] read failed:', e.code, e);
        error.value = e.message;
        loading.value = false;
      },
    );
  });
}

// While developing, Vite reloads this file when you edit it. Stop the old listeners
// first, otherwise you would end up with duplicates.
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    stopDog?.();
    stopAuth?.();
  });
}

// --- Actions ------------------------------------------------------------------

// Upload the draft to Firestore. Only the outfit (bddeco) is sent.
// Returns true when the save worked, so the caller can close a drawer, etc.
async function save(): Promise<boolean> {
  const current = saved.value;
  if (!current?.id) return false; // no dog loaded, nothing to save
  if (!isDirty.value) return true; // nothing changed

  isSaving.value = true;
  saveError.value = null;
  saveNotice.value = null;

  const newDeco: Deco = { ...draft.value }; // a plain copy is the safest thing to send

  try {
    const request = updateDoc(doc(db, COLLECTION, current.id), { bddeco: newDeco });

    if (!navigator.onLine) {
      // Offline: Firestore keeps the change on this device and uploads it later.
      // The promise only finishes after the SERVER confirms, so we must not wait for it
      // (the Save button would be stuck on "Saving..." forever).
      request.catch((e) => console.error('[DogSheet] the queued save failed later:', e));
      saveNotice.value =
        'You are offline. Your changes are kept on this device and will upload when you are back online.';
    } else {
      await request;
    }

    // Show the new outfit everywhere right away
    if (saved.value) saved.value = { ...saved.value, bddeco: newDeco };
    return true;
  } catch (err: unknown) {
    const code = (err as { code?: string }).code;
    console.error('[DogSheet] save failed:', code, err);
    saveError.value =
      code === 'permission-denied'
        ? 'Permission denied. Please sign in again.'
        : err instanceof Error
          ? err.message
          : String(err);
    return false;
  } finally {
    isSaving.value = false;
  }
}

// Throw the edits away: the draft goes back to what is saved
function cancel(): void {
  draft.value = normalize(saved.value?.bddeco);
  saveError.value = null;
  saveNotice.value = null;
}

// --- What components get ------------------------------------------------------

export function useDogSheet() {
  startListening(); // the first component that calls this starts the listener

  return {
    // read
    dog, // the saved dog (read only)
    signedIn,
    loading,
    error,
    fromCache,
    // edit
    draft, // use it with v-model, e.g. <CBDDressup v-model="draft" />
    isDirty,
    // save
    isSaving,
    saveError,
    saveNotice,
    save,
    cancel,
  };
}