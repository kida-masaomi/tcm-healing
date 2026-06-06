export type TargetRegion = 'hand' | 'wrist' | 'forearm' | 'chest' | 'lower_body' | 'head'

export interface Acupoint {
  id: string
  name: string
  pinyin: string
  meridian: string
  location: string
  image?: string
  benefits: string[]
  massageMethod: string
  duration: string
  precautions: string[]
  upperBodyDetectable: boolean
  detection: AcupointDetection | null
}

export interface AcupointDetection {
  targetRegion: TargetRegion
  description: string
  mediaPipeTask: 'hands' | 'pose' | 'both'
}

export interface AcupointRecommendation {
  acupointId: string
  reason: string
  priority: number
}
