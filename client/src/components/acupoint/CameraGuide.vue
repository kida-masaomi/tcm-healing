<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMediaPipe } from '@/composables/useMediaPipe'
import { getAcupointById } from '@/data/acupoints'

const route = useRoute()
const router = useRouter()
const {
  isLoaded, isRunning, isOnTarget,
  videoRef, canvasRef,
  initialize, startCamera, stopCamera, setAcupoint,
} = useMediaPipe()

const acupointId = computed(() => route.params.acupointId as string)
const acupoint = computed(() => getAcupointById(acupointId.value))

const feedback = ref('')
const feedbackType = ref<'waiting' | 'correct' | 'close'>('waiting')
const timer = ref(0)
const targetDuration = 20
const showComplete = ref(false)
const showFullImage = ref(false)
let timerInterval: number | null = null

// Set acupoint target when ID changes
watch(acupointId, (id) => setAcupoint(id), { immediate: true })

// Watch for target hit/miss
watch(isOnTarget, (hit) => {
  if (hit) {
    feedback.value = '位置正确！继续按压...'
    feedbackType.value = 'correct'
  }
})

onMounted(async () => {
  await initialize()
  setAcupoint(acupointId.value)
  await startCamera()

  timerInterval = window.setInterval(() => {
    timer.value++
    if (timer.value >= targetDuration) {
      if (timerInterval) clearInterval(timerInterval)
      timerInterval = null
      showComplete.value = true
      stopCamera()
    }
  }, 1000)

  // Poll for feedback updates
  requestAnimationFrame(checkFeedback)
})

onUnmounted(() => {
  stopCamera()
  if (timerInterval) clearInterval(timerInterval)
})

function checkFeedback() {
  if (!isRunning.value) return

  if (!isOnTarget.value) {
    const canvas = canvasRef.value
    const hasHands = canvas?.dataset.handLandmarks
      ? JSON.parse(canvas.dataset.handLandmarks).length > 0
      : false

    if (!hasHands) {
      feedback.value = '请将手部放在摄像头前'
      feedbackType.value = 'waiting'
    } else {
      feedback.value = '请将手指靠近目标位置'
      feedbackType.value = 'close'
    }
  }

  setTimeout(() => requestAnimationFrame(checkFeedback), 500)
}

const timerDisplay = computed(() => {
  const m = Math.floor(timer.value / 60)
  const s = timer.value % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
})

const progressPercent = computed(() =>
  Math.min(100, (timer.value / targetDuration) * 100)
)

function goBack() {
  router.back()
}
</script>

<template>
  <div class="camera-page">
    <header class="camera-header">
      <button class="back-btn" @click="goBack">← 返回</button>
      <h1 v-if="acupoint" class="camera-title">
        {{ acupoint.name }} · 按压指导
      </h1>
      <div class="timer-display">{{ timerDisplay }}</div>
    </header>

    <div class="camera-body">
      <!-- Camera view — mirrored -->
      <div class="camera-view">
        <!-- Top-center HUD: progress + feedback -->
        <div v-if="isLoaded" class="camera-hud">
          <div class="hud-progress">
            <div class="hud-bar-track">
              <div
                class="hud-bar-fill"
                :class="{ 'hud-active': isOnTarget }"
                :style="{ width: progressPercent + '%' }"
              />
            </div>
            <span class="hud-time">{{ timerDisplay }} / {{ targetDuration }}s</span>
          </div>
          <div :class="['hud-feedback', isOnTarget ? 'hud-fb-ok' : 'hud-fb-guide']">
            {{ isOnTarget ? '✅ 位置正确 · 继续按压' : '🎯 请将手指对准画面中的黄色标记' }}
          </div>
        </div>

        <div class="mirror-wrapper">
          <video ref="videoRef" class="camera-video" playsinline autoplay />
          <canvas ref="canvasRef" class="camera-canvas" />
        </div>
        <div v-if="!isLoaded" class="loading-overlay">
          <p>正在加载视觉模型...</p>
        </div>
      </div>

      <!-- Sidebar reference panel -->
      <div class="feedback-panel">
        <div v-if="acupoint" class="reference-card">
          <h3>穴位参考</h3>
          <!-- Reference image — click to enlarge -->
          <div
            v-if="acupoint.image"
            class="ref-image-frame"
            @click="showFullImage = true"
            title="点击查看大图"
          >
            <img
              :src="acupoint.image"
              :alt="acupoint.name + '穴位参考图'"
              class="ref-image"
              @error="($event.target as HTMLImageElement).style.display='none'"
            />
            <span class="ref-zoom-hint">点击放大</span>
          </div>
          <p v-else class="ref-no-image">暂无穴位图示，请参照文字描述</p>
          <p class="ref-name">{{ acupoint.name }}（{{ acupoint.meridian }}）</p>
          <p class="ref-loc">{{ acupoint.location }}</p>
          <p class="ref-method">{{ acupoint.massageMethod }}</p>
          <p class="ref-duration">建议：{{ acupoint.duration }}</p>
          <div v-if="acupoint.detection" class="ref-detection">
            {{ acupoint.detection.description }}
          </div>
        </div>

        <button class="done-btn" @click="goBack">结束练习</button>
      </div>
    </div>

    <!-- Completion overlay -->
    <transition name="popup">
      <div v-if="showComplete" class="complete-overlay" @click="goBack">
        <div class="complete-card" @click.stop>
          <div class="complete-icon">&#9745;</div>
          <h2 class="complete-title">按压完成</h2>
          <p v-if="acupoint" class="complete-detail">
            {{ acupoint.name }} · {{ targetDuration }} 秒穴位按摩
          </p>
          <p class="complete-sub">每日坚持，气机自畅</p>
          <button class="complete-btn" @click="goBack">返回</button>
        </div>
      </div>
    </transition>

    <!-- Fullscreen image viewer -->
    <transition name="popup">
      <div v-if="showFullImage && acupoint?.image" class="image-overlay" @click="showFullImage = false">
        <button class="image-close" @click="showFullImage = false">✕</button>
        <img
          :src="acupoint.image"
          :alt="acupoint.name + '穴位参考图'"
          class="image-full"
          @click.stop
        />
        <p class="image-caption">{{ acupoint.name }} · 穴位参考图</p>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.camera-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #1a1a1a;
}

.camera-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md) var(--space-lg);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  flex-shrink: 0;
}

.back-btn {
  color: white;
  font-size: 0.9rem;
  padding: 4px 12px;
  border-radius: var(--radius-sm);
  transition: background var(--transition-fast);
}
.back-btn:hover { background: rgba(255, 255, 255, 0.1); }

.camera-title {
  font-family: var(--font-display);
  font-size: 1.1rem;
  letter-spacing: 2px;
}

.timer-display {
  font-family: var(--font-mono);
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--color-gold-light);
}

.camera-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.camera-view {
  flex: 2;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
  overflow: hidden;
}

.mirror-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
  transform: scaleX(-1);
}

.camera-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.camera-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.loading-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 1rem;
}

/* ===== TOP HUD: progress + feedback ===== */
.camera-hud {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
  padding: 16px 24px;
  background: linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 80%, transparent 100%);
  pointer-events: none;
}

.hud-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.hud-bar-track {
  flex: 1;
  height: 12px;
  background: rgba(255,255,255,0.15);
  border-radius: 6px;
  overflow: hidden;
}

.hud-bar-fill {
  height: 100%;
  background: rgba(255,255,255,0.4);
  border-radius: 6px;
  transition: width 0.3s ease, background var(--duration-normal);
}

.hud-bar-fill.hud-active {
  background: linear-gradient(90deg, #5CB85C, #6ECF6E);
  box-shadow: 0 0 12px rgba(92,184,92,0.5);
}

.hud-time {
  font-family: var(--font-mono);
  font-size: 1.1rem;
  font-weight: 700;
  color: white;
  white-space: nowrap;
  min-width: 100px;
  text-align: right;
}

.hud-feedback {
  text-align: center;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: var(--text-letter-spacing-medium);
}

.hud-fb-guide {
  background: rgba(255,200,50,0.2);
  border: 1px solid rgba(255,200,50,0.4);
  color: #FFD54F;
}

.hud-fb-ok {
  background: rgba(92,184,92,0.25);
  border: 1px solid rgba(92,184,92,0.5);
  color: #6ECF6E;
}

@keyframes pulse {
  0%, 100% { opacity: 0.5; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.2); }
}

.feedback-panel {
  flex: 1;
  min-width: 280px;
  max-width: 360px;
  padding: var(--space-lg);
  background: #2a2a2a;
  color: white;
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  overflow-y: auto;
}

.reference-card {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  padding: var(--space-md);
}

.reference-card h3 {
  font-size: 0.85rem;
  color: var(--color-gold-light);
  margin-bottom: var(--space-sm);
}

/* Reference image in dark panel */
.ref-image-frame {
  margin-bottom: var(--space-sm);
  border-radius: 3px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  padding: 6px;
  cursor: pointer;
  position: relative;
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.ref-image-frame:hover {
  border-color: rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.12);
}

.ref-image {
  width: 100%;
  display: block;
  border-radius: 2px;
  min-height: 120px;
  object-fit: contain;
}

.ref-zoom-hint {
  position: absolute;
  bottom: 10px;
  right: 10px;
  padding: 3px 8px;
  background: rgba(0, 0, 0, 0.7);
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.7rem;
  border-radius: 3px;
  opacity: 0;
  transition: opacity var(--duration-fast);
  pointer-events: none;
}

.ref-image-frame:hover .ref-zoom-hint {
  opacity: 1;
}

.ref-no-image {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.3);
  font-style: italic;
  padding: var(--space-md);
  text-align: center;
  border: 1px dashed rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  margin-bottom: var(--space-sm);
}

/* ===== FULLSCREEN IMAGE VIEWER ===== */
.image-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.92);
  cursor: pointer;
  padding: var(--space-xl);
}

.image-close {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 1.3rem;
  border-radius: 50%;
  transition: background var(--duration-fast);
}

.image-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

.image-full {
  max-width: 90vw;
  max-height: 80vh;
  object-fit: contain;
  border-radius: 4px;
  box-shadow: 0 16px 60px rgba(0, 0, 0, 0.5);
  cursor: default;
}

.image-caption {
  margin-top: var(--space-md);
  color: rgba(255, 255, 255, 0.6);
  font-family: var(--font-display);
  font-size: var(--text-small);
  letter-spacing: var(--text-letter-spacing-medium);
}

.ref-name {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 600;
}

.ref-loc {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.6);
  margin-top: var(--space-sm);
  line-height: 1.6;
}

.ref-method {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.7);
  margin-top: var(--space-sm);
}

.ref-duration {
  font-size: 0.85rem;
  color: var(--color-herb-soft);
  margin-top: var(--space-xs);
}

.ref-detection {
  margin-top: var(--space-sm);
  padding: var(--space-sm);
  background: rgba(201, 169, 110, 0.15);
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  color: var(--color-gold-light);
  text-align: center;
}

.done-btn {
  margin-top: auto;
  padding: 14px;
  background: var(--color-herb);
  color: white;
  font-size: 1rem;
  font-weight: 600;
  border-radius: var(--radius-md);
  transition: background var(--transition-fast);
}

.done-btn:hover { background: var(--color-herb-dark); }

/* ===== COMPLETION OVERLAY ===== */
.complete-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(6px);
  cursor: pointer;
}

.complete-card {
  text-align: center;
  padding: var(--space-2xl) var(--space-3xl);
  background: var(--color-paper);
  border-radius: 4px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  animation: popIn 0.5s var(--ease-out-expo);
}

.complete-icon {
  font-size: 4rem;
  color: var(--color-herb);
  margin-bottom: var(--space-md);
  line-height: 1;
}

.complete-title {
  font-family: var(--font-display);
  font-size: var(--text-display);
  font-weight: 700;
  color: var(--color-ink);
  margin-bottom: var(--space-sm);
  letter-spacing: var(--text-letter-spacing-medium);
}

.complete-detail {
  font-size: var(--text-body);
  color: var(--color-ink-muted);
  margin-bottom: var(--space-xs);
}

.complete-sub {
  font-family: var(--font-display);
  font-size: var(--text-small);
  color: var(--color-cinnabar);
  letter-spacing: var(--text-letter-spacing-medium);
  margin-bottom: var(--space-xl);
}

.complete-btn {
  padding: 12px 40px;
  background: var(--color-herb);
  color: white;
  font-size: var(--text-body);
  font-weight: 600;
  border-radius: 2px;
  letter-spacing: var(--text-letter-spacing-medium);
  transition: background var(--duration-fast);
}

.complete-btn:hover {
  background: var(--color-herb-dark);
}

@keyframes popIn {
  from { opacity: 0; transform: scale(0.85) translateY(20px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

/* Popup transition */
.popup-enter-active { transition: all 0.3s var(--ease-out-expo); }
.popup-leave-active { transition: all 0.2s ease-in; }
.popup-enter-from,
.popup-leave-to { opacity: 0; }
</style>
