<script setup lang="ts">
import { ref } from 'vue'
import {
  DialogClose, DialogContent, DialogDescription, DialogOverlay,
  DialogPortal, DialogRoot, DialogTitle, DialogTrigger,
} from 'reka-ui'

defineProps<{ title: string; description: string }>()

const open = ref(false)
const y = ref(0) // 目前拖曳的位移 (px)
const progress = ref(1) // 背景遮罩濃度 0~1
const dragging = ref(false)

let startY = 0
let lastY = 0
let lastTime = 0
let velocity = 0 // px/ms，正值代表往下
let height = 1

function setOpen(value: boolean) {
  if (value) {
    y.value = 0
    progress.value = 1
    dragging.value = false
  }
  open.value = value
}

function onDown(e: PointerEvent) {
  // 只接受主要按鍵；按到按鈕時不要啟動拖曳
  if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return
  const area = e.currentTarget as HTMLElement
  area.setPointerCapture(e.pointerId)
  height = (area.parentElement as HTMLElement).offsetHeight
  startY = lastY = e.clientY
  lastTime = e.timeStamp
  velocity = 0
  dragging.value = true
}

function onMove(e: PointerEvent) {
  if (!dragging.value) return
  const dy = e.clientY - startY
  // 往上拉時給阻力 (橡皮筋效果)
  y.value = dy > 0 ? dy : -Math.sqrt(-dy) * 2
  progress.value = 1 - Math.max(y.value, 0) / height
  const dt = e.timeStamp - lastTime
  if (dt > 0) velocity = (e.clientY - lastY) / dt
  lastY = e.clientY
  lastTime = e.timeStamp
}

function onUp(e: PointerEvent) {
  if (!dragging.value) return
  dragging.value = false
  const flicked = velocity > 0.5 && e.timeStamp - lastTime < 100
  const draggedFar = y.value > height * 0.3 && velocity >= 0
  if (e.type === 'pointerup' && y.value > 0 && (flicked || draggedFar)) {
    open.value = false
  } else {
    y.value = 0
    progress.value = 1
  }
}
</script>

<template>
  <DialogRoot :open="open" @update:open="setOpen">
    <DialogTrigger as-child>
      <slot name="trigger" />
    </DialogTrigger>

    <DialogPortal>
      <DialogOverlay
        class="sheet-overlay"
        :style="{ backgroundColor: `rgb(0 0 0 / ${0.45 * progress})` }"
      />
      <DialogContent
        class="sheet"
        :class="{ 'is-dragging': dragging }"
        :style="{ transform: `translateY(${y}px)` }"
      >
        <div
          class="sheet-drag"
          @pointerdown="onDown"
          @pointermove="onMove"
          @pointerup="onUp"
          @pointercancel="onUp"
          @lostpointercapture="onUp"
        >
          <div class="sheet-handle" aria-hidden="true" />
          <div class="sheet-header">
            <DialogTitle class="sheet-title">{{ title }}</DialogTitle>
            <DialogClose class="sheet-close">完成</DialogClose>
          </div>
        </div>

        <div class="sheet-body">
          <DialogDescription class="sheet-date">{{ description }}</DialogDescription>
          <slot />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style>
.sheet-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  transition: background-color 0.3s;
}
.sheet-overlay[data-state='open'] { animation: sheet-fade-in 0.3s ease; }
.sheet-overlay[data-state='closed'] { animation: sheet-fade-out 0.3s ease forwards; }

.sheet {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 51;
  display: flex;
  flex-direction: column;
  max-width: 640px;
  height: 85dvh;
  margin: 0 auto;
  border-radius: 16px 16px 0 0;
  background: #fff;
  color: #222;
  transition: transform 0.4s cubic-bezier(0.32, 0.72, 0, 1);
}
/* 往上拉時，底部不會露出縫隙 */
.sheet::after {
  content: '';
  position: absolute;
  top: 100%;
  right: 0;
  left: 0;
  height: 100px;
  background: inherit;
}
.sheet.is-dragging { transition: none; }

/* 進出場用 translate，拖曳用 transform，兩者可以疊加 */
.sheet[data-state='open'] { animation: sheet-in 0.4s cubic-bezier(0.32, 0.72, 0, 1); }
.sheet[data-state='closed'] { animation: sheet-out 0.3s cubic-bezier(0.32, 0.72, 0, 1) forwards; }

.sheet-drag {
  padding: 8px 20px 12px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.sheet.is-dragging .sheet-drag { cursor: grabbing; }

.sheet-handle {
  width: 40px;
  height: 5px;
  margin: 0 auto 12px;
  border-radius: 99px;
  background: #ccc;
}
.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.sheet-title { margin: 0; font-size: 1.25rem; }
.sheet-date { color: #666; font-size: 0.875rem; }
.sheet-body img { max-width: 100%; height: auto; }
.sheet-close {
  flex-shrink: 0;
  border: 0;
  background: none;
  color: #0066cc;
  font-size: 1rem;
  cursor: pointer;
}
.sheet-body {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 20px calc(20px + env(safe-area-inset-bottom, 0px));
}

@keyframes sheet-in { from { translate: 0 100%; } }
@keyframes sheet-out { to { translate: 0 100%; } }
@keyframes sheet-fade-in { from { opacity: 0; } }
@keyframes sheet-fade-out { to { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .sheet, .sheet-overlay { transition: none; animation-duration: 1ms !important; }
}
</style>