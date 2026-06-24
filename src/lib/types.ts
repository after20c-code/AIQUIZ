export interface QuizSet {
  id: string
  title: string
  description: string
  createdAt: Date
  status: 'draft' | 'active' | 'closed'
  startDate: Date | null
  endDate: Date | null
  settings: QuizSettings
  accessCode: string
  shareUrl: string
}

export interface QuizSettings {
  questionCount: number
  difficulty: 'easy' | 'medium' | 'hard'
  questionType: 'multiple' | 'short' | 'mixed'
  timerSeconds: number
  retryLimit: number | null
}

export interface Question {
  id: string
  order: number
  type: 'multiple' | 'short'
  question: string
  options: string[]
  answer: string
  explanation: string
  imageUrl?: string       // DALL-E로 생성된 이미지 URL (선택)
  imagePrompt?: string    // 이미지 생성에 사용된 프롬프트
  createdAt?: Date
}

export interface Submission {
  id: string
  nickname: string
  department: string | null
  score: number
  totalQuestions: number
  totalTimeMs: number
  submittedAt: Date
  answers: AnswerRecord[]
}

export interface AnswerRecord {
  questionId: string
  selectedAnswer: string
  isCorrect: boolean
  timeSpentMs: number
}

export interface LeaderboardEntry {
  rank: number
  nickname: string
  department: string | null
  score: number
  totalTimeMs: number
  submittedAt: Date
}

export interface GenerateQuestionsRequest {
  inputType: 'topic' | 'text' | 'pdf'
  content: string | null
  pdfStoragePath: string | null
  settings: {
    questionCount: number
    difficulty: string
    questionType: string
    language: string
  }
}

export interface SubmitQuizRequest {
  setId: string
  nickname: string
  department: string | null
  answers: {
    questionId: string
    selectedAnswer: string
    timeSpentMs: number
  }[]
}

export interface SubmitQuizResponse {
  submissionId: string
  score: number
  totalQuestions: number
  totalTimeMs: number
  rank: number
  results: {
    questionId: string
    isCorrect: boolean
    correctAnswer: string
    explanation: string
  }[]
}
