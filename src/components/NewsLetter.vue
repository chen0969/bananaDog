<script setup lang="ts">

import { Minimize2 } from 'lucide-vue-next';

// #region functions
import { ref } from 'vue'
import {
  DialogClose, DialogContent, DialogDescription, DialogOverlay,
  DialogPortal, DialogRoot, DialogTitle, DialogTrigger,
} from 'reka-ui'

import { newsContent } from '../data/NewsContent'

// 每個項目獨立的開關狀態
const openMap = ref<Record<string, boolean>>({})

const y = ref(0)
const progress = ref(1)
const dragging = ref(false)

let startY = 0
let lastY = 0
let lastTime = 0
let velocity = 0
let height = 1

function getKey(item: { date: string; thumbnail: string }) {
  return `${item.date}-${item.thumbnail}`
}

function isOpen(key: string) {
  return !!openMap.value[key]
}

function setOpen(key: string, value: boolean) {
  if (value) {
    // 開啟時重置拖曳狀態
    y.value = 0
    progress.value = 1
    dragging.value = false
  }
  openMap.value[key] = value
}

function onDown(e: PointerEvent) {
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

function onUp(e: PointerEvent, key: string) {
  if (!dragging.value) return
  dragging.value = false
  const flicked = velocity > 0.5 && e.timeStamp - lastTime < 100
  const draggedFar = y.value > height * 0.3 && velocity >= 0
  if (e.type === 'pointerup' && y.value > 0 && (flicked || draggedFar)) {
    setOpen(key, false)
  } else {
    y.value = 0
    progress.value = 1
  }
}

// #endregion functions
</script>

<template>
  <ul class="flex flex-col-reverse gap-2 w-[90vw]" >
    <li
      v-for="item in newsContent"
      :key="getKey(item)"
      class="reg-text-box w-full"
    >
      <DialogRoot
        :open="isOpen(getKey(item))"
        @update:open="(v) => setOpen(getKey(item), v)"
      >
        <!-- 可點擊的列表項目 -->
        <DialogTrigger as-child>
          <button type="button" class="flex flex-col items-start gap-1 p-2 cursor-pointer text-start">
            <span class="news-date text-xs">{{ item.date }}</span>
            <h3 class="news-thumbnail">{{ item.thumbnail }}</h3>
          </button>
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
              @pointerup="(e) => onUp(e, getKey(item))"
              @pointercancel="(e) => onUp(e, getKey(item))"
              @lostpointercapture="(e) => onUp(e, getKey(item))"
            >
              <div class="sheet-handle" aria-hidden="true" />
              <div class="sheet-header">
                <DialogTitle class="sheet-title">
                  <span class="sheet-date">{{ item.date }}</span>
                  <span class="sheet-main-title">{{ item.title }}</span>
                </DialogTitle>
                <DialogClose class="sheet-close"> <Minimize2 :size="15" /></DialogClose>
              </div>
            </div>

            <div class="sheet-body">
              <DialogDescription v-html="item.content" />
              <slot />
            </div>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    </li>
  </ul>
</template>

<style lang="css" scoped>

.news-date {
  font-size: 0.8rem;
  color: #888;
}

.news-thumbnail {
  font-size: 1rem;
  font-weight: 500;
  color: #222;
}

/* ===== Sheet 樣式 ===== */
.sheet-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  transition: background-color 0.3s;
}

.sheet-overlay[data-state='open'] {
  animation: sheet-fade-in 0.3s ease;
}

.sheet-overlay[data-state='closed'] {
  animation: sheet-fade-out 0.3s ease forwards;
}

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

.sheet::after {
  content: '';
  position: absolute;
  top: 100%;
  right: 0;
  left: 0;
  height: 100px;
  background: inherit;
}

.sheet.is-dragging {
  transition: none;
}

.sheet[data-state='open'] {
  animation: sheet-in 0.4s cubic-bezier(0.32, 0.72, 0, 1);
}

.sheet[data-state='closed'] {
  animation: sheet-out 0.3s cubic-bezier(0.32, 0.72, 0, 1) forwards;
}

.sheet-drag {
  padding: 8px 20px 12px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.sheet.is-dragging .sheet-drag {
  cursor: grabbing;
}

.sheet-handle {
  width: 40px;
  height: 5px;
  margin: 0 auto 12px;
  border-radius: 99px;
  background: #ccc;
}

.sheet-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.sheet-title {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sheet-date {
  font-size: 0.85rem;
  color: #666;
  font-weight: 400;
}

.sheet-main-title {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.3;
}

.sheet-close {
  flex-shrink: 0;
  border: 0;
  background: none;
  color: #0066cc;
  font-size: 1rem;
  cursor: pointer;
  padding: 4px 0;
}

.sheet-body {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 20px calc(20px + env(safe-area-inset-bottom, 0px));
}

.sheet-body :deep(img) {
  max-width: 100%;
  height: auto;
}

@keyframes sheet-in {
  from {
    translate: 0 100%;
  }
}

@keyframes sheet-out {
  to {
    translate: 0 100%;
  }
}

@keyframes sheet-fade-in {
  from {
    opacity: 0;
  }
}

@keyframes sheet-fade-out {
  to {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sheet,
  .sheet-overlay {
    transition: none;
    animation-duration: 1ms !important;
  }
}
</style>