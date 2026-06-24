import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { collection, getDocs, doc, getDoc, query, orderBy } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { useQuizStore, useParticipantStore } from '../../store/useStore'
import { submitQuizClient } from '../../lib/submitQuiz'
import type { QuizSet, Question } from '../../lib/types'
import Timer from '../../components/Timer'

export default function QuizPlay() {
  const { setId } = useParams<{ setId: string }>()
  const navigate = useNavigate()
  const { nickname, department } = useParticipantStore()
  const {
    currentSet, questions, currentQuestionIndex,
    setCurrentSet, setQuestions, startQuiz,
    answerQuestion, nextQuestion, setSubmissionResult, resetQuiz
  } = useQuizStore()

  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<string | null>(null)
  const [timerKey, setTimerKey] = useState(0)
  const [showTimeout, setShowTimeout] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!nickname) {
      navigate(`/quiz/${setId}/join`, { replace: true })
      return
    }
    const fetchQuiz = async () => {
      const setDoc = await getDoc(doc(db, 'quizSets', setId!))
      if (!setDoc.exists()) { navigate('/quiz', { replace: true }); return }
      const quizSet = { id: setDoc.id, ...setDoc.data(), createdAt: setDoc.data().createdAt?.toDate() } as QuizSet
      setCurrentSet(quizSet)

      const q = query(collection(db, 'quizSets', setId!, 'questions'), orderBy('order'))
      const snapshot = await getDocs(q)
      const qs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Question[]
      setQuestions(qs)
      resetQuiz()
      startQuiz()
      setLoading(false)
    }
    fetchQuiz()
  }, [setId])

  const currentQuestion = questions[currentQuestionIndex]

  const handleAnswer = useCallback((answer: string) => {
    if (selected !== null || !currentQuestion) return
    const timeSpentMs = Date.now() - (useQuizStore.getState().questionStartTime ?? Date.now())
    setSelected(answer)
    answerQuestion(currentQuestion.id, answer, timeSpentMs)

    setTimeout(() => {
      setSelected(null)
      setTimerKey((k) => k + 1)
      if (currentQuestionIndex < questions.length - 1) {
        nextQuestion()
      } else {
        handleSubmit()
      }
    }, 800)
  }, [selected, currentQuestion, currentQuestionIndex, questions.length])

  const handleTimeout = useCallback(() => {
    if (selected !== null || !currentQuestion) return
    setShowTimeout(true)
    const timeSpentMs = currentSet?.settings.timerSeconds ? currentSet.settings.timerSeconds * 1000 : 30000
    answerQuestion(currentQuestion.id, '', timeSpentMs)

    setTimeout(() => {
      setShowTimeout(false)
      setSelected(null)
      setTimerKey((k) => k + 1)
      if (currentQuestionIndex < questions.length - 1) {
        nextQuestion()
      } else {
        handleSubmit()
      }
    }, 800)
  }, [selected, currentQuestion, currentSet, currentQuestionIndex, questions.length])

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const { answers, currentSet: set } = useQuizStore.getState()
      const result = await submitQuizClient({
        setId: set!.id,
        nickname,
        department: department || null,
        answers,
      })
      setSubmissionResult(result)
      navigate(`/quiz/${setId}/results`, { replace: true })
    } catch (e) {
      console.error(e)
      navigate(`/quiz/${setId}/results`, { replace: true })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-gray-400">
          <div className="text-4xl mb-2">⏳</div>
          <p>퀴즈를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (submitting) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-gray-400">
          <div className="text-4xl mb-2">📊</div>
          <p>결과를 계산 중...</p>
        </div>
      </div>
    )
  }

  if (!currentQuestion) return null

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className="min-h-screen flex flex-col p-4">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm text-gray-400">{currentSet?.title}</p>
          <p className="font-bold text-gray-700">
            {currentQuestionIndex + 1} / {questions.length}
          </p>
        </div>
        <Timer
          key={timerKey}
          seconds={currentSet?.settings.timerSeconds ?? 30}
          onTimeout={handleTimeout}
          isActive={selected === null && !showTimeout}
        />
      </div>

      {/* 진행률 */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div
          className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* 문제 */}
      <div className="flex-1">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4 relative overflow-hidden">
          {showTimeout && (
            <div className="absolute inset-0 bg-red-500 bg-opacity-90 flex items-center justify-center rounded-2xl z-10">
              <p className="text-white text-2xl font-bold">시간 초과!</p>
            </div>
          )}
          {/* 이미지 문제 */}
          {currentQuestion.imageUrl && (
            <div className="relative">
              <img
                src={currentQuestion.imageUrl}
                alt="문제 관련 이미지"
                className="w-full object-cover max-h-52 rounded-t-2xl"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
              <span className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-0.5 rounded-full">
                🖼️ 이미지 문제
              </span>
            </div>
          )}
          <div className="p-5">
            <p className="text-gray-800 text-lg font-medium leading-relaxed">
              {currentQuestion.question}
            </p>
          </div>
        </div>

        {/* 보기 */}
        {currentQuestion.type === 'multiple' ? (
          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              let className = 'w-full text-left p-4 rounded-xl border-2 font-medium transition-all active:scale-[0.98] '
              if (selected === null) {
                className += 'border-gray-200 bg-white hover:border-indigo-400 hover:bg-indigo-50'
              } else if (option === selected) {
                className += 'border-indigo-500 bg-indigo-50 text-indigo-700'
              } else {
                className += 'border-gray-100 bg-gray-50 text-gray-400'
              }
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(option)}
                  disabled={selected !== null}
                  className={className}
                >
                  <span className="text-gray-400 mr-2">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {option}
                </button>
              )
            })}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const val = (e.currentTarget.elements.namedItem('answer') as HTMLInputElement).value
              if (val.trim()) handleAnswer(val.trim())
            }}
            className="space-y-3"
          >
            <input
              name="answer"
              type="text"
              placeholder="답을 입력하세요"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-400 text-lg"
              autoFocus
            />
            <button
              type="submit"
              className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl text-lg"
            >
              제출
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
