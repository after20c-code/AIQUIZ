import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminStore } from '../../store/useStore'
import { generateQuestionsClient } from '../../lib/openai'
import { extractTextFromPdf } from '../../lib/pdfExtract'

type InputType = 'topic' | 'text' | 'pdf'
type Difficulty = 'easy' | 'medium' | 'hard'
type QuestionType = 'multiple' | 'short' | 'mixed'

export default function CreateQuizSet() {
  const navigate = useNavigate()
  const { setPendingQuestions } = useAdminStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [inputType, setInputType] = useState<InputType>('topic')
  const [content, setContent] = useState('')
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'extracting' | 'done' | 'error'>('idle')
  const [questionCount, setQuestionCount] = useState(10)
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [questionType, setQuestionType] = useState<QuestionType>('multiple')
  const [timerSeconds, setTimerSeconds] = useState(30)
  const [retryLimit, setRetryLimit] = useState<number | null>(null)
  const [withImage, setWithImage] = useState(true)
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState('')
  const [error, setError] = useState('')

  const handlePdfUpload = async (file: File) => {
    if (!file.name.endsWith('.pdf')) {
      setError('PDF 파일만 업로드할 수 있습니다.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('파일 크기는 10MB 이하여야 합니다.')
      return
    }
    setPdfFile(file)
    setPdfStatus('extracting')
    setError('')
    try {
      const text = await extractTextFromPdf(file)
      setContent(text)
      setPdfStatus('done')
    } catch (e) {
      setPdfStatus('error')
      setError('PDF 텍스트 추출에 실패했습니다.')
    }
  }

  const handleGenerate = async () => {
    if (!title.trim()) { setError('세트 제목을 입력해주세요.'); return }

    if (inputType !== 'pdf' && !content.trim()) {
      setError('내용을 입력해주세요.')
      return
    }
    if (inputType === 'pdf' && !content) {
      setError('PDF 파일을 업로드해주세요.')
      return
    }

    setLoading(true)
    setError('')

    try {
      setLoadingStep('🤖 AI가 문제를 생성하는 중...')
      const questions = await generateQuestionsClient({
        inputType: inputType === 'pdf' ? 'text' : inputType,
        content: content.trim(),
        questionCount,
        difficulty,
        questionType,
        withImage: withImage && questionCount >= 2,
      })

      if (!questions || questions.length === 0) {
        throw new Error('생성된 문제가 없습니다. 입력 내용을 확인해주세요.')
      }

      setPendingQuestions(questions)
      navigate('/admin/review', {
        state: { title, description, timerSeconds, retryLimit, questionCount, difficulty, questionType },
      })
    } catch (e: any) {
      setError('문제 생성 중 오류가 발생했습니다: ' + (e.message ?? '알 수 없는 오류'))
    } finally {
      setLoading(false)
      setLoadingStep('')
    }
  }

  return (
    <div className="min-h-screen p-6 pb-28">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/admin')} className="text-gray-400 hover:text-gray-600">
          ←
        </button>
        <h1 className="text-2xl font-bold text-gray-800">퀴즈 세트 생성</h1>
      </div>

      <div className="space-y-5">
        {/* 기본 정보 */}
        <Section title="기본 정보">
          <div className="space-y-3">
            <div>
              <label className="label">세트 제목 *</label>
              <input
                type="text"
                placeholder="예: 개인정보보호법 기초"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="label">설명 (선택)</label>
              <input
                type="text"
                placeholder="세트 설명"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input"
              />
            </div>
          </div>
        </Section>

        {/* 학습 자료 입력 */}
        <Section title="학습 자료 입력">
          <div className="flex gap-2 mb-3">
            {([
              { value: 'topic', label: '📌 주제' },
              { value: 'text', label: '📄 텍스트' },
              { value: 'pdf', label: '📎 PDF' },
            ] as { value: InputType; label: string }[]).map((t) => (
              <button
                key={t.value}
                onClick={() => { setInputType(t.value); setContent(''); setPdfFile(null); setPdfStatus('idle') }}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
                  inputType === t.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* PDF 업로드 */}
          {inputType === 'pdf' ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handlePdfUpload(e.target.files[0])}
              />

              {pdfStatus === 'idle' || pdfStatus === 'error' ? (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-10 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center gap-2 hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
                >
                  <span className="text-4xl">📎</span>
                  <span className="text-gray-500 font-medium">PDF 파일을 선택하세요</span>
                  <span className="text-xs text-gray-400">최대 10MB</span>
                </button>
              ) : pdfStatus === 'extracting' ? (
                <div className="w-full py-10 border-2 border-indigo-200 rounded-2xl flex flex-col items-center gap-2 bg-indigo-50">
                  <span className="text-4xl animate-spin">⚙️</span>
                  <span className="text-indigo-600 font-medium">PDF에서 텍스트 추출 중...</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
                    <span className="text-2xl">✅</span>
                    <div className="flex-1">
                      <p className="font-medium text-green-700">{pdfFile?.name}</p>
                      <p className="text-xs text-green-500">
                        {content.length.toLocaleString()}자 추출 완료
                      </p>
                    </div>
                    <button
                      onClick={() => { setPdfFile(null); setContent(''); setPdfStatus('idle') }}
                      className="text-gray-400 hover:text-red-400 text-lg"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="max-h-32 overflow-y-auto bg-gray-50 rounded-xl p-3 text-xs text-gray-500 leading-relaxed">
                    {content.slice(0, 500)}...
                  </div>
                </div>
              )}
            </div>
          ) : (
            <textarea
              placeholder={
                inputType === 'topic'
                  ? '예: 아카데미 시상식의 역사와 주요 수상 기록'
                  : '학습 자료를 여기에 붙여넣으세요...'
              }
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={inputType === 'topic' ? 3 : 6}
              className="input resize-none"
            />
          )}
        </Section>

        {/* 문제 설정 */}
        <Section title="문제 설정">
          <div className="space-y-4">
            <div>
              <label className="label">문제 수</label>
              <div className="flex gap-2">
                {[5, 10, 20].map((n) => (
                  <button
                    key={n}
                    onClick={() => setQuestionCount(n)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
                      questionCount === n
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {n}문제
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">난이도</label>
              <div className="flex gap-2">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
                      difficulty === d
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {d === 'easy' ? '쉬움' : d === 'medium' ? '보통' : '어려움'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">문제 유형</label>
              <div className="flex gap-2">
                {(['multiple', 'short', 'mixed'] as QuestionType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setQuestionType(t)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
                      questionType === t
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {t === 'multiple' ? '객관식' : t === 'short' ? '단답형' : '혼합'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* 이미지 포함 문제 */}
        <Section title="이미지 옵션">
          <button
            onClick={() => setWithImage(!withImage)}
            className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-colors ${
              withImage
                ? 'border-indigo-300 bg-indigo-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">🖼️</span>
              <div className="text-left">
                <p className={`font-medium ${withImage ? 'text-indigo-700' : 'text-gray-600'}`}>
                  이미지 포함 문제 1개 생성
                </p>
                <p className="text-xs text-gray-400">
                  DALL-E 3으로 문제 이해를 돕는 이미지 자동 생성
                </p>
              </div>
            </div>
            <div className={`w-12 h-6 rounded-full transition-colors relative ${withImage ? 'bg-indigo-500' : 'bg-gray-300'}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${withImage ? 'right-1' : 'left-1'}`} />
            </div>
          </button>
          {withImage && (
            <p className="text-xs text-gray-400 mt-2 px-1">
              ⏱ 이미지 생성에 약 10~20초 추가 소요됩니다.
            </p>
          )}
        </Section>

        {/* 타이머 설정 */}
        <Section title="타이머 설정">
          <div className="flex gap-2 flex-wrap">
            {[15, 30, 60, 90].map((s) => (
              <button
                key={s}
                onClick={() => setTimerSeconds(s)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  timerSeconds === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {s}초
              </button>
            ))}
            <input
              type="number"
              placeholder="직접 입력"
              value={[15, 30, 60, 90].includes(timerSeconds) ? '' : timerSeconds}
              onChange={(e) => setTimerSeconds(Number(e.target.value))}
              className="w-24 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              min={10}
              max={300}
            />
          </div>
        </Section>

        {/* 재도전 설정 */}
        <Section title="재도전 허용">
          <div className="flex gap-2">
            {[
              { label: '무제한', value: null },
              { label: '1회', value: 1 },
              { label: '3회', value: 3 },
            ].map((opt) => (
              <button
                key={String(opt.value)}
                onClick={() => setRetryLimit(opt.value)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
                  retryLimit === opt.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </Section>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          {error}
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 max-w-2xl mx-auto">
        <button
          onClick={handleGenerate}
          disabled={loading || pdfStatus === 'extracting'}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-2xl text-lg transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="animate-spin text-xl">⏳</span>
              <span className="text-base">{loadingStep || 'AI가 문제를 생성 중입니다...'}</span>
            </>
          ) : (
            '🤖 AI 문제 생성'
          )}
        </button>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <h3 className="font-bold text-gray-700 mb-3">{title}</h3>
      {children}
    </div>
  )
}
