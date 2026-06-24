import { useNavigate, useParams } from 'react-router-dom'
import { useQuizStore } from '../../store/useStore'

export default function Results() {
  const { setId } = useParams<{ setId: string }>()
  const navigate = useNavigate()
  const { submissionResult, questions, currentSet } = useQuizStore()

  if (!submissionResult) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">결과 데이터가 없습니다.</p>
          <button onClick={() => navigate('/quiz')} className="mt-4 text-indigo-600">
            퀴즈 목록으로
          </button>
        </div>
      </div>
    )
  }

  const { score, totalQuestions, totalTimeMs, rank, results } = submissionResult
  const percentage = Math.round((score / totalQuestions) * 100)
  const totalSeconds = Math.round(totalTimeMs / 1000)

  const getEmoji = () => {
    if (percentage >= 90) return '🏆'
    if (percentage >= 70) return '🎉'
    if (percentage >= 50) return '👍'
    return '💪'
  }

  return (
    <div className="min-h-screen p-6 pb-20">
      {/* 결과 요약 */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white text-center mb-6">
        <div className="text-5xl mb-2">{getEmoji()}</div>
        <h1 className="text-3xl font-bold mb-1">{score} / {totalQuestions}</h1>
        <p className="text-indigo-200 text-lg">{percentage}% 정답</p>
        <div className="flex justify-center gap-6 mt-4 text-sm text-indigo-200">
          <span>⏱ {totalSeconds}초</span>
          <span>🏅 {rank}위</span>
        </div>
      </div>

      {/* 문제별 결과 */}
      <h2 className="font-bold text-gray-700 text-lg mb-3">문제별 결과</h2>
      <div className="space-y-3 mb-6">
        {results.map((r, idx) => {
          const q = questions.find((q) => q.id === r.questionId)
          return (
            <div
              key={r.questionId}
              className={`bg-white rounded-2xl p-4 border-l-4 ${
                r.isCorrect ? 'border-green-400' : 'border-red-400'
              } shadow-sm`}
            >
              <div className="flex items-start gap-3">
                <span className={`text-xl ${r.isCorrect ? '✅' : '❌'}`}>
                  {r.isCorrect ? '✅' : '❌'}
                </span>
                <div className="flex-1">
                  <p className="font-medium text-gray-800 mb-1">
                    <span className="text-gray-400 text-sm mr-1">Q{idx + 1}.</span>
                    {q?.question}
                  </p>
                  {!r.isCorrect && (
                    <p className="text-red-500 text-sm">
                      정답: <span className="font-medium">{r.correctAnswer}</span>
                    </p>
                  )}
                  <p className="text-gray-500 text-sm mt-1 bg-gray-50 rounded-lg p-2">
                    💡 {r.explanation}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 버튼 */}
      <div className="space-y-3">
        <button
          onClick={() => navigate(`/leaderboard/${setId}`)}
          className="w-full py-4 bg-white border-2 border-indigo-200 text-indigo-600 font-bold rounded-2xl hover:bg-indigo-50 transition-colors"
        >
          리더보드 확인
        </button>
        <button
          onClick={() => navigate(`/quiz/${setId}/join`)}
          className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-colors"
        >
          다시 도전
        </button>
        <button
          onClick={() => navigate('/quiz')}
          className="w-full py-3 text-gray-400 hover:text-gray-600"
        >
          퀴즈 목록으로
        </button>
      </div>
    </div>
  )
}
