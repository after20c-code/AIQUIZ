import * as admin from 'firebase-admin'
import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { setGlobalOptions } from 'firebase-functions/v2'
import OpenAI from 'openai'

admin.initializeApp()
const db = admin.firestore()

setGlobalOptions({ region: 'asia-northeast3' })

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// ─── generateQuestions ───────────────────────────────────────────────────────
export const generateQuestions = onCall(
  { timeoutSeconds: 120, memory: '512MiB' },
  async (request) => {
    const { inputType, content, settings } = request.data as {
      inputType: 'topic' | 'text' | 'pdf'
      content: string
      pdfStoragePath: string | null
      settings: {
        questionCount: number
        difficulty: string
        questionType: string
        language: string
      }
    }

    const difficultyMap: Record<string, string> = {
      easy: '쉬움',
      medium: '보통',
      hard: '어려움',
    }
    const typeMap: Record<string, string> = {
      multiple: 'multiple=객관식 4지선다',
      short: 'short=단답형',
      mixed: 'mixed=혼합(객관식과 단답형 적절히)',
    }

    const systemPrompt = `당신은 기업 교육용 퀴즈 문제를 생성하는 전문가입니다.
JSON 배열만 출력하세요. 다른 텍스트 없이.`

    const userPrompt = `[입력 내용]
${inputType === 'topic' ? `주제: ${content}` : `본문:\n${content.slice(0, 6000)}`}

[요구사항]
- 문제 수: ${settings.questionCount}개
- 난이도: ${difficultyMap[settings.difficulty] ?? settings.difficulty}
- 유형: ${typeMap[settings.questionType] ?? settings.questionType}
- 언어: 한국어

[출력 형식] JSON 배열만 출력하세요.
[
  {
    "order": 1,
    "type": "multiple",
    "question": "문제 내용",
    "options": ["보기1", "보기2", "보기3", "보기4"],
    "answer": "정답(options 중 하나)",
    "explanation": "해설 (2-3문장)"
  }
]

단답형 문제는 options를 빈 배열([])로 설정하세요.
[주의사항]
- 정답이 항상 특정 위치에 오지 않도록 무작위 배치
- 오답 보기는 그럴듯하게 작성
- 해설은 왜 정답인지 포함`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    })

    const rawContent = completion.choices[0].message.content ?? '[]'

    let questions: unknown[]
    try {
      const jsonMatch = rawContent.match(/\[[\s\S]*\]/)
      if (!jsonMatch) throw new Error('No JSON array found')
      questions = JSON.parse(jsonMatch[0])
    } catch {
      try {
        const parsed = JSON.parse(rawContent)
        questions = Array.isArray(parsed) ? parsed : (parsed.questions ?? [])
      } catch {
        throw new HttpsError('internal', '문제 파싱 오류')
      }
    }

    return { questions }
  }
)

// ─── submitQuiz ──────────────────────────────────────────────────────────────
export const submitQuiz = onCall(async (request) => {
  const { setId, nickname, department, answers } = request.data as {
    setId: string
    nickname: string
    department: string | null
    answers: { questionId: string; selectedAnswer: string; timeSpentMs: number }[]
  }

  const questionsSnap = await db
    .collection('quizSets')
    .doc(setId)
    .collection('questions')
    .get()

  const questionMap: Record<string, { answer: string; explanation: string }> = {}
  questionsSnap.docs.forEach((d) => {
    questionMap[d.id] = {
      answer: d.data().answer,
      explanation: d.data().explanation,
    }
  })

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

  const submissionRef = await db
    .collection('quizSets')
    .doc(setId)
    .collection('submissions')
    .add({
      nickname,
      department: department ?? null,
      score,
      totalQuestions,
      totalTimeMs,
      submittedAt: admin.firestore.FieldValue.serverTimestamp(),
      answers: answers.map((a, i) => ({
        questionId: a.questionId,
        selectedAnswer: a.selectedAnswer,
        isCorrect: results[i].isCorrect,
        timeSpentMs: a.timeSpentMs,
      })),
    })

  const rank = await updateLeaderboard(setId, {
    nickname,
    department: department ?? null,
    score,
    totalTimeMs,
    submittedAt: new Date(),
  })

  return {
    submissionId: submissionRef.id,
    score,
    totalQuestions,
    totalTimeMs,
    rank,
    results,
  }
})

async function updateLeaderboard(
  setId: string,
  entry: {
    nickname: string
    department: string | null
    score: number
    totalTimeMs: number
    submittedAt: Date
  }
): Promise<number> {
  const lbRef = db.collection('leaderboards').doc(setId)
  const lbSnap = await lbRef.get()
  let rankings: {
    rank: number
    nickname: string
    department: string | null
    score: number
    totalTimeMs: number
    submittedAt: Date
  }[] = lbSnap.exists ? (lbSnap.data()?.rankings ?? []) : []

  rankings = rankings.filter((r) => r.nickname !== entry.nickname)
  rankings.push({ ...entry, rank: 0 })

  rankings.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.totalTimeMs - b.totalTimeMs
  })

  rankings = rankings.slice(0, 50).map((r, i) => ({ ...r, rank: i + 1 }))

  await lbRef.set({
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    rankings,
  })

  const myRank = rankings.findIndex((r) => r.nickname === entry.nickname) + 1
  return myRank || rankings.length
}
