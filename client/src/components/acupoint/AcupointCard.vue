<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { getAcupointById } from '@/data/acupoints'

const props = defineProps<{
  acupointId: string
  reason?: string
  compact?: boolean
}>()

const router = useRouter()
const acupoint = computed(() => getAcupointById(props.acupointId))

function goToCamera() {
  if (acupoint.value?.upperBodyDetectable) {
    router.push(`/camera/${props.acupointId}`)
  }
}
</script>

<template>
  <div v-if="acupoint" :class="['acupoint-card', { 'acupoint-compact': compact }]">
    <div class="card-header">
      <h3 class="acupoint-name">{{ acupoint.name }}</h3>
      <span class="acupoint-pinyin">{{ acupoint.pinyin }}</span>
    </div>

    <p class="acupoint-meridian">{{ acupoint.meridian }}</p>

    <template v-if="!compact">
      <!-- Reference image — traditional medical illustration style -->
      <div v-if="acupoint.image" class="acupoint-image-wrap">
        <img
          :src="acupoint.image"
          :alt="acupoint.name + '穴位参考图'"
          class="acupoint-image"
          loading="lazy"
          @error="($event.target as HTMLImageElement).style.display='none'"
        />
      </div>

      <p class="acupoint-location">
        <strong>位置：</strong>{{ acupoint.location }}
      </p>

      <div class="acupoint-benefits">
        <strong>功效：</strong>
        <span v-for="b in acupoint.benefits" :key="b" class="benefit-tag">{{ b }}</span>
      </div>

      <p class="acupoint-method">
        <strong>按法：</strong>{{ acupoint.massageMethod }}，{{ acupoint.duration }}
      </p>

      <p v-if="acupoint.precautions.length" class="acupoint-precautions">
        <strong>注意：</strong>{{ acupoint.precautions.join('；') }}
      </p>
    </template>

    <!-- Compact reference image (shown in chat recommendations) -->
    <div v-if="compact && acupoint.image" class="compact-image-wrap">
      <img
        :src="acupoint.image"
        :alt="acupoint.name + '参考图'"
        class="compact-image"
        loading="lazy"
        @error="($event.target as HTMLImageElement).style.display='none'"
      />
    </div>

    <!-- Reason from AI recommendation -->
    <p v-if="reason" class="acupoint-reason">"{{ reason }}"</p>

    <!-- Camera detection CTA -->
    <button
      v-if="acupoint.upperBodyDetectable"
      class="camera-cta"
      @click="goToCamera"
    >
      📷 摄像头指导按压
    </button>
    <div v-else class="no-camera">
      此穴位请参考图示自行按压
    </div>
  </div>
</template>

<style scoped>
.acupoint-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  transition: all var(--transition-fast);
}

.acupoint-card:hover {
  border-color: var(--color-herb-light);
  box-shadow: var(--shadow-md);
}

.acupoint-compact {
  padding: var(--space-md);
}

.compact-image-wrap {
  margin-top: var(--space-sm);
  border-radius: 3px;
  overflow: hidden;
  background: var(--color-paper);
  border: 1px solid var(--color-rule-light);
}

.compact-image {
  width: 100%;
  display: block;
  max-height: 140px;
  object-fit: contain;
}

.card-header {
  display: flex;
  align-items: baseline;
  gap: var(--space-sm);
}

.acupoint-name {
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--color-ink);
}

.acupoint-pinyin {
  font-size: 0.8rem;
  color: var(--color-ink-muted);
  font-style: italic;
}

.acupoint-meridian {
  font-size: 0.85rem;
  color: var(--color-herb-dark);
  margin-top: 2px;
}

.acupoint-image-wrap {
  margin-top: var(--space-md);
  border-radius: 3px;
  overflow: hidden;
  background: var(--color-paper-dark);
  border: 1px solid var(--color-rule-light);
  padding: var(--space-sm);
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.acupoint-image-wrap:hover {
  border-color: var(--color-rule);
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.acupoint-image-wrap:hover .acupoint-image {
  transform: scale(1.03);
}

.acupoint-image {
  width: 100%;
  display: block;
  border-radius: 2px;
  transition: transform var(--duration-slow) var(--ease-out-expo);
}

.acupoint-location {
  font-size: 0.9rem;
  color: var(--color-ink-light);
  margin-top: var(--space-sm);
  line-height: 1.6;
}

.acupoint-benefits {
  margin-top: var(--space-sm);
  font-size: 0.9rem;
  color: var(--color-ink-light);
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 4px;
}

.benefit-tag {
  padding: 2px 8px;
  background: var(--color-bg-alt);
  border-radius: var(--radius-sm);
  font-size: 0.8rem;
  color: var(--color-herb-dark);
}

.acupoint-method {
  font-size: 0.9rem;
  color: var(--color-ink-light);
  margin-top: var(--space-sm);
  line-height: 1.6;
}

.acupoint-precautions {
  font-size: 0.85rem;
  color: var(--color-cinnabar-light);
  margin-top: var(--space-sm);
}

.acupoint-reason {
  font-family: var(--font-display);
  font-size: 0.9rem;
  color: var(--color-cinnabar);
  margin-top: var(--space-sm);
  font-style: italic;
}

.camera-cta {
  margin-top: var(--space-md);
  width: 100%;
  padding: 10px;
  background: var(--color-herb);
  color: white;
  font-size: 0.9rem;
  font-weight: 500;
  border-radius: var(--radius-md);
  transition: background var(--transition-fast);
}

.camera-cta:hover {
  background: var(--color-herb-dark);
}

.no-camera {
  margin-top: var(--space-sm);
  font-size: 0.8rem;
  color: var(--color-ink-muted);
  text-align: center;
  padding: 8px;
  background: var(--color-bg-alt);
  border-radius: var(--radius-sm);
}
</style>
