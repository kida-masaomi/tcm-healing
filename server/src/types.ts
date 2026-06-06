export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface EmotionAnalysis {
  primaryEmotion: string;
  secondaryEmotions: string[];
  tcmPattern: string;
  qiStatus: string;
  fiveElement: string;
  yinYangBalance: string;
  confidence: number;
  summary: string;
}

export interface AcupointRecommendation {
  acupointId: string;
  reason: string;
  priority: number;
}

export interface WellnessPlan {
  dailyRoutine: string[];
  dietAdvice: string[];
  exerciseAdvice: string[];
  meditationGuide: string;
  followUpNotes: string;
}

export interface AnalysisResponse {
  analysis: EmotionAnalysis;
  recommendedAcupoints: AcupointRecommendation[];
  prescription: {
    diagnosis: string;
    doctorAdvice: string;
    wellnessPlan: WellnessPlan;
  };
}
