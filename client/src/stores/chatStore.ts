import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ChatMessage } from '@/types/chat'
import type { EmotionAnalysis } from '@/types/emotion'
import type { AcupointRecommendation } from '@/types/acupoint'
import type { Prescription } from '@/types/prescription'
import api from '@/services/api'

export type ChatPhase = 'idle' | 'chatting' | 'analyzing' | 'analysis_done'

export const useChatStore = defineStore('chat', () => {
  const messages = ref<ChatMessage[]>([])
  const phase = ref<ChatPhase>('idle')
  const emotionAnalysis = ref<EmotionAnalysis | null>(null)
  const recommendedAcupoints = ref<AcupointRecommendation[]>([])
  const prescription = ref<Prescription | null>(null)
  const isStreaming = ref(false)
  const sessionId = ref(crypto.randomUUID())
  const messageCount = ref(0)

  const canAnalyze = computed(() => messageCount.value >= 4 && phase.value === 'chatting')

  function addMessage(msg: ChatMessage) {
    messages.value.push(msg)
    if (msg.role === 'user') messageCount.value++
  }

  async function sendMessage(text: string) {
    phase.value = 'chatting'

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    }
    addMessage(userMsg)

    const placeholderId = crypto.randomUUID()
    const assistantPlaceholder: ChatMessage = {
      id: placeholderId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isStreaming: true,
    }
    messages.value.push(assistantPlaceholder)

    isStreaming.value = true
    try {
      const payload = {
        messages: messages.value
          .filter((m) => !m.isStreaming)
          .map(({ role, content }) => ({ role, content })),
      }

      const res = await api.post('/chat', payload)
      const idx = messages.value.findIndex((m) => m.id === placeholderId)
      if (idx !== -1) {
        messages.value[idx] = {
          id: placeholderId,
          role: 'assistant',
          content: res.data.message.content,
          timestamp: Date.now(),
        }
      }
    } catch {
      const idx = messages.value.findIndex((m) => m.id === placeholderId)
      if (idx !== -1) {
        messages.value[idx] = {
          id: placeholderId,
          role: 'assistant',
          content: '小友恕罪，老朽一时气机不畅，请再试一次可好？',
          timestamp: Date.now(),
        }
      }
    } finally {
      isStreaming.value = false
    }
  }

  async function requestAnalysis() {
    phase.value = 'analyzing'
    try {
      const res = await api.post('/analyze', {
        messages: messages.value
          .filter((m) => !m.isStreaming)
          .map(({ role, content }) => ({ role, content })),
      })

      const data = res.data
      emotionAnalysis.value = data.analysis
      recommendedAcupoints.value = data.recommendedAcupoints
      prescription.value = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        diagnosis: data.prescription.diagnosis,
        emotionAnalysis: data.analysis,
        acupoints: data.recommendedAcupoints,
        wellnessPlan: data.prescription.wellnessPlan,
        doctorAdvice: data.prescription.doctorAdvice,
      }
      phase.value = 'analysis_done'
    } catch {
      phase.value = 'chatting'
    }
  }

  function resetSession() {
    messages.value = []
    phase.value = 'idle'
    emotionAnalysis.value = null
    recommendedAcupoints.value = []
    prescription.value = null
    isStreaming.value = false
    messageCount.value = 0
    sessionId.value = crypto.randomUUID()
  }

  return {
    messages, phase, emotionAnalysis, recommendedAcupoints,
    prescription, isStreaming, sessionId,
    canAnalyze,
    sendMessage, requestAnalysis, resetSession,
  }
})
