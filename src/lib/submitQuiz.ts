import {
  collection, addDoc, doc, getDoc, setDoc, serverTimestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import type { SubmitQuizResponse } from './types'

interface SubmitArgs {
  setId: string
  nickname: string
  department: string | null
  answers: { questionId: string; selectedAnswer: string; timeSpentMs: number }[]
}

export async function submitQuizClient(args: SubmitArgs): Promise<SubmitQuizResponse> {
  const { setId, nickname, department, answers } = args

  // 문제 정답 가져오기
  const questionMap: Record<string, { answer: string; explanation: string }> = {}
  for (const a of answers) {
    const qDoc = await getDoc(doc(db, 'quizSets', setId, 'questions', a.questionId))
    if (qDoc.exists()) {
      questionMap[a.questionId] = {
        answer: qDoc.data().answer,
        explanation: qDoc.data().explanation,
      }
    }
  }

  // 채점
  let score = 0
  const results = answers.map((a) => {
    const q = questionMap[a.questionId]
    const isCorrect = q ? a.selectedAnswer.trim() === q.answer.trim() : false
    if (isCorrect) score++
    return {
      questionId: a.questionId,
      isCorrect,
      correctAnswer: q?.answer ?? '',
      explanation: q?.explanation ?? '',
    }
  })

  const totalTimeMs = answers.reduce((sum, a) => sum + a.timeSpentMs, 0)
  const totalQuestions = answers.length

  // 제출 저장
  const submissionRef = await addDoc(
    collection(db, 'quizSets', setId, 'submissions'),
    {
      nickname,
      department: department ?? null,
      score,
      totalQuestions,
      totalTimeMs,
      submittedAt: serverTimestamp(),
      answers: answers.map((a, i) => ({
        questionId: a.questionId,
        selectedAnswer: a.selectedAnswer,
        isCorrect: results[i].isCorrect,
        timeSpentMs: a.timeSpentMs,
      })),
    }
  )

  // 리더보드 업데이트
  const rank = await updateLeaderboard(setId, { nickname, department, score, totalTimeMs })

  return {
    submissionId: submissionRef.id,
    score,
    totalQuestions,
    totalTimeMs,
    rank,
    results,
  }
}

async function updateLeaderboard(
  setId: string,
  entry: { nickname: string; department: string | null; score: number; totalTimeMs: number }
): Promise<number> {
  const lbRef = doc(db, 'leaderboards', setId)
  const lbSnap = await getDoc(lbRef)

  type RankEntry = {
    rank: number
    nickname: string
    department: string | null
    score: number
    totalTimeMs: number
    submittedAt: Date
  }

  let rankings: RankEntry[] = lbSnap.exists() ? (lbSnap.data()?.rankings ?? []) : []

  // 동일 닉네임 기존 기록 교체
  rankings = rankings.filter((r) => r.nickname !== entry.nickname)
  rankings.push({ ...entry, rank: 0, submittedAt: new Date() })

  // 정렬: 점수 내림차순, 시간 오름차순
  rankings.sort((a, b) =>
    b.score !== a.score ? b.score - a.score : a.totalTimeMs - b.totalTimeMs
  )

  rankings = rankings.slice(0, 50).map((r, i) => ({ ...r, rank: i + 1 }))

  await setDoc(lbRef, { updatedAt: serverTimestamp(), rankings })

  const myRank = rankings.findIndex((r) => r.nickname === entry.nickname) + 1
  return myRank || rankings.length
}
