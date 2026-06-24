import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, addDoc, doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../lib/firebase'

function generateAccessCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

const oscarQuestions = [
  {
    order: 1,
    type: 'multiple' as const,
    question: '역대 아카데미 시상식에서 11개 수상으로 공동 최다 기록을 세운 영화가 아닌 것은?',
    options: [
      'Ben-Hur (1959)',
      'Titanic (1997)',
      'The Lord of the Rings: The Return of the King (2003)',
      'Gone with the Wind (1939)',
    ],
    answer: 'Gone with the Wind (1939)',
    explanation:
      'Ben-Hur(1959), Titanic(1997), The Lord of the Rings: The Return of the King(2003)이 각각 11개를 수상해 공동 최다 기록입니다. Gone with the Wind(1939)는 8개를 수상했습니다.',
  },
  {
    order: 2,
    type: 'multiple' as const,
    question: '2003년 The Lord of the Rings: The Return of the King이 달성한 아카데미 역사적 기록은?',
    options: [
      '11개 노미네이션 전부 수상 (100% 석권)',
      '역대 최단 시간 최다 수상',
      '감독상·작품상 동시 첫 수상',
      '3편 연속 같은 시리즈 작품상 수상',
    ],
    answer: '11개 노미네이션 전부 수상 (100% 석권)',
    explanation:
      'The Lord of the Rings: The Return of the King(2003)은 11개 모든 노미네이션에서 수상해 아카데미 역사상 가장 완벽한 석권 기록을 세웠습니다.',
  },
  {
    order: 3,
    type: 'multiple' as const,
    question: '2022년 아카데미에서 11개 후보 중 7개 부문을 수상한 영화는?',
    options: [
      'Everything Everywhere All at Once',
      'All Quiet on the Western Front',
      'The Whale',
      'CODA',
    ],
    answer: 'Everything Everywhere All at Once',
    explanation:
      'Everything Everywhere All at Once(2022)는 11개 후보 중 7개 부문을 수상해 2022년 아카데미 최다 수상작이 됐습니다.',
  },
  {
    order: 4,
    type: 'multiple' as const,
    question: '2023년 아카데미에서 13개 후보 중 7개 부문을 수상한 영화는?',
    options: ['Oppenheimer', 'Poor Things', 'Barbie', 'Anatomy of a Fall'],
    answer: 'Oppenheimer',
    explanation:
      'Oppenheimer(2023)는 13개 후보 중 7개 부문을 수상해 2023년 아카데미 최다 수상작을 기록했습니다.',
  },
  {
    order: 5,
    type: 'multiple' as const,
    question: '2019년 아카데미 시상식에서 작품상을 포함해 4개 부문을 수상한 영화는?',
    options: ['Parasite (기생충)', 'Minari (미나리)', '1917', 'Jojo Rabbit'],
    answer: 'Parasite (기생충)',
    explanation:
      'Parasite(기생충, 2019)는 봉준호 감독 작품으로 작품상·감독상·국제영화상·각본상 등 4개 부문을 수상했습니다. 한국 영화 최초 아카데미 작품상입니다.',
  },
  {
    order: 6,
    type: 'multiple' as const,
    question: '11개 노미네이션을 받고도 단 한 개도 수상하지 못한 두 영화는?',
    options: [
      'The Turning Point (1977)과 The Color Purple (1985)',
      'Chinatown (1974)과 Goodfellas (1990)',
      'Citizen Kane (1941)과 Apocalypse Now (1979)',
      'The Godfather (1972)과 Jaws (1975)',
    ],
    answer: 'The Turning Point (1977)과 The Color Purple (1985)',
    explanation:
      'The Turning Point(1977)과 The Color Purple(1985)는 각각 11개 노미네이션을 받았지만 한 개도 수상하지 못한 아카데미 역사상 가장 아쉬운 기록입니다.',
  },
  {
    order: 7,
    type: 'multiple' as const,
    question: '작품상 없이 10개 후보 중 8개를 수상해, 비작품상 수상 영화 중 최다 기록을 세운 1972년 영화는?',
    options: ['Cabaret', 'The Godfather', 'Chinatown', 'The Exorcist'],
    answer: 'Cabaret',
    explanation:
      'Cabaret(1972)는 10개 후보 중 8개를 수상했지만 작품상은 같은 해 The Godfather에 돌아갔습니다. 작품상 없이 가장 많이 수상한 기록입니다.',
  },
  {
    order: 8,
    type: 'multiple' as const,
    question: '2024년 아카데미에서 6개 후보 중 5개 부문을 수상한 영화는?',
    options: ['Anora', 'The Brutalist', 'Emilia Pérez', 'Conclave'],
    answer: 'Anora',
    explanation:
      'Anora(2024)는 6개 노미네이션 중 5개 부문을 수상하며 2024년 아카데미 최다 수상작이 됐습니다.',
  },
  {
    order: 9,
    type: 'multiple' as const,
    question: '1997년 아카데미에서 14개 노미네이션으로 역대 최다 노미네이션 공동 기록을 세운 영화는?',
    options: ['Titanic', 'Gone with the Wind', 'La La Land (2016)', 'Ben-Hur'],
    answer: 'Titanic',
    explanation:
      'Titanic(1997)은 14개 노미네이션으로 All About Eve(1950), La La Land(2016)와 함께 역대 최다 노미네이션 공동 기록을 보유하며, 그 중 11개 부문을 수상했습니다.',
  },
  {
    order: 10,
    type: 'multiple' as const,
    question: '2008년 아카데미에서 10개 후보 중 8개 부문을 수상한 영화는?',
    options: [
      'Slumdog Millionaire',
      'The Curious Case of Benjamin Button',
      'Milk',
      'The Dark Knight',
    ],
    answer: 'Slumdog Millionaire',
    explanation:
      'Slumdog Millionaire(2008)는 10개 노미네이션 중 8개 부문을 수상하며 2008년 아카데미를 휩쓸었습니다. 대니 보일 감독의 인도 배경 작품입니다.',
  },
]

export default function SeedOscarQuiz() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<{ code: string; setId: string } | null>(null)
  const [error, setError] = useState('')

  const handleSeed = async () => {
    setStatus('loading')
    try {
      const accessCode = generateAccessCode()

      const setRef = await addDoc(collection(db, 'quizSets'), {
        title: '🏆 아카데미 시상식 역사 퀴즈',
        description: 'Academy Award 수상 영화들의 기록과 트리비아',
        createdAt: serverTimestamp(),
        status: 'active',
        startDate: null,
        endDate: null,
        settings: {
          questionCount: oscarQuestions.length,
          difficulty: 'medium',
          questionType: 'multiple',
          timerSeconds: 30,
          retryLimit: null,
        },
        accessCode,
        shareUrl: `${window.location.origin}/quiz`,
      })

      for (const q of oscarQuestions) {
        await addDoc(collection(db, 'quizSets', setRef.id, 'questions'), {
          ...q,
          createdAt: serverTimestamp(),
        })
      }

      await setDoc(doc(db, 'leaderboards', setRef.id), {
        updatedAt: serverTimestamp(),
        rankings: [],
      })

      setResult({ code: accessCode, setId: setRef.id })
      setStatus('done')
    } catch (e: any) {
      setError(e.message ?? '알 수 없는 오류')
      setStatus('error')
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">🏆</div>
          <h1 className="text-2xl font-bold text-gray-800">아카데미 퀴즈 생성</h1>
          <p className="text-gray-400 mt-1 text-sm">
            Academy Award 수상 영화 PDF를 기반으로<br />10문제 퀴즈 세트를 생성합니다.
          </p>
        </div>

        {status === 'idle' && (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-700">
              <p className="font-medium mb-1">📄 포함된 내용</p>
              <ul className="space-y-1 list-disc list-inside text-amber-600">
                <li>최다 수상 영화 (11개 수상)</li>
                <li>완전 석권 기록</li>
                <li>노미네이션 무수상 기록</li>
                <li>작품상 없이 최다 수상</li>
                <li>한국 영화 최초 작품상</li>
              </ul>
            </div>
            <button
              onClick={handleSeed}
              className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl text-lg transition-colors"
            >
              퀴즈 세트 생성하기
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="w-full py-3 text-gray-400 hover:text-gray-600 text-sm"
            >
              돌아가기
            </button>
          </div>
        )}

        {status === 'loading' && (
          <div className="text-center py-8">
            <div className="text-4xl mb-3 animate-spin inline-block">⏳</div>
            <p className="text-gray-400">Firestore에 저장 중...</p>
          </div>
        )}

        {status === 'done' && result && (
          <div className="space-y-4">
            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 text-center">
              <div className="text-4xl mb-2">✅</div>
              <p className="text-green-700 font-bold mb-3">퀴즈 세트 생성 완료!</p>
              <p className="text-sm text-gray-500 mb-1">세트 코드</p>
              <p className="text-3xl font-bold font-mono tracking-widest text-indigo-700 bg-indigo-50 rounded-xl py-2">
                {result.code}
              </p>
            </div>
            <button
              onClick={() => navigate(`/quiz/${result.setId}/join`)}
              className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl"
            >
              바로 퀴즈 참여하기
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="w-full py-3 bg-white border border-gray-200 text-gray-600 font-medium rounded-2xl"
            >
              관리자 대시보드
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-600 text-sm">
              <p className="font-medium">오류 발생</p>
              <p>{error}</p>
              <p className="mt-2 text-xs text-red-400">
                Firestore 보안 규칙이 배포되었는지 확인하세요:<br />
                <code>firebase deploy --only firestore:rules</code>
              </p>
            </div>
            <button
              onClick={() => setStatus('idle')}
              className="w-full py-3 bg-gray-100 text-gray-600 rounded-2xl"
            >
              다시 시도
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
