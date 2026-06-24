import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useParticipantStore } from '../store/useStore'
import type { LeaderboardEntry } from '../lib/types'

export default function Leaderboard() {
  const { setId } = useParams<{ setId: string }>()
  const navigate = useNavigate()
  const { nickname } = useParticipantStore()
  const [rankings, setRankings] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!setId) return
    const unsubscribe = onSnapshot(doc(db, 'leaderboards', setId), (snapshot) => {
      if (snapshot.exists()) {
        setRankings(snapshot.data().rankings ?? [])
      }
      setLoading(false)
    })
    return () => unsubscribe()
  }, [setId])

  const formatTime = (ms: number) => {
    const s = Math.round(ms / 1000)
    return `${s}초`
  }

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return `#${rank}`
  }

  return (
    <div className="min-h-screen p-6">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600">
          ←
        </button>
        <h1 className="text-2xl font-bold text-gray-800">🏆 리더보드</h1>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">불러오는 중...</div>
      ) : rankings.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">📭</div>
          <p>아직 응시자가 없습니다.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {rankings.map((entry) => {
            const isMe = entry.nickname === nickname
            return (
              <div
                key={entry.rank}
                className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${
                  isMe
                    ? 'bg-indigo-50 border-2 border-indigo-300 shadow-md'
                    : 'bg-white border border-gray-100 shadow-sm'
                }`}
              >
                <div className="w-12 text-center">
                  <span className={`font-bold text-lg ${entry.rank <= 3 ? 'text-2xl' : 'text-gray-400'}`}>
                    {getRankBadge(entry.rank)}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold ${isMe ? 'text-indigo-700' : 'text-gray-800'}`}>
                      {entry.nickname}
                    </span>
                    {isMe && (
                      <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-medium">
                        나
                      </span>
                    )}
                    {entry.department && (
                      <span className="text-xs text-gray-400">{entry.department}</span>
                    )}
                  </div>
                  <span className="text-sm text-gray-400">{formatTime(entry.totalTimeMs)}</span>
                </div>
                <div className="text-right">
                  <div className={`font-bold text-lg ${isMe ? 'text-indigo-700' : 'text-gray-800'}`}>
                    {entry.score}점
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
