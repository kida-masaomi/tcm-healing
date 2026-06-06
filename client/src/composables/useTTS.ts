import { ref } from 'vue'

export function useTTS() {
  const isSpeaking = ref(false)

  function speak(text: string) {
    const synth = window.speechSynthesis
    synth.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-CN'
    utterance.rate = 0.85
    utterance.pitch = 0.65
    utterance.volume = 1

    // Try to find a mature male Chinese voice
    const voices = synth.getVoices()
    const preferred = voices.find(
      (v) =>
        v.lang.startsWith('zh-CN') &&
        (v.name.includes('Yunyang') ||
          v.name.includes('Yunjian') ||
          v.name.includes('Yunye') ||
          v.name.includes('Yunze') ||
          v.name.includes('Kangkang'))
    )
    if (preferred) utterance.voice = preferred

    utterance.onstart = () => {
      isSpeaking.value = true
    }
    utterance.onend = () => {
      isSpeaking.value = false
    }
    utterance.onerror = () => {
      isSpeaking.value = false
    }

    synth.speak(utterance)
  }

  function stop() {
    window.speechSynthesis.cancel()
    isSpeaking.value = false
  }

  return { isSpeaking, speak, stop }
}
