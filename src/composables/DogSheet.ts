import { computed, reactive } from "vue";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  type DocumentData,
} from "firebase/firestore";
import {
  onAuthStateChanged,
  type Unsubscribe,
  type User,
} from "firebase/auth";

import { auth, db } from "../firebase";

export interface Dog {
  id?: string;
  bdid: number;
  bdname: string;
  bdemail: string;
  bdpic: string;
  bdlevel: number;
  bdalive: boolean;
  bdhealthy: boolean;
  bdpick: string;
  bdparent: string;
  bdage: number;
  visittime: number;
  bddeco?: Record<string, number>;
}

const COLLECTION = "bana_dogs";
const dogsCollection = collection(db, COLLECTION);

// Keep this list consistent with your existing admin allowlist.
const ADMIN_EMAILS = new Set([
  "broccoli870523@gmail.com",
  "canadabroccoli@gmail.com",
  "sharptest@sharp.com",
  "chen0969@algonquinlive.com",
]);

interface DogSheetState {
  dogs: Dog[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
  userUid: string | null;
  userEmail: string | null;
  isAdmin: boolean;
}

/**
 * This is the one shared in-memory Dog store for the whole app.
 * Components importing/using this module all work with the same reactive data.
 */
export const dogSheet = reactive<DogSheetState>({
  dogs: [],
  loading: false,
  loaded: false,
  error: null,
  userUid: null,
  userEmail: null,
  isAdmin: false,
});

// Save a small snapshot after each successful load/save so we can detect edits.
const savedSnapshots = reactive<Record<string, string>>({});
const newDogIds = reactive(new Set<string>());

let authUnsubscribe: Unsubscribe | null = null;
let loadVersion = 0;

function isAdminUser(user: User | null): boolean {
  return !!user?.email && ADMIN_EMAILS.has(user.email.toLowerCase());
}

function sortDogs(dogs: Dog[]): Dog[] {
  return [...dogs].sort((a, b) => (a.bdid ?? 0) - (b.bdid ?? 0));
}

function toDog(id: string, data: DocumentData): Dog {
  return {
    ...(data as Omit<Dog, "id">),
    id,
  };
}

function clearSavedState(): void {
  Object.keys(savedSnapshots).forEach((id) => delete savedSnapshots[id]);
  newDogIds.clear();
}

function serializeDog(dog: Dog): string {
  const plainDog = JSON.parse(JSON.stringify(dog)) as Dog;
  delete plainDog.id;
  return JSON.stringify(plainDog);
}

function dogDataForFirestore(dog: Dog): Omit<Dog, "id"> {
  const plainDog = JSON.parse(JSON.stringify(dog)) as Dog;
  delete plainDog.id;
  return plainDog;
}

function resetDogSheet(): void {
  dogSheet.dogs = [];
  dogSheet.loading = false;
  dogSheet.loaded = false;
  dogSheet.error = null;
  dogSheet.userUid = null;
  dogSheet.userEmail = null;
  dogSheet.isAdmin = false;
  clearSavedState();
}

/** Load once for the signed-in account. Admins load all dogs; customers load their own. */
async function loadForUser(user: User | null, force = false): Promise<void> {
  if (!user) {
    loadVersion += 1; // Ignore any older request that is still in flight.
    resetDogSheet();
    return;
  }

  // Several components may call useDogSheet() at almost the same time.
  // They all share this one loading operation instead of fetching repeatedly.
  if (
    !force &&
    dogSheet.userUid === user.uid &&
    (dogSheet.loaded || dogSheet.loading)
  ) {
    return;
  }

  const requestVersion = ++loadVersion;
  const admin = isAdminUser(user);

  dogSheet.dogs = [];
  dogSheet.userUid = user.uid;
  dogSheet.userEmail = user.email;
  dogSheet.isAdmin = admin;
  dogSheet.loading = true;
  dogSheet.loaded = false;
  dogSheet.error = null;
  clearSavedState();

  try {
    let loadedDogs: Dog[];

    if (admin) {
      const snapshot = await getDocs(dogsCollection);
      loadedDogs = snapshot.docs.map((item) => toDog(item.id, item.data()));
    } else {
      const ownDogRef = doc(db, COLLECTION, user.uid);
      const snapshot = await getDoc(ownDogRef);
      loadedDogs = snapshot.exists()
        ? [toDog(snapshot.id, snapshot.data())]
        : [];
    }

    // The user may have logged out or switched accounts while the request ran.
    if (requestVersion !== loadVersion) return;

    dogSheet.dogs = sortDogs(loadedDogs);
    for (const dog of dogSheet.dogs) {
      if (dog.id) savedSnapshots[dog.id] = serializeDog(dog);
    }

    dogSheet.loaded = true;
  } catch (error) {
    if (requestVersion === loadVersion) {
      dogSheet.error = error instanceof Error ? error.message : "Could not load dog data.";
    }
  } finally {
    if (requestVersion === loadVersion) {
      dogSheet.loading = false;
    }
  }
}

/**
 * Start one auth listener for the entire app. Do not create an auth listener
 * inside every Vue component.
 */
export function initializeDogSheet(): void {
  if (authUnsubscribe) return;

  authUnsubscribe = onAuthStateChanged(auth, (user) => {
    void loadForUser(user);
  });
}

/** Manually reload from Firestore. This replaces local unsaved edits. */
export async function reloadDogSheet(): Promise<void> {
  await loadForUser(auth.currentUser, true);
}

/** The signed-in user's dog, found from the already-loaded shared data. */
export const myDog = computed<Dog | null>(() => {
  if (!dogSheet.userUid) return null;

  return (
    dogSheet.dogs.find((dog) => dog.id === dogSheet.userUid) ??
    dogSheet.dogs.find(
      (dog) => dog.bdemail?.toLowerCase() === dogSheet.userEmail?.toLowerCase(),
    ) ??
    null
  );
});

/** IDs of records that have local changes not yet saved to Firestore. */
export const dirtyDogIds = computed<string[]>(() =>
  dogSheet.dogs
    .filter((dog) => {
      if (!dog.id) return false;
      return (
        newDogIds.has(dog.id) ||
        savedSnapshots[dog.id] !== serializeDog(dog)
      );
    })
    .map((dog) => dog.id as string),
);

/**
 * Add a dog to local DogSheet only. It is not written to Firestore yet.
 * Call saveDog(id) when the user presses Save.
 */
export function addDogToSheet(newDog: Omit<Dog, "id">): string {
  const user = auth.currentUser;
  if (!user) throw new Error("User is not logged in.");

  const admin = isAdminUser(user);
  if (!admin && newDog.bdemail.trim().toLowerCase() !== user.email?.toLowerCase()) {
    throw new Error("Email does not match the logged-in user.");
  }

  // doc(collection) generates an ID locally; it does not make a Firestore write.
  const newRef = admin
    ? doc(dogsCollection)
    : doc(db, COLLECTION, user.uid);

  if (dogSheet.dogs.some((dog) => dog.id === newRef.id)) {
    throw new Error("A dog record already exists for this account.");
  }

  dogSheet.dogs.push({ ...newDog, id: newRef.id });
  dogSheet.dogs = sortDogs(dogSheet.dogs);
  newDogIds.add(newRef.id);

  return newRef.id;
}

/**
 * Save one shared DogSheet record to Firestore.
 * Existing dog records can only be saved by an admin, matching useDogs.ts.
 * A customer may save their own newly-created dog document once.
 */
export async function saveDog(id: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error("User is not logged in.");

  const dog = dogSheet.dogs.find((item) => item.id === id);
  if (!dog) throw new Error(`Dog ${id} was not found in DogSheet.`);

  const admin = isAdminUser(user);
  const isNew = newDogIds.has(id);

  if (!admin && !(isNew && id === user.uid)) {
    throw new Error("Only admins can update existing dogs.");
  }

  if (!admin && dog.bdemail.trim().toLowerCase() !== user.email?.toLowerCase()) {
    throw new Error("Email does not match the logged-in user.");
  }

  dogSheet.error = null;

  try {
    await setDoc(
      doc(db, COLLECTION, id),
      dogDataForFirestore(dog),
      { merge: !isNew },
    );

    // Only mark the record clean if the same account is still active.
    if (dogSheet.userUid === user.uid) {
      savedSnapshots[id] = serializeDog(dog);
      newDogIds.delete(id);
    }
  } catch (error) {
    dogSheet.error = error instanceof Error ? error.message : "Could not save dog data.";
    throw error;
  }
}

/** Save every locally changed record. Saves sequentially so errors are clear. */
export async function saveAllDogs(): Promise<void> {
  for (const id of [...dirtyDogIds.value]) {
    await saveDog(id);
  }
}

/** Search the already-loaded DogSheet. This does not make another Firestore read. */
export function findDogByEmail(email: string): Dog | null {
  const user = auth.currentUser;
  if (!user) throw new Error("User is not logged in.");

  const targetEmail = email.trim().toLowerCase();
  if (!isAdminUser(user) && user.email?.toLowerCase() !== targetEmail) {
    throw new Error("You can only access your own dog.");
  }

  return (
    dogSheet.dogs.find((dog) => dog.bdemail?.toLowerCase() === targetEmail) ?? null
  );
}

/** Import this composable in any component; every component shares this same store. */
export function useDogSheet() {
  initializeDogSheet();

  return {
    dogSheet,
    myDog,
    dirtyDogIds,
    addDogToSheet,
    saveDog,
    saveAllDogs,
    findDogByEmail,
    reloadDogSheet,
  };
}
