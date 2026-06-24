import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useParticipantStore } from '../../store/useStore'

export default function NicknameInput() {
  const { setId } = useParams<{ setId: string }>()
  const navigate = useNavigate()
  const { setNickname } = useParticipantStore()
  const [nickname, setNicknameInput] = useState('')
  const [department, setDepartment] = useState('')
  const [error, setError] = useState('')

  const handleStart = () => {
    if (nickname.trim().length < 2) {
      setError('닉네임은 2자 이상 입력해주세요.')
      return
    }
    if (nickname.trim().length > 10) {
      setError('닉네임은 10자 이하로 입력해주세요.')
      return
    }
    setNickname(nickname.trim(), department.trim())
    navigate(`/quiz/${setId}/play`)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">👤</div>
          <h1 className="text-2xl font-bold text-gray-800">참여자 정보 입력</h1>
          <p className="text-gray-500 mt-1">퀴즈에 참여하기 위한 정보를 입력해주세요</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              닉네임 <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="2~10자 입력"
              value={nickname}
              onChange={(e) => { setNicknameInput(e.target.value); setError('') }}
              onKeyDown={(e) => e.key === 'Enter' && handleStart()}
              maxLength={10}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-lg"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              부서/팀 <span className="text-gray-400 font-normal">(선택)</span>
            </label>
            <input
              type="text"
              placeholder="예: 개발팀"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            onClick={handleStart}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-lg transition-colors active:scale-95"
          >
            퀴즈 시작
          </button>
        </div>

        <button
          onClick={() => navigate(-1)}
          className="mt-4 w-full text-gray-400 hover:text-gray-600 text-sm"
        >
          ← 돌아가기
        </button>
      </div>
    </div>
  )
}
