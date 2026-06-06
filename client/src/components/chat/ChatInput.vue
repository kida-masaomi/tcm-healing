<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ disabled?: boolean }>()
const emit = defineEmits<{ send: [text: string] }>()
const text = ref('')

function handleSend() {
  const trimmed = text.value.trim()
  if (!trimmed) return
  emit('send', trimmed)
  text.value = ''
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}
</script>

<template>
  <div class="input-bar">
    <div class="input-inner">
      <textarea
        v-model="text"
        class="input-field"
        placeholder="与沈大夫说说你的近况..."
        rows="1"
        :disabled="disabled"
        @keydown="handleKeydown"
        @input="
          const el = $event.target as HTMLTextAreaElement;
          el.style.height = 'auto';
          el.style.height = Math.min(el.scrollHeight, 120) + 'px';
        "
      />
      <button
        class="send-btn"
        @click="handleSend"
        :disabled="disabled || !text.trim()"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.input-bar {
  flex-shrink: 0;
  padding: var(--space-sm) var(--page-gutter) var(--space-md);
  background: linear-gradient(to top, var(--color-paper) 60%, transparent);
}

.input-inner {
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  align-items: flex-end;
  gap: var(--space-xs);
  padding: var(--space-xs) var(--space-xs) var(--space-xs) var(--space-md);
  background: var(--color-surface);
  border: 1px solid var(--color-rule);
  border-radius: 2px;
  transition: border-color var(--duration-fast);
}

.input-inner:focus-within {
  border-color: var(--color-ink-muted);
}

.input-field {
  flex: 1;
  resize: none;
  padding: 10px 0;
  font-size: var(--text-body);
  line-height: 1.5;
  max-height: 120px;
  color: var(--color-ink);
  background: transparent;
  border: none;
  outline: none;
}

.input-field::placeholder {
  color: var(--color-ink-faint);
}

.input-field:disabled {
  opacity: 0.4;
}

.send-btn {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-ink);
  color: white;
  border-radius: 2px;
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.send-btn:hover:not(:disabled) {
  background: var(--color-cinnabar);
}

.send-btn:disabled {
  opacity: 0.2;
  cursor: not-allowed;
}
</style>
