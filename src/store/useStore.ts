import { create } from 'zustand'
import type { Question, QuizSet, SubmitQuizResponse } from '../lib/types'

interface ParticipantState {
  nickname: string
  department: string
  setNickname: (nickname: string, department: string) => void
}

interface QuizState {
  currentSet: QuizSet | null
  questions: Question[]
  currentQuestionIndex: number
  answers: { questionId: string; selectedAnswer: string; timeSpentMs: number }[]
  startTime: number | null
  questionStartTime: number | null
  submissionResult: SubmitQuizResponse | null

  setCurrentSet: (set: QuizSet) => void
  setQuestions: (questions: Question[]) => void
  startQuiz: () => void
  answerQuestion: (questionId: string, answer: string, timeSpentMs: number) => void
  nextQuestion: () => void
  setSubmissionResult: (result: SubmitQuizResponse) => void
  resetQuiz: () => void
}

interface AdminState {
  isAdmin: boolean
  pendingQuestions: Question[]
  checkAdmin: () => void
  loginAdmin: (password: string) => boolean
  logoutAdmin: () => void
  setPendingQuestions: (questions: Question[]) => void
  updatePendingQuestion: (index: number, question: Partial<Question>) => void
  removePendingQuestion: (index: number) => void
}

export const useParticipantStore = create<ParticipantState>((set) => ({
  nickname: '',
  department: '',
  setNickname: (nickname, department) => set({ nickname, department }),
}))

export const useQuizStore = create<QuizState>((set) => ({
  currentSet: null,
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  startTime: null,
  questionStartTime: null,
  submissionResult: null,

  setCurrentSet: (currentSet) => set({ currentSet }),
  setQuestions: (questions) => set({ questions }),
  startQuiz: () =>
    set({ currentQuestionIndex: 0, answers: [], startTime: Date.now(), questionStartTime: Date.now() }),
  answerQuestion: (questionId, selectedAnswer, timeSpentMs) =>
    set((state) => ({
      answers: [...state.answers, { questionId, selectedAnswer, timeSpentMs }],
    })),
  nextQuestion: () =>
    set((state) => ({
      currentQuestionIndex: state.currentQuestionIndex + 1,
      questionStartTime: Date.now(),
    })),
  setSubmissionResult: (submissionResult) => set({ submissionResult }),
  resetQuiz: () =>
    set({
      currentQuestionIndex: 0,
      answers: [],
      startTime: null,
      questionStartTime: null,
      submissionResult: null,
    }),
}))

export const useAdminStore = create<AdminState>((set) => ({
  isAdmin: false,
  pendingQuestions: [],

  checkAdmin: () => {
    const isAdmin = sessionStorage.getItem('isAdmin') === 'true'
    set({ isAdmin })
  },
  loginAdmin: (password) => {
    const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD
    if (password === adminPassword) {
      sessionStorage.setItem('isAdmin', 'true')
      set({ isAdmin: true })
      return true
    }
    return false
  },
  logoutAdmin: () => {
    sessionStorage.removeItem('isAdmin')
    set({ isAdmin: false })
  },
  setPendingQuestions: (pendingQuestions) => set({ pendingQuestions }),
  updatePendingQuestion: (index, updated) =>
    set((state) => {
      const questions = [...state.pendingQuestions]
      questions[index] = { ...questions[index], ...updated }
      return { pendingQuestions: questions }
    }),
  removePendingQuestion: (index) =>
    set((state) => ({
      pendingQuestions: state.pendingQuestions.filter((_, i) => i !== index),
    })),
}))
