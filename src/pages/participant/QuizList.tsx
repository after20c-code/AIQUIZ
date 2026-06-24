import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import type { QuizSet } from '../../lib/types'

export default function QuizList() {
  const navigate = useNavigate()
  const [quizSets, setQuizSets] = useState<QuizSet[]>([])
  const [loading, setLoading] = useState(true)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [showCodeInput, setShowCodeInput] = useState(false)

  useEffect(() => {
    const fetchSets = async () => {
      try {
        const q = query(collection(db, 'quizSets'), where('status', '==', 'active'))
        const snapshot = await getDocs(q)
        const sets = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          startDate: doc.data().startDate?.toDate() ?? null,
          endDate: doc.data().endDate?.toDate() ?? null,
        })) as QuizSet[]
        // 최신순 정렬
        sets.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))
        setQuizSets(sets)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchSets()
  }, [])

  const handleCodeJoin = async () => {
    if (!code.trim()) return
    try {
      const q = query(
        collection(db, 'quizSets'),
        where('accessCode', '==', code.toUpperCase()),
        where('status', '==', 'active')
      )
      const snapshot = await getDocs(q)
      if (snapshot.empty) {
        setCodeError('유효하지 않은 코드입니다.')
        return
      }
      navigate(`/quiz/${snapshot.docs[0].id}/join`)
    } catch {
      setCodeError('오류가 발생했습니다. 다시 시도해주세요.')
    }
  }

  const difficultyLabel: Record<string, string> = {
    easy: '쉬움', medium: '보통', hard: '어려움',
  }
  const difficultyColor: Record<string, string> = {
    easy: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    hard: 'bg-red-100 text-red-700',
  }
  const typeLabel: Record<string, string> = {
    multiple: '객관식', short: '단답형', mixed: '혼합',
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-3 sticky top-0 z-10">
        <button
          onClick={() => navigate('/')}
          className="text-gray-400 hover:text-gray-600 text-xl font-light"
        >
          ←
        </button>
        <h1 className="text-xl font-bold text-gray-800">퀴즈 목록</h1>
      </div>

      <div className="p-5 space-y-4">
        {/* 퀴즈 목록 */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-300">
            <div className="text-5xl mb-3 animate-pulse">📋</div>
            <p>퀴즈를 불러오는 중...</p>
          </div>
        ) : quizSets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-300">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-gray-400">공개된 퀴즈가 없습니다.</p>
            <p className="text-sm text-gray-300 mt-1">코드가 있다면 아래에서 입력하세요.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400 font-medium px-1">
              {quizSets.length}개의 퀴즈가 있습니다. 탭하여 참여하세요.
            </p>
            <div className="space-y-3">
              {quizSets.map((set) => (
                <QuizCard
                  key={set.id}
                  set={set}
                  difficultyLabel={difficultyLabel}
                  difficultyColor={difficultyColor}
                  typeLabel={typeLabel}
                  onJoin={() => navigate(`/quiz/${set.id}/join`)}
                />
              ))}
            </div>
          </>
        )}

        {/* 구분선 */}
        <div className="flex items-center gap-3 py-2">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400">또는</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* 코드 입장 토글 */}
        {!showCodeInput ? (
          <button
            onClick={() => setShowCodeInput(true)}
            className="w-full py-3 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 hover:border-indigo-300 hover:text-indigo-500 transition-colors text-sm font-medium"
          >
            🔑 세트 코드로 입장
          </button>
        ) : (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-600">세트 코드 입력</p>
              <button
                onClick={() => { setShowCodeInput(false); setCode(''); setCodeError('') }}
                className="text-gray-300 hover:text-gray-500 text-lg"
              >
                ✕
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="예: QUIZ01"
                value={code}
                onChange={(e) => { setCode(e.target.value.toUpperCase()); setCodeError('') }}
                onKeyDown={(e) => e.key === 'Enter' && handleCodeJoin()}
                maxLength={6}
                autoFocus
                className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-center font-mono font-bold tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-indigo-400 text-lg"
              />
              <button
                onClick={handleCodeJoin}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
              >
                입장
              </button>
            </div>
            {codeError && <p className="text-red-500 text-sm mt-2">{codeError}</p>}
          </div>
        )}
      </div>
    </div>
  )
}

function QuizCard({
  set, difficultyLabel, difficultyColor, typeLabel, onJoin,
}: {
  set: QuizSet
  difficultyLabel: Record<string, string>
  difficultyColor: Record<string, string>
  typeLabel: Record<string, string>
  onJoin: () => void
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:border-indigo-200 transition-all">
      {/* 카드 본문 */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-gray-800 text-base leading-snug flex-1">{set.title}</h3>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${difficultyColor[set.settings.difficulty]}`}>
            {difficultyLabel[set.settings.difficulty]}
          </span>
        </div>

        {set.description && (
          <p className="text-gray-400 text-sm mb-3 leading-relaxed">{set.description}</p>
        )}

        <div className="flex flex-wrap gap-2 text-xs text-gray-400">
          <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg">
            📝 {set.settings.questionCount}문제
          </span>
          <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg">
            ⏱ {set.settings.timerSeconds}초/문제
          </span>
          <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg">
            {typeLabel[set.settings.questionType] ?? set.settings.questionType}
          </span>
          {set.settings.retryLimit === null ? (
            <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg">재도전 무제한</span>
          ) : (
            <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg">재도전 {set.settings.retryLimit}회</span>
          )}
        </div>
      </div>

      {/* 참여 버튼 */}
      <button
        onClick={onJoin}
        className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-base transition-colors"
      >
        참여하기 →
      </button>
    </div>
  )
}
