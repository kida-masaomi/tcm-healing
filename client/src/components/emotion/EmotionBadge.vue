<script setup lang="ts">
import { computed } from 'vue'
import type { EmotionAnalysis } from '@/types/emotion'

const props = defineProps<{
  analysis: EmotionAnalysis
}>()

const elementColors: Record<string, string> = {
  '木': '#6B8E5A',
  '火': '#C1443A',
  '土': '#C9A96E',
  '金': '#9B8A7E',
  '水': '#5A7FA0',
}

const emotionImageMap: Record<string, string> = {
  '恐惧': '/emotions/fear.jpg',
  '悲伤': '/emotions/sadness.jpg',
  '思虑过度': '/emotions/sadness.jpg',
  '忧郁': '/emotions/sadness.jpg',
  '焦虑': '/emotions/anxiety.jpg',
  '烦躁': '/emotions/irritability.jpg',
  '愤怒': '/emotions/anger.jpg',
}

const emotionImage = computed(() => emotionImageMap[props.analysis.primaryEmotion] || null)

// Split TCM pattern into individual characters, stripping punctuation
const patternChars = computed(() =>
  props.analysis.tcmPattern.replace(/[，。、；：""''！？《》（）·…—\s]/g, '').split('')
)
</script>

<template>
  <div class="diagnosis">
    <h2 class="diagnosis-title">沈大夫辨证</h2>

    <!-- Two-column: image+主证 | 证型 -->
    <div class="diagnosis-main">
      <!-- Left: image + emotion -->
      <div class="primary-col">
        <span class="col-label">主证</span>
        <div class="primary-body">
          <div v-if="emotionImage" class="image-frame">
            <img
              :src="emotionImage"
              :alt="analysis.primaryEmotion"
              class="emotion-image"
              @error="($event.target as HTMLImageElement).style.display='none'"
            />
          </div>
          <span class="emotion-name">{{ analysis.primaryEmotion }}</span>
        </div>
      </div>

      <!-- Divider -->
      <div class="col-divider" aria-hidden="true"></div>

      <!-- Right: TCM pattern -->
      <div class="pattern-col">
        <span class="col-label">证型</span>
        <div class="pattern-chars">
          <span v-for="(ch, i) in patternChars" :key="i" class="pattern-char">{{ ch }}</span>
        </div>
      </div>
    </div>

    <!-- Detail bar: 气机 / 阴阳 / 五行 -->
    <div class="detail-bar">
      <div class="detail-item">
        <span class="detail-label">气机</span>
        <span class="detail-value">{{ analysis.qiStatus }}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">阴阳</span>
        <span class="detail-value">{{ analysis.yinYangBalance }}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">五行</span>
        <span
          class="detail-badge"
          :style="{ background: elementColors[analysis.fiveElement] || '#9B8A7E' }"
        >{{ analysis.fiveElement }}</span>
      </div>
    </div>

    <!-- Secondary emotions -->
    <div v-if="analysis.secondaryEmotions.length" class="secondary-row">
      <span class="sec-label">兼证</span>
      <span v-for="em in analysis.secondaryEmotions" :key="em" class="sec-chip">{{ em }}</span>
    </div>

    <!-- Summary -->
    <p class="diagnosis-summary">{{ analysis.summary }}</p>
  </div>
</template>

<style scoped>
.diagnosis {
  background: var(--color-paper);
  border: 1px solid var(--color-rule);
  padding: var(--space-lg) var(--space-xl);
}

.diagnosis-title {
  font-family: var(--font-display);
  font-size: var(--text-subhead);
  font-weight: 700;
  color: var(--color-cinnabar);
  text-align: center;
  margin-bottom: var(--space-lg);
  letter-spacing: var(--text-letter-spacing-wide);
  padding-bottom: var(--space-sm);
  border-bottom: 1px solid var(--color-rule-light);
}

/* ===== Two-column main ===== */
.diagnosis-main {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: var(--space-lg);
  align-items: start;
  margin-bottom: var(--space-lg);
}

.primary-col,
.pattern-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
}

.col-label {
  font-size: var(--text-label);
  color: var(--color-ink-muted);
  letter-spacing: var(--text-letter-spacing-wide);
  text-transform: uppercase;
}

/* Left: image + emotion name */
.primary-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
}

.image-frame {
  width: 120px;
  height: 120px;
  border-radius: 3px;
  overflow: hidden;
  border: 1px solid var(--color-rule);
  background: var(--color-paper-dark);
  box-shadow: var(--shadow-sm);
}

.emotion-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.emotion-name {
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 700;
  color: var(--color-cinnabar);
  letter-spacing: var(--text-letter-spacing-medium);
}

/* Divider */
.col-divider {
  width: 1px;
  align-self: stretch;
  background: var(--color-rule-light);
}

/* Right: TCM pattern — one character per line */
.pattern-chars {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.pattern-char {
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 700;
  color: var(--color-ink);
  line-height: 1.3;
}

/* ===== Detail bar ===== */
.detail-bar {
  display: flex;
  justify-content: center;
  gap: var(--space-xl);
  padding: var(--space-sm) var(--space-md);
  background: var(--color-paper-dark);
  border-radius: 2px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.detail-label {
  font-size: var(--text-small);
  color: var(--color-ink-muted);
}

.detail-value {
  font-size: var(--text-small);
  color: var(--color-ink-soft);
}

.detail-badge {
  padding: 2px 10px;
  color: white;
  font-size: var(--text-caption);
  font-weight: 600;
  border-radius: 2px;
}

/* ===== Secondary ===== */
.secondary-row {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  margin-top: var(--space-md);
  flex-wrap: wrap;
}

.sec-label {
  font-size: var(--text-small);
  color: var(--color-ink-muted);
  margin-right: var(--space-2xs);
}

.sec-chip {
  padding: 3px 10px;
  background: var(--color-surface);
  border: 1px solid var(--color-rule-light);
  border-radius: 2px;
  font-size: var(--text-small);
  color: var(--color-ink-soft);
}

/* ===== Summary ===== */
.diagnosis-summary {
  margin-top: var(--space-md);
  font-family: var(--font-display);
  font-size: var(--text-body);
  color: var(--color-ink-soft);
  line-height: 2;
  text-align: center;
}

/* ===== Responsive ===== */
@media (max-width: 500px) {
  .diagnosis-main {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto;
    gap: var(--space-md);
  }

  .col-divider {
    width: auto;
    height: 1px;
    align-self: auto;
  }

  .image-frame {
    width: 100px;
    height: 100px;
  }

  .detail-bar {
    flex-wrap: wrap;
    gap: var(--space-md);
  }
}
</style>
