<script setup lang="ts">
import { ref, watch, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chatStore'
import { useTTS } from '@/composables/useTTS'
import DoctorAvatar from '@/components/doctor/DoctorAvatar.vue'
import ChatInput from './ChatInput.vue'
import EmotionBadge from '@/components/emotion/EmotionBadge.vue'
import AcupointCard from '@/components/acupoint/AcupointCard.vue'
import AppHeader from '@/components/common/AppHeader.vue'

const router = useRouter()
const chatStore = useChatStore()
const { speak, stop, isSpeaking } = useTTS()
const messagesContainer = ref<HTMLElement | null>(null)

onMounted(() => {
  if (chatStore.messages.length === 0) {
    chatStore.messages.push({
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '小友，老朽沈大夫这厢有礼了。看你眉宇间似有心事，不妨与老朽说说？今日感觉如何？',
      timestamp: Date.now(),
    })
  }
  scrollToBottom()
})

watch(() => chatStore.messages.length, () => nextTick(scrollToBottom))

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

async function handleSend(text: string) {
  await chatStore.sendMessage(text)
}

function handleAnalyze() { chatStore.requestAnalysis() }
function handleViewPrescription() { router.push('/prescription') }

function handleSpeak(text: string) {
  isSpeaking.value ? stop() : speak(text)
}

function handleNewSession() {
  chatStore.resetSession()
  chatStore.messages.push({
    id: crypto.randomUUID(),
    role: 'assistant',
    content: '小友，老朽沈大夫这厢有礼了。看你眉宇间似有心事，不妨与老朽说说？今日感觉如何？',
    timestamp: Date.now(),
  })
}
</script>

<template>
  <div class="chat-page">
    <!-- Minimal header -->
    <header class="chat-topbar">
      <div class="topbar-left">
        <button class="topbar-back" @click="router.push('/')">&#8592;</button>
        <div class="topbar-doctor-info">
          <DoctorAvatar size="small" />
          <div>
            <span class="topbar-name">沈大夫</span>
            <span class="topbar-status">在线问诊中</span>
          </div>
        </div>
      </div>
      <div class="topbar-right">
        <button class="topbar-action" @click="handleNewSession" title="重新问诊">
          新问诊
        </button>
      </div>
    </header>

    <!-- Messages -->
    <div class="messages-area" ref="messagesContainer">
      <!-- Empty state -->
      <div v-if="chatStore.messages.length === 0" class="empty-chat">
        <p>与沈大夫说说你的近况吧</p>
      </div>

      <div
        v-for="msg in chatStore.messages"
        :key="msg.id"
        :class="['msg-wrapper', msg.role === 'user' ? 'msg--user' : 'msg--doctor']"
      >
        <!-- Doctor avatar with each message -->
        <div v-if="msg.role === 'assistant'" class="msg-avatar">
          <DoctorAvatar size="small" />
        </div>

        <div :class="['msg-bubble', msg.role === 'user' ? 'bubble--user' : 'bubble--doctor']">
          <div class="bubble-content">
            {{ msg.isStreaming ? msg.content + '|' : msg.content }}
          </div>

          <!-- Voice button -->
          <button
            v-if="msg.role === 'assistant' && !msg.isStreaming && msg.content"
            class="bubble-voice"
            @click="handleSpeak(msg.content)"
            :class="{ 'is-speaking': isSpeaking }"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Analyze trigger -->
      <div
        v-if="chatStore.canAnalyze && !chatStore.emotionAnalysis"
        class="analyze-card"
      >
        <p class="analyze-prompt">老朽已大致了解你的情况，是否需要辨证分析？</p>
        <button
          class="analyze-btn"
          @click="handleAnalyze"
          :disabled="chatStore.phase === 'analyzing'"
        >
          {{ chatStore.phase === 'analyzing' ? '分析中…' : '沈大夫，请帮我辨证' }}
        </button>
      </div>

      <!-- Emotion analysis result -->
      <div v-if="chatStore.emotionAnalysis" class="diagnosis-section">
        <EmotionBadge :analysis="chatStore.emotionAnalysis" />

        <div v-if="chatStore.recommendedAcupoints.length" class="acupoint-recs">
          <h3 class="recs-heading">推荐穴位</h3>
          <div class="recs-grid">
            <AcupointCard
              v-for="rec in chatStore.recommendedAcupoints"
              :key="rec.acupointId"
              :acupoint-id="rec.acupointId"
              :reason="rec.reason"
              compact
            />
          </div>
        </div>

        <div class="diagnosis-actions">
          <button
            v-if="chatStore.prescription"
            class="prescription-cta"
            @click="handleViewPrescription"
          >
            查看处方笺 &#8594;
          </button>
        </div>
      </div>

      <!-- Scroll anchor -->
      <div class="scroll-anchor" />
    </div>

    <!-- Input -->
    <ChatInput
      @send="handleSend"
      :disabled="chatStore.isStreaming || chatStore.phase === 'analyzing'"
    />
  </div>
</template>

<style scoped>
/* ===== PAGE ===== */
.chat-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-paper);
}

/* ===== TOP BAR ===== */
.chat-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-sm) var(--space-lg);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-rule-light);
  flex-shrink: 0;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.topbar-back {
  font-size: 1.2rem;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  color: var(--color-ink-muted);
}
.topbar-back:hover { color: var(--color-ink); }

.topbar-doctor-info {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.topbar-name {
  display: block;
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 600;
  color: var(--color-ink);
}

.topbar-status {
  display: block;
  font-size: var(--text-label);
  color: var(--color-herb);
  letter-spacing: var(--text-letter-spacing-medium);
}

.topbar-action {
  font-size: var(--text-small);
  color: var(--color-ink-muted);
  padding: 6px 14px;
  border: 1px solid var(--color-rule-light);
  border-radius: 2px;
  letter-spacing: var(--text-letter-spacing-medium);
  transition: all var(--duration-fast);
}
.topbar-action:hover {
  border-color: var(--color-ink-muted);
  color: var(--color-ink);
}

/* ===== MESSAGES AREA ===== */
.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-lg) var(--page-gutter);
  padding-bottom: 96px;
  max-width: 720px;
  width: 100%;
  margin: 0 auto;
}

.empty-chat {
  text-align: center;
  padding: var(--space-4xl) 0;
  color: var(--color-ink-faint);
  font-family: var(--font-display);
  font-size: var(--text-body);
}

/* ===== MESSAGE ROWS ===== */
.msg-wrapper {
  display: flex;
  align-items: flex-end;
  gap: var(--space-sm);
  margin-bottom: var(--space-md);
  animation: msgEnter 0.4s var(--ease-out-expo) both;
}

.msg--user {
  flex-direction: row-reverse;
}

.msg--doctor {
  flex-direction: row;
}

.msg-avatar {
  flex-shrink: 0;
  align-self: flex-end;
}

@keyframes msgEnter {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ===== BUBBLES ===== */
.msg-bubble {
  position: relative;
  max-width: 75%;
  padding: var(--space-sm) var(--space-md);
  border-radius: 2px 12px 12px 12px;
}

.bubble--user {
  background: var(--color-ink);
  color: white;
  border-radius: 12px 2px 12px 12px;
}

.bubble--doctor {
  background: var(--color-surface);
  border: 1px solid var(--color-rule-light);
  box-shadow: var(--shadow-sm);
}

.bubble-content {
  font-size: var(--text-body);
  line-height: 1.75;
  white-space: pre-wrap;
  word-break: break-word;
}

.bubble-voice {
  position: absolute;
  bottom: -20px;
  right: 4px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--color-surface);
  border: 1px solid var(--color-rule);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-ink-muted);
  opacity: 0;
  transform: translateY(-4px);
  transition: all var(--duration-fast);
}

.msg-bubble:hover .bubble-voice {
  opacity: 1;
  transform: translateY(0);
}

.bubble-voice:hover {
  color: var(--color-cinnabar);
  border-color: var(--color-cinnabar);
}

.bubble-voice.is-speaking {
  opacity: 1;
  color: var(--color-cinnabar);
  animation: voicePulse 1s ease-in-out infinite;
}

@keyframes voicePulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(194, 59, 50, 0.3); }
  50% { box-shadow: 0 0 0 8px rgba(194, 59, 50, 0); }
}

/* ===== ANALYZE CARD ===== */
.analyze-card {
  margin: var(--space-xl) 0;
  padding: var(--space-xl);
  background: var(--color-surface);
  border: 1px solid var(--color-rule);
  text-align: center;
}

.analyze-prompt {
  font-family: var(--font-display);
  font-size: var(--text-body);
  color: var(--color-ink-soft);
  margin-bottom: var(--space-md);
}

.analyze-btn {
  padding: 12px 32px;
  background: var(--color-gold-pale);
  color: var(--color-ink);
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 600;
  letter-spacing: var(--text-letter-spacing-medium);
  border-radius: 2px;
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.analyze-btn:hover:not(:disabled) {
  background: var(--color-gold);
  color: white;
}

.analyze-btn:disabled {
  opacity: 0.5;
  cursor: wait;
}

/* ===== DIAGNOSIS SECTION ===== */
.diagnosis-section {
  margin: var(--space-xl) 0;
}

.recs-heading {
  font-family: var(--font-display);
  font-size: var(--text-subhead);
  font-weight: 600;
  color: var(--color-ink);
  margin: var(--space-lg) 0 var(--space-md);
  letter-spacing: var(--text-letter-spacing-medium);
}

.recs-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-sm);
}

.diagnosis-actions {
  margin-top: var(--space-lg);
  text-align: center;
}

.prescription-cta {
  padding: 12px 36px;
  background: var(--color-cinnabar);
  color: white;
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 600;
  letter-spacing: var(--text-letter-spacing-medium);
  border-radius: 2px;
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.prescription-cta:hover {
  background: var(--color-cinnabar-deep);
  box-shadow: var(--shadow-glow-cinnabar);
}

/* ===== SCROLL ANCHOR ===== */
.scroll-anchor {
  height: 1px;
}
</style>
