<script setup lang="ts">
import { useAcupointStore } from '@/stores/acupointStore'
import AcupointCard from './AcupointCard.vue'
import AppHeader from '@/components/common/AppHeader.vue'

const store = useAcupointStore()
</script>

<template>
  <div class="acupoint-page">
    <AppHeader title="穴位总览" />

    <div class="acupoint-grid">
      <AcupointCard
        v-for="ap in store.acupoints"
        :key="ap.id"
        :acupoint-id="ap.id"
      />
    </div>
  </div>
</template>

<style scoped>
.acupoint-page {
  min-height: 100vh;
  background: var(--color-bg);
}

.acupoint-grid {
  max-width: 900px;
  margin: 0 auto;
  padding: var(--space-lg);
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--space-lg);
}
</style>
