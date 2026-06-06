<script setup lang="ts">
defineProps<{
  size?: 'small' | 'large'
}>()
</script>

<template>
  <div :class="['avatar', size === 'large' ? 'avatar-large' : 'avatar-small']">
    <div :class="['avatar-frame', size === 'large' ? 'frame-large' : 'frame-small']">
      <img
        src="/doctor-avatar.jpg"
        alt="沈大夫"
        class="avatar-img"
      />
    </div>

    <!-- Speech bubble indicator -->
    <div v-if="size === 'large'" class="speech-dots">
      <span class="dot"></span>
      <span class="dot"></span>
      <span class="dot"></span>
    </div>
  </div>
</template>

<style scoped>
.avatar {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.avatar-frame {
  overflow: hidden;
  border-radius: 50%;
  flex-shrink: 0;
}

.frame-large {
  width: 200px;
  height: 200px;
  border: 3px solid var(--color-rule);
  box-shadow: var(--shadow-md);
}

.frame-small {
  width: 44px;
  height: 44px;
  border: 2px solid var(--color-rule-light);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Speech bubble dots */
.speech-dots {
  display: flex;
  gap: 6px;
  margin-top: 12px;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-cinnabar);
  opacity: 0.4;
  animation: blink 1.4s ease-in-out infinite;
}
.dot:nth-child(2) { animation-delay: 0.2s; }
.dot:nth-child(3) { animation-delay: 0.4s; }
</style>
