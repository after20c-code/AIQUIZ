import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { useAdminStore } from '../../store/useStore'
import type { QuizSet } from '../../lib/types'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { logoutAdmin } = useAdminStore()
  const [quizSets, setQuizSets] = useState<QuizSet[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      const q = query(collection(db, 'quizSets'), orderBy('createdAt', 'desc'))
      const snapshot = await getDocs(q)
      const sets = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate(),
      })) as QuizSet[]
      setQuizSets(sets)
      setLoading(false)
    }
    fetch()
  }, [])

  const statusLabel: Record<string, string> = {
    draft: '초안', active: '공개', closed: '종료',
  }
  const statusColor: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600',
    active: 'bg-green-100 text-green-700',
    closed: 'bg-red-100 text-red-600',
  }

  return (
    <div className="min-h-screen p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">관리자 대시보드</h1>
          <p className="text-gray-400 text-sm">퀴즈 세트 관리</p>
        </div>
        <button
          onClick={() => { logoutAdmin(); navigate('/') }}
          className="text-sm text-gray-400 hover:text-gray-600"
        >
          로그아웃
        </button>
      </div>

      <button
        onClick={() => navigate('/admin/create')}
        className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-lg mb-6 transition-colors active:scale-95 flex items-center justify-center gap-2"
      >
        <span>+</span> 퀴즈 세트 생성
      </button>

      {loading ? (
        <div className="text-center py-12 text-gray-400">불러오는 중...</div>
      ) : quizSets.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">📝</div>
          <p>아직 퀴즈 세트가 없습니다.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {quizSets.map((set) => (
            <div
              key={set.id}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-gray-800 flex-1 mr-2">{set.title}</h3>
                <span className={`text-xs font-medium px-2 py-1 rounded-full shrink-0 ${statusColor[set.status]}`}>
                  {statusLabel[set.status]}
                </span>
              </div>
              <div className="flex gap-3 text-xs text-gray-400 mb-3">
                <span>📝 {set.settings.questionCount}문제</span>
                <span>⏱ {set.settings.timerSeconds}초</span>
                <span className="font-mono bg-gray-100 px-2 py-0.5 rounded font-bold tracking-wider">
                  {set.accessCode}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/leaderboard/${set.id}`)}
                  className="flex-1 py-2 text-sm bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl transition-colors"
                >
                  리더보드
                </button>
                <button
                  onClick={() => {
                    const url = `${window.location.origin}/quiz/${set.id}/join`
                    navigator.clipboard.writeText(url)
                    alert('링크가 복사되었습니다!')
                  }}
                  className="flex-1 py-2 text-sm bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl transition-colors"
                >
                  링크 복사
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
