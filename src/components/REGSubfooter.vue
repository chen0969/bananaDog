<script setup lang="ts">
import {
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerOverlay,
  DrawerPortal,
  DrawerRoot,
  DrawerTitle,
  DrawerTrigger,
} from 'reka-ui'
import NavBar from '../components/NavBar.vue'
</script>

<template>
  <DrawerRoot>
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
            <h1 class="text-center">Other Pages</h1>
          </DrawerTitle>
          <NavBar />
        </div>
      </DrawerContent>
    </DrawerPortal>
  </DrawerRoot>
</template>

<!--
  These styles are not scoped: DrawerContent / DrawerOverlay are teleported to
  `body` by DrawerPortal, so a `scoped` block would not reach them. They drive
  the enter/exit animation and the live swipe-to-dismiss transform — behaviour
  Tailwind utility classes alone cannot express.
-->
<style>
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