<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chatStore'
import { usePrescriptionExport } from '@/composables/usePrescriptionExport'
import { getAcupointById } from '@/data/acupoints'
import AppHeader from '@/components/common/AppHeader.vue'

const router = useRouter()
const chatStore = useChatStore()
const { exportAsImage } = usePrescriptionExport()
const cardRef = ref<HTMLElement | null>(null)

const prescription = computed(() => chatStore.prescription)

function getAcupointName(id: string): string {
  return getAcupointById(id)?.name ?? id
}

function getAcupointLocation(id: string): string {
  return getAcupointById(id)?.location ?? ''
}

function getAcupointImage(id: string): string {
  return getAcupointById(id)?.image ?? ''
}

async function handleDownload() {
  if (cardRef.value) {
    await exportAsImage(cardRef.value)
  }
}

function goToChat() {
  router.push('/chat')
}
</script>

<template>
  <div class="prescription-page">
    <AppHeader title="处方笺" />

    <div v-if="!prescription" class="empty-state">
      <p>暂无处方，请先完成问诊</p>
      <button class="action-btn" @click="goToChat">开始问诊</button>
    </div>

    <template v-else-if="prescription">
      <!-- Toolbar outside capture area -->
      <div class="toolbar">
        <button class="back-chat-btn" @click="goToChat">
          ← 返回对话
        </button>
        <button class="download-btn" @click="handleDownload">
          📥 下载处方
        </button>
      </div>

      <!-- The prescription card (capture target) -->
      <div ref="cardRef" class="prescription-card">
        <div class="card-inner">
          <!-- Decorative herb top-left -->
          <div class="deco-herb-tl" aria-hidden="true">
            <svg viewBox="0 0 60 80" width="60" height="80" fill="none">
              <path d="M30 80 Q28 50 20 35 Q12 20 8 0" stroke="#8EAA78" stroke-width="1.2" fill="none" opacity="0.5"/>
              <path d="M30 80 Q32 45 40 30 Q48 15 52 0" stroke="#8EAA78" stroke-width="1.2" fill="none" opacity="0.5"/>
              <path d="M30 80 Q30 55 28 40" stroke="#8EAA78" stroke-width="1" fill="none" opacity="0.4"/>
              <ellipse cx="20" cy="30" rx="7" ry="12" transform="rotate(-20 20 30)" fill="#8EAA78" opacity="0.25"/>
              <ellipse cx="40" cy="28" rx="6" ry="10" transform="rotate(20 40 28)" fill="#8EAA78" opacity="0.2"/>
              <ellipse cx="30" cy="38" rx="5" ry="9" fill="#8EAA78" opacity="0.15"/>
            </svg>
          </div>

          <!-- Red seal stamp -->
          <div class="seal-stamp">
            <svg viewBox="0 0 80 80" width="80" height="80">
              <rect x="10" y="10" width="60" height="60" rx="4" fill="none" stroke="#C1443A" stroke-width="2.5" />
              <text x="40" y="38" text-anchor="middle" font-size="12" fill="#C1443A" font-family="serif">沈氏</text>
              <text x="40" y="56" text-anchor="middle" font-size="12" fill="#C1443A" font-family="serif">医馆</text>
            </svg>
          </div>

          <!-- Header -->
          <div class="card-header">
            <h1 class="clinic-name">沈 氏 医 馆</h1>
            <div class="header-divider">
              <span class="divider-dot">◆</span>
              <span class="divider-line"></span>
              <span class="divider-dot">◆</span>
            </div>
            <p class="prescription-type">情 志 调 理 方</p>
          </div>

          <!-- Info bar -->
          <div class="info-bar">
            <span>日期：{{ prescription.date }}</span>
            <span>辨证：{{ prescription.diagnosis }}</span>
          </div>

          <!-- Body -->
          <div class="card-body">
            <!-- Emotion analysis -->
            <div class="section">
              <h3 class="section-title">【 情志辨证 】</h3>
              <div class="section-content">
                <p>主证：<strong>{{ prescription.emotionAnalysis.primaryEmotion }}</strong></p>
                <p>证型：{{ prescription.emotionAnalysis.tcmPattern }}</p>
                <p>气机：{{ prescription.emotionAnalysis.qiStatus }}</p>
                <p>阴阳：{{ prescription.emotionAnalysis.yinYangBalance }}</p>
                <p>五行：{{ prescription.emotionAnalysis.fiveElement }}</p>
              </div>
            </div>

            <!-- Recommended acupoints -->
            <div class="section">
              <h3 class="section-title">【 推荐穴位 】</h3>
              <div class="section-content">
                <div
                  v-for="rec in prescription.acupoints"
                  :key="rec.acupointId"
                  class="acupoint-item"
                >
                  <div class="ap-header">
                    <span class="ap-name">{{ getAcupointName(rec.acupointId) }}</span>
                    <span class="ap-reason">{{ rec.reason }}</span>
                  </div>
                  <p class="ap-location">{{ getAcupointLocation(rec.acupointId) }}</p>
                </div>
              </div>
            </div>

            <!-- Wellness plan -->
            <div class="section">
              <h3 class="section-title">【 养生方 】</h3>
              <div class="section-content">
                <div class="plan-block">
                  <h4>作息建议</h4>
                  <ul>
                    <li v-for="item in prescription.wellnessPlan.dailyRoutine" :key="item">
                      {{ item }}
                    </li>
                  </ul>
                </div>
                <div class="plan-block">
                  <h4>饮食建议</h4>
                  <ul>
                    <li v-for="item in prescription.wellnessPlan.dietAdvice" :key="item">
                      {{ item }}
                    </li>
                  </ul>
                </div>
                <div class="plan-block">
                  <h4>运动建议</h4>
                  <ul>
                    <li v-for="item in prescription.wellnessPlan.exerciseAdvice" :key="item">
                      {{ item }}
                    </li>
                  </ul>
                </div>
                <div class="plan-block">
                  <h4>冥想引导</h4>
                  <p>{{ prescription.wellnessPlan.meditationGuide }}</p>
                </div>
              </div>
            </div>

            <!-- Doctor's advice -->
            <div class="section advice-section">
              <h3 class="section-title">【 沈大夫医嘱 】</h3>
              <p class="advice-text">{{ prescription.doctorAdvice }}</p>
            </div>
          </div>

          <!-- Footer decoration -->
          <div class="deco-footer" aria-hidden="true">
            <svg viewBox="0 0 180 30" width="180" height="30" fill="none">
              <line x1="0" y1="15" x2="70" y2="15" stroke="#DDD0BD" stroke-width="0.8"/>
              <line x1="110" y1="15" x2="180" y2="15" stroke="#DDD0BD" stroke-width="0.8"/>
              <!-- Small leaf center -->
              <path d="M86 15 Q90 5 94 15 Q90 25 86 15Z" fill="#8EAA78" opacity="0.35"/>
              <path d="M94 15 Q98 5 102 15 Q98 25 94 15Z" fill="#8EAA78" opacity="0.35"/>
            </svg>
          </div>

          <!-- Footer -->
          <div class="card-footer">
            <div class="header-divider">
              <span class="divider-dot">◆</span>
              <span class="divider-line"></span>
              <span class="divider-dot">◆</span>
            </div>
            <p class="footer-advice">{{ prescription.wellnessPlan.followUpNotes }}</p>
            <p class="footer-sign">沈大夫 · 数字中医疗愈所</p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.prescription-page {
  min-height: 100vh;
  background: var(--color-paper-dark);
  padding-bottom: var(--space-3xl);
}

.toolbar {
  max-width: 860px;
  margin: var(--space-lg) auto;
  padding: 0 var(--space-lg);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-chat-btn {
  padding: 10px 20px;
  background: transparent;
  color: var(--color-ink-muted);
  font-size: var(--text-small);
  font-family: var(--font-display);
  letter-spacing: var(--text-letter-spacing-medium);
  border: 1px solid var(--color-rule-light);
  border-radius: 2px;
  transition: all var(--duration-fast);
}
.back-chat-btn:hover {
  color: var(--color-ink);
  border-color: var(--color-rule);
}

.download-btn {
  padding: 10px 24px;
  background: var(--color-cinnabar);
  color: white;
  font-size: var(--text-small);
  font-weight: 600;
  letter-spacing: var(--text-letter-spacing-medium);
  border-radius: 2px;
  transition: all var(--duration-normal) var(--ease-out-expo);
}
.download-btn:hover {
  background: var(--color-cinnabar-deep);
  box-shadow: var(--shadow-glow-cinnabar);
}

.empty-state {
  text-align: center;
  padding: var(--space-4xl);
}
.empty-state p {
  font-size: var(--text-body);
  color: var(--color-ink-muted);
  font-family: var(--font-display);
}

.action-btn {
  padding: 12px 28px;
  background: var(--color-cinnabar);
  color: white;
  font-size: var(--text-body);
  font-weight: 600;
  border-radius: 2px;
  letter-spacing: var(--text-letter-spacing-medium);
}

/* ====== Prescription Card ====== */
.prescription-card {
  max-width: 800px;
  margin: 0 auto;
  background: #FFF8F0;
  box-shadow: 0 8px 40px rgba(47, 27, 14, 0.12);
}

.card-inner {
  border: 3px double #8B4513;
  margin: 20px;
  padding: 50px 60px;
  position: relative;
  background-image:
    radial-gradient(ellipse at 20% 80%, rgba(107, 142, 90, 0.04) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 20%, rgba(201, 169, 110, 0.04) 0%, transparent 50%);
}

/* ===== Decorative herb (top-left) ===== */
.deco-herb-tl {
  position: absolute;
  top: 20px;
  left: 30px;
  opacity: 0.6;
  pointer-events: none;
}

/* ===== Footer decoration ===== */
.deco-footer {
  display: flex;
  justify-content: center;
  margin-bottom: var(--space-md);
}

/* Seal stamp */
.seal-stamp {
  position: absolute;
  top: 30px;
  right: 40px;
  opacity: 0.85;
  transform: rotate(5deg);
}

/* Header */
.card-header {
  text-align: center;
  margin-bottom: var(--space-xl);
}

.clinic-name {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: 12px;
}

.header-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-md);
  margin: var(--space-md) 0;
}

.divider-dot {
  color: var(--color-cinnabar);
  font-size: 0.5rem;
}

.divider-line {
  width: 120px;
  height: 1px;
  background: var(--color-border);
}

.prescription-type {
  font-family: var(--font-display);
  font-size: 1.2rem;
  color: var(--color-cinnabar);
  letter-spacing: 8px;
}

/* Info bar */
.info-bar {
  display: flex;
  justify-content: space-between;
  padding: var(--space-sm) 0;
  border-top: 1px solid var(--color-border-light);
  border-bottom: 1px solid var(--color-border-light);
  font-size: 0.9rem;
  color: var(--color-ink-light);
  margin-bottom: var(--space-xl);
}

/* Sections */
.section {
  margin-bottom: var(--space-lg);
}

.section-title {
  font-family: var(--font-display);
  font-size: 1.05rem;
  color: var(--color-ink);
  margin-bottom: var(--space-sm);
  letter-spacing: 2px;
}

.section-content {
  padding-left: var(--space-md);
  font-size: 0.95rem;
  color: var(--color-ink-light);
  line-height: 2;
}

.acupoint-item {
  padding: var(--space-sm) 0;
  border-bottom: 1px dotted var(--color-rule-light);
}

.acupoint-item:last-child {
  border-bottom: none;
}

.ap-header {
  display: flex;
  align-items: baseline;
  gap: var(--space-sm);
  flex-wrap: wrap;
}

.ap-name {
  font-weight: 700;
  color: var(--color-ink);
  font-size: var(--text-body);
  font-family: var(--font-display);
}

.ap-reason {
  color: var(--color-cinnabar);
  font-size: var(--text-small);
}

.ap-location {
  margin-top: var(--space-2xs);
  font-size: var(--text-small);
  color: var(--color-ink-muted);
  line-height: 1.7;
}

.plan-block {
  margin-bottom: var(--space-md);
}

.plan-block h4 {
  font-size: 0.9rem;
  color: var(--color-herb-dark);
  margin-bottom: 4px;
}

.plan-block ul {
  list-style: disc;
  padding-left: var(--space-lg);
}

.plan-block li {
  line-height: 1.8;
}

.advice-section {
  margin-top: var(--space-lg);
  padding: var(--space-md);
  background: rgba(107, 142, 90, 0.06);
  border-radius: var(--radius-sm);
  border-left: 3px solid var(--color-herb);
}

.advice-text {
  font-family: var(--font-display);
  font-size: 1rem;
  color: var(--color-ink);
  line-height: 2;
}

/* Footer */
.card-footer {
  text-align: center;
  margin-top: var(--space-xl);
}

.footer-advice {
  font-size: 0.9rem;
  color: var(--color-ink-muted);
  margin: var(--space-md) 0;
}

.footer-sign {
  font-family: var(--font-display);
  font-size: 0.95rem;
  color: var(--color-ink);
  letter-spacing: 4px;
}
</style>
