// Firebase Admin SDK로 아카데미 퀴즈 세트를 Firestore에 직접 추가하는 스크립트
// 실행: node scripts/seed-oscar-quiz.mjs

import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)

// 서비스 계정 키 또는 애플리케이션 기본 자격증명 사용
// Firebase 콘솔 > 프로젝트 설정 > 서비스 계정 > 새 비공개 키 생성 후 아래 경로에 저장
// 또는 GOOGLE_APPLICATION_CREDENTIALS 환경변수로 설정

let app
try {
  // 서비스 계정 키 파일 사용 시도
  const serviceAccount = require('../serviceAccountKey.json')
  app = initializeApp({
    credential: cert(serviceAccount),
    projectId: 'quiz-test-6f89a',
  })
} catch {
  // 환경변수 기반 기본 자격증명
  app = initializeApp({
    projectId: 'quiz-test-6f89a',
  })
}

const db = getFirestore(app)

function generateAccessCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

const questions = [
  {
    order: 1,
    type: 'multiple',
    question: '역대 아카데미 시상식에서 가장 많은 수상(11개)을 기록한 영화가 아닌 것은?',
    options: [
      'Ben-Hur (1959)',
      'Titanic (1997)',
      'The Lord of the Rings: The Return of the King (2003)',
      'Gone with the Wind (1939)',
    ],
    answer: 'Gone with the Wind (1939)',
    explanation:
      'Ben-Hur(1959), Titanic(1997), The Lord of the Rings: The Return of the King(2003)이 각각 11개의 아카데미상을 수상하여 공동 최다 수상 기록을 보유하고 있습니다. Gone with the Wind(1939)는 8개를 수상했습니다.',
  },
  {
    order: 2,
    type: 'multiple',
    question: '2003년 The Lord of the Rings: The Return of the King이 달성한 아카데미 역사상 유례없는 기록은?',
    options: [
      '후보 11개 부문 전부 수상 (완전 석권)',
      '최단 시간 내 수상 기록',
      '감독상과 작품상 동시 수상',
      '최다 배우상 수상',
    ],
    answer: '후보 11개 부문 전부 수상 (완전 석권)',
    explanation:
      'The Lord of the Rings: The Return of the King(2003)은 11개 노미네이션에서 11개를 모두 수상하여 아카데미 역사상 가장 완벽한 석권 기록을 세웠습니다.',
  },
  {
    order: 3,
    type: 'multiple',
    question: '2022년 아카데미 시상식에서 7개 부문을 수상한 영화는?',
    options: [
      'Everything Everywhere All at Once',
      'All Quiet on the Western Front',
      'The Whale',
      'Top Gun: Maverick',
    ],
    answer: 'Everything Everywhere All at Once',
    explanation:
      'Everything Everywhere All at Once(2022)는 11개 후보 중 7개 부문을 수상하여 2022년 아카데미 시상식의 최다 수상작이 되었습니다.',
  },
  {
    order: 4,
    type: 'multiple',
    question: '2023년 아카데미 시상식에서 7개 부문을 수상한 영화는?',
    options: ['Oppenheimer', 'Poor Things', 'Barbie', 'Anatomy of a Fall'],
    answer: 'Oppenheimer',
    explanation:
      'Oppenheimer(2023)는 13개 후보 중 7개 부문을 수상하여 2023년 아카데미 최다 수상작을 기록했습니다.',
  },
  {
    order: 5,
    type: 'multiple',
    question: '2019년 아카데미 시상식에서 작품상을 포함한 4개 부문을 수상한 한국 영화는?',
    options: ['Parasite (기생충)', 'Minari (미나리)', 'Drive My Car', 'Burning'],
    answer: 'Parasite (기생충)',
    explanation:
      'Parasite(기생충, 2019)는 봉준호 감독의 작품으로 작품상, 감독상, 국제영화상, 각본상 등 4개 부문을 수상하며 한국 영화 최초로 아카데미 작품상을 받았습니다.',
  },
  {
    order: 6,
    type: 'multiple',
    question: '아카데미 역사상 11개 노미네이션을 받고도 단 한 개도 수상하지 못한 영화 두 편은?',
    options: [
      'The Turning Point (1977)와 The Color Purple (1985)',
      'Chinatown (1974)와 Goodfellas (1990)',
      'Citizen Kane (1941)와 Apocalypse Now (1979)',
      'The Godfather (1972)와 Jaws (1975)',
    ],
    answer: 'The Turning Point (1977)와 The Color Purple (1985)',
    explanation:
      'The Turning Point(1977)와 The Color Purple(1985)는 각각 11개 노미네이션을 받았지만 단 한 개의 상도 받지 못한 아카데미 역사상 가장 아쉬운 기록을 남겼습니다.',
  },
  {
    order: 7,
    type: 'multiple',
    question: '1972년 아카데미에서 작품상은 The Godfather에게 빼앗겼지만, 10개 후보 중 8개를 수상한 영화는?',
    options: ['Cabaret', 'The Godfather: Part II', 'Chinatown', 'The Exorcist'],
    answer: 'Cabaret',
    explanation:
      'Cabaret(1972)는 10개 노미네이션 중 8개 부문을 수상했지만 작품상은 같은 해 The Godfather에게 돌아갔습니다. 작품상을 받지 못한 영화 중 가장 많은 수상 기록입니다.',
  },
  {
    order: 8,
    type: 'multiple',
    question: '2024년 아카데미 시상식에서 6개 후보 중 5개 부문을 수상한 영화는?',
    options: ['Anora', 'The Brutalist', 'Emilia Pérez', 'Wicked'],
    answer: 'Anora',
    explanation:
      'Anora(2024)는 6개 노미네이션 중 5개 부문을 수상하며 2024년 아카데미 최다 수상작이 되었습니다.',
  },
  {
    order: 9,
    type: 'multiple',
    question: '1997년 아카데미 시상식에서 14개 노미네이션을 받아 역대 최다 노미네이션을 기록한 영화는?',
    options: ['Titanic', 'All About Eve', 'La La Land', 'Shakespeare in Love'],
    answer: 'Titanic',
    explanation:
      'Titanic(1997)은 14개 노미네이션을 받아 아카데미 역사상 최다 노미네이션 기록을 세웠으며, 그 중 11개 부문을 수상했습니다. All About Eve(1950)와 La La Land(2016)도 14개 노미네이션을 기록했습니다.',
  },
  {
    order: 10,
    type: 'multiple',
    question: '2008년 아카데미 시상식에서 10개 후보 중 8개 부문을 수상한 영화는?',
    options: ['Slumdog Millionaire', 'The Curious Case of Benjamin Button', 'Milk', 'The Dark Knight'],
    answer: 'Slumdog Millionaire',
    explanation:
      'Slumdog Millionaire(2008)는 10개 노미네이션 중 8개 부문을 수상하며 2008년 아카데미를 휩쓸었습니다. 대니 보일 감독의 작품으로 작품상, 감독상, 촬영상 등을 수상했습니다.',
  },
]

async function seedQuiz() {
  console.log('🎬 아카데미 시상식 퀴즈 세트 생성 중...')

  const accessCode = generateAccessCode()

  // 퀴즈 세트 생성
  const setRef = await db.collection('quizSets').add({
    title: '🏆 아카데미 시상식 역사 퀴즈',
    description: '아카데미 어워드 수상 영화들에 대한 흥미로운 기록과 트리비아',
    createdAt: FieldValue.serverTimestamp(),
    status: 'active',
    startDate: null,
    endDate: null,
    settings: {
      questionCount: questions.length,
      difficulty: 'medium',
      questionType: 'multiple',
      timerSeconds: 30,
      retryLimit: null,
    },
    accessCode,
    shareUrl: `https://quiz-test-6f89a.web.app/quiz/${accessCode}`,
  })

  console.log(`✅ 퀴즈 세트 생성됨: ${setRef.id}`)

  // 문제 추가
  for (const q of questions) {
    await db.collection('quizSets').doc(setRef.id).collection('questions').add({
      ...q,
      createdAt: FieldValue.serverTimestamp(),
    })
  }

  console.log(`✅ ${questions.length}개 문제 추가됨`)

  // 리더보드 초기화
  await db.collection('leaderboards').doc(setRef.id).set({
    updatedAt: FieldValue.serverTimestamp(),
    rankings: [],
  })

  console.log('✅ 리더보드 초기화됨')
  console.log('')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`🎉 퀴즈 세트 생성 완료!`)
  console.log(`📋 세트 ID: ${setRef.id}`)
  console.log(`🔑 세트 코드: ${accessCode}`)
  console.log(`🔗 참여 링크: http://localhost:5173/quiz/${setRef.id}/join`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

  process.exit(0)
}

seedQuiz().catch((err) => {
  console.error('❌ 오류:', err)
  process.exit(1)
})
