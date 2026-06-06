export interface EmotionAnalysis {
  primaryEmotion: string
  secondaryEmotions: string[]
  tcmPattern: string
  qiStatus: string
  fiveElement: string
  yinYangBalance: string
  confidence: number
  summary: string
}

export interface EmotionDimension {
  label: string
  value: number
}
