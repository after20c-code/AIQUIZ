import { useNavigate } from 'react-router-dom'

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center mb-12">
        <div className="text-6xl mb-4">🧠</div>
        <h1 className="text-4xl font-bold text-indigo-700 mb-2">AI 퀴즈</h1>
        <p className="text-gray-500 text-lg">AI가 만드는 스마트 학습 퀴즈</p>
      </div>

      <div className="w-full max-w-sm space-y-4">
        <button
          onClick={() => navigate('/quiz')}
          className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl text-lg shadow-lg transition-all active:scale-95"
        >
          퀴즈 참여하기
        </button>
        <button
          onClick={() => navigate('/admin/login')}
          className="w-full py-4 px-6 bg-white hover:bg-gray-50 text-gray-600 font-semibold rounded-2xl text-lg shadow border border-gray-200 transition-all active:scale-95"
        >
          관리자 로그인
        </button>
      </div>
    </div>
  )
}
