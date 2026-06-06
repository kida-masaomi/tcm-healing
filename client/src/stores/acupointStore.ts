import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { acupointsData, getAcupointById } from '@/data/acupoints'
import type { Acupoint } from '@/types/acupoint'

export const useAcupointStore = defineStore('acupoint', () => {
  const acupoints = ref<Acupoint[]>(acupointsData)
  const activeAcupointId = ref<string | null>(null)

  const activeAcupoint = computed(() =>
    activeAcupointId.value ? getAcupointById(activeAcupointId.value) ?? null : null
  )

  const detectableAcupoints = computed(() =>
    acupoints.value.filter((a) => a.upperBodyDetectable)
  )

  function setActive(id: string) {
    activeAcupointId.value = id
  }

  return { acupoints, activeAcupointId, activeAcupoint, detectableAcupoints, setActive }
})
