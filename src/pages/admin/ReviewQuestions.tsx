import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { collection, addDoc, doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { useAdminStore } from '../../store/useStore'
import type { Question } from '../../lib/types'

function generateAccessCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

export default function ReviewQuestions() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as {
    title: string
    description: string
    timerSeconds: number
    retryLimit: number | null
    questionCount: number
    difficulty: string
    questionType: string
  }

  const { pendingQuestions, updatePendingQuestion, removePendingQuestion } = useAdminStore()
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [accessCode, setAccessCode] = useState('')

  const handleSave = async () => {
    if (pendingQuestions.length === 0) return
    setSaving(true)
    try {
      const code = generateAccessCode()
      const shareUrl = `${window.location.origin}/quiz`

      const setRef = await addDoc(collection(db, 'quizSets'), {
        title: state.title,
        description: state.description ?? '',
        createdAt: serverTimestamp(),
        status: 'active',
        startDate: null,
        endDate: null,
        settings: {
          questionCount: pendingQuestions.length,
          difficulty: state.difficulty,
          questionType: state.questionType,
          timerSeconds: state.timerSeconds,
          retryLimit: state.retryLimit,
        },
        accessCode: code,
        shareUrl,
      })

      for (const [idx, q] of pendingQuestions.entries()) {
        await addDoc(collection(db, 'quizSets', setRef.id, 'questions'), {
          order: idx + 1,
          type: q.type,
          question: q.question,
          options: q.options ?? [],
          answer: q.answer,
          explanation: q.explanation,
          ...(q.imageUrl ? { imageUrl: q.imageUrl } : {}),
          ...(q.imagePrompt ? { imagePrompt: q.imagePrompt } : {}),
          createdAt: serverTimestamp(),
        })
      }

      // 빈 리더보드 초기화
      await setDoc(doc(db, 'leaderboards', setRef.id), {
        updatedAt: serverTimestamp(),
        rankings: [],
      })

      setAccessCode(code)
      setSaved(true)
    } catch (e) {
      console.error(e)
      alert('저장 중 오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  if (saved) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <div className="text-center max-w-sm w-full">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">퀴즈 세트 생성 완료!</h1>
          <p className="text-gray-400 mb-6">임직원들이 아래 코드로 참여할 수 있습니다.</p>

          <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-6 mb-6">
            <p className="text-sm text-indigo-400 mb-1">세트 코드</p>
            <p className="text-4xl font-bold font-mono tracking-widest text-indigo-700">{accessCode}</p>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => {
                const url = `${window.location.origin}/quiz`
                navigator.clipboard.writeText(url + '\n코드: ' + accessCode)
                alert('링크와 코드가 복사되었습니다!')
              }}
              className="w-full py-3 bg-indigo-600 text-white font-bold rounded-2xl"
            >
              링크 복사
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="w-full py-3 bg-white border border-gray-200 text-gray-600 font-medium rounded-2xl"
            >
              대시보드로 돌아가기
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6 pb-28">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={() => navigate('/admin/create')} className="text-gray-400 hover:text-gray-600">
          ←
        </button>
        <h1 className="text-2xl font-bold text-gray-800">문제 검토</h1>
      </div>
      <p className="text-gray-400 text-sm mb-6">
        {pendingQuestions.length}개 문제 생성됨 · 탭하여 수정 가능
      </p>

      <div className="space-y-4">
        {pendingQuestions.map((q, idx) => (
          <QuestionCard
            key={idx}
            question={q}
            index={idx}
            isEditing={editingIdx === idx}
            onEdit={() => setEditingIdx(editingIdx === idx ? null : idx)}
            onUpdate={(updated) => updatePendingQuestion(idx, updated)}
            onRemove={() => removePendingQuestion(idx)}
          />
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 max-w-2xl mx-auto">
        <button
          onClick={handleSave}
          disabled={saving || pendingQuestions.length === 0}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-2xl text-lg transition-colors"
        >
          {saving ? '저장 중...' : `💾 저장하고 공개 (${pendingQuestions.length}문제)`}
        </button>
      </div>
    </div>
  )
}

function QuestionCard({
  question, index, isEditing, onEdit, onUpdate, onRemove,
}: {
  question: Question
  index: number
  isEditing: boolean
  onEdit: () => void
  onUpdate: (q: Partial<Question>) => void
  onRemove: () => void
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div
        className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={onEdit}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <span className="text-xs font-medium text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full mr-2">
              Q{index + 1}
            </span>
            <span className="text-xs text-gray-400">
              {question.type === 'multiple' ? '객관식' : '단답형'}
            </span>
            <p className="mt-1 text-gray-800 font-medium">{question.question}</p>
          </div>
          <div className="flex gap-1 shrink-0">
            <button className="text-gray-300 hover:text-blue-400 p-1 text-lg">✏️</button>
            <button
              onClick={(e) => { e.stopPropagation(); onRemove() }}
              className="text-gray-300 hover:text-red-400 p-1 text-lg"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>

      {isEditing && (
        <div className="border-t border-gray-100 p-4 bg-gray-50 space-y-3">
          <div>
            <label className="label">문제</label>
            <textarea
              value={question.question}
              onChange={(e) => onUpdate({ question: e.target.value })}
              rows={2}
              className="input resize-none text-sm"
            />
          </div>
          {question.type === 'multiple' && (
            <div>
              <label className="label">보기</label>
              {question.options.map((opt, i) => (
                <input
                  key={i}
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const newOptions = [...question.options]
                    newOptions[i] = e.target.value
                    onUpdate({ options: newOptions })
                  }}
                  className="input text-sm mb-1"
                  placeholder={`보기 ${i + 1}`}
                />
              ))}
            </div>
          )}
          <div>
            <label className="label">정답</label>
            <input
              type="text"
              value={question.answer}
              onChange={(e) => onUpdate({ answer: e.target.value })}
              className="input text-sm"
            />
          </div>
          <div>
            <label className="label">해설</label>
            <textarea
              value={question.explanation}
              onChange={(e) => onUpdate({ explanation: e.target.value })}
              rows={2}
              className="input resize-none text-sm"
            />
          </div>
        </div>
      )}

      {!isEditing && (
        <div className="px-4 pb-3">
          {/* 이미지 미리보기 */}
          {question.imageUrl && (
            <div className="mb-2 relative">
              <img
                src={question.imageUrl}
                alt="문제 이미지"
                className="w-full max-h-36 object-cover rounded-xl"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
              <span className="absolute top-1 right-1 bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full">
                🖼️ DALL-E 이미지
              </span>
            </div>
          )}
          {question.type === 'multiple' && (
            <div className="flex flex-wrap gap-1 mb-1">
              {question.options.map((opt, i) => (
                <span
                  key={i}
                  className={`text-xs px-2 py-1 rounded-lg ${
                    opt === question.answer
                      ? 'bg-green-100 text-green-700 font-medium'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {String.fromCharCode(65 + i)}. {opt}
                </span>
              ))}
            </div>
          )}
          <p className="text-xs text-gray-400">
            <span className="text-green-600 font-medium">정답: {question.answer}</span>
            {' · '}
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  )
}
