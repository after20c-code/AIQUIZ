import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminStore } from '../../store/useStore'

export default function AdminLogin() {
  const navigate = useNavigate()
  const { loginAdmin } = useAdminStore()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = () => {
    if (!password) return
    const ok = loginAdmin(password)
    if (ok) {
      navigate('/admin', { replace: true })
    } else {
      setError('비밀번호가 올바르지 않습니다.')
      setPassword('')
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🔐</div>
          <h1 className="text-2xl font-bold text-gray-800">관리자 로그인</h1>
          <p className="text-gray-400 mt-1 text-sm">교육담당자 전용</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호</label>
            <input
              type="password"
              placeholder="관리자 비밀번호 입력"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError('') }}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-lg"
              autoFocus
            />
          </div>
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <button
            onClick={handleLogin}
            className="w-full py-4 bg-gray-800 hover:bg-gray-900 text-white font-bold rounded-xl text-lg transition-colors"
          >
            로그인
          </button>
        </div>

        <button
          onClick={() => navigate('/')}
          className="mt-4 w-full text-gray-400 hover:text-gray-600 text-sm"
        >
          ← 메인으로
        </button>
      </div>
    </div>
  )
}
