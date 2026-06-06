<script setup lang="ts">
import { useRouter } from 'vue-router'

defineProps<{
  title: string
}>()

defineEmits<{
  reset: []
}>()

const router = useRouter()
</script>

<template>
  <header class="app-header">
    <button class="nav-btn" @click="router.push('/')" title="返回首页">← 首页</button>
    <h1 class="header-title">{{ title }}</h1>
    <div class="header-actions">
      <button class="nav-btn" @click="$emit('reset')" title="重新问诊">🔄 新问诊</button>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md) var(--space-lg);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border-light);
  flex-shrink: 0;
}

.header-title {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-ink);
  letter-spacing: 2px;
}

.nav-btn {
  font-size: 0.85rem;
  color: var(--color-ink-light);
  padding: 6px 12px;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.nav-btn:hover {
  background: var(--color-bg);
  color: var(--color-ink);
}

.header-actions {
  display: flex;
  gap: var(--space-sm);
}
</style>
