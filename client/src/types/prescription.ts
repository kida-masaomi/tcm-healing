import type { EmotionAnalysis } from './emotion'
import type { AcupointRecommendation } from './acupoint'

export interface WellnessPlan {
  dailyRoutine: string[]
  dietAdvice: string[]
  exerciseAdvice: string[]
  meditationGuide: string
  followUpNotes: string
}

export interface Prescription {
  id: string
  date: string
  diagnosis: string
  emotionAnalysis: EmotionAnalysis
  acupoints: AcupointRecommendation[]
  wellnessPlan: WellnessPlan
  doctorAdvice: string
}
