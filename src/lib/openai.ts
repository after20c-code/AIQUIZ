import type { Question } from './types'

const MODEL = 'gpt-4.5-preview'   // GPT-5.5 → API 명칭 gpt-4.5-preview (2026 기준 최신)
const IMAGE_MODEL = 'dall-e-3'

const difficultyMap: Record<string, string> = {
  easy: '쉬움',
  medium: '보통',
  hard: '어려움',
}

const typeInstruction: Record<string, string> = {
  multiple: '모든 문제를 객관식 4지선다로 만드세요. type은 "multiple".',
  short: '모든 문제를 단답형으로 만드세요. options는 빈 배열([])로. type은 "short".',
  mixed: '객관식과 단답형을 적절히 혼합하세요.',
}

export interface GenerateOptions {
  inputType: 'topic' | 'text' | 'pdf'
  content: string
  questionCount: number
  difficulty: 'easy' | 'medium' | 'hard'
  questionType: 'multiple' | 'short' | 'mixed'
  withImage?: boolean   // 이미지 포함 문제 1개 생성 여부
}

function getApiKey() {
  const key = import.meta.env.VITE_OPENAI_API_KEY
  if (!key) throw new Error('VITE_OPENAI_API_KEY가 설정되지 않았습니다.')
  return key
}

async function callOpenAI(messages: object[], maxTokens = 4000): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.7,
      max_tokens: maxTokens,
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    // gpt-4.5-preview 미지원 시 gpt-4o로 폴백
    if (res.status === 404 || res.status === 400) {
      return callOpenAIFallback(messages, maxTokens)
    }
    throw new Error(err?.error?.message ?? `OpenAI 오류: ${res.status}`)
  }

  const data = await res.json()
  return data.choices?.[0]?.message?.content ?? ''
}

async function callOpenAIFallback(messages: object[], maxTokens = 4000): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages,
      temperature: 0.7,
      max_tokens: maxTokens,
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? `OpenAI 오류: ${res.status}`)
  }

  const data = await res.json()
  return data.choices?.[0]?.message?.content ?? ''
}

// DALL-E 3 이미지 생성
async function generateImage(prompt: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      model: IMAGE_MODEL,
      prompt,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
      response_format: 'url',
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? `DALL-E 오류: ${res.status}`)
  }

  const data = await res.json()
  return data.data?.[0]?.url ?? ''
}

export async function generateQuestionsClient(options: GenerateOptions): Promise<Question[]> {
  const { inputType, content, questionCount, difficulty, questionType, withImage = true } = options

  const contentText =
    inputType === 'topic'
      ? `주제: ${content}`
      : `본문:\n${content.slice(0, 7000)}`

  // 이미지 문제 1개를 포함할 경우 프롬프트에 추가
  const imageInstruction = withImage && questionCount >= 2
    ? `\n- 문제 중 정확히 1개는 "needsImage": true 필드를 추가하고, "imagePrompt" 필드에 해당 문제 이해를 돕는 시각적 이미지 생성용 영문 프롬프트를 작성하세요. (나머지 문제는 needsImage 생략)`
    : ''

  const prompt = `당신은 기업 교육용 퀴즈 문제를 생성하는 전문가입니다.

[입력 내용]
${contentText}

[요구사항]
- 문제 수: ${questionCount}개
- 난이도: ${difficultyMap[difficulty]}
- 유형: ${typeInstruction[questionType]}
- 언어: 한국어${imageInstruction}

[출력 형식] 반드시 JSON 배열만 출력하세요. 다른 텍스트 없이.
[
  {
    "order": 1,
    "type": "multiple",
    "question": "문제 내용",
    "options": ["보기1", "보기2", "보기3", "보기4"],
    "answer": "정답(options 중 하나와 정확히 일치)",
    "explanation": "해설 (2-3문장)",
    "needsImage": true,
    "imagePrompt": "A detailed educational illustration showing... (영문)"
  }
]

[주의사항]
- 정답 위치가 편중되지 않도록 무작위 배치
- 오답 보기는 그럴듯하게 작성
- 단답형은 options: [], type: "short"
- needsImage와 imagePrompt는 이미지 문제 1개에만 포함`

  const raw = await callOpenAI([
    { role: 'system', content: '당신은 교육용 퀴즈 전문가입니다. JSON 배열만 출력합니다.' },
    { role: 'user', content: prompt },
  ])

  const match = raw.match(/\[[\s\S]*\]/)
  if (!match) throw new Error('응답에서 JSON 배열을 찾을 수 없습니다.')

  const parsed = JSON.parse(match[0]) as (Question & { needsImage?: boolean; imagePrompt?: string })[]

  if (!parsed || parsed.length === 0) throw new Error('생성된 문제가 없습니다.')

  // 이미지가 필요한 문제에 DALL-E 이미지 생성
  const questions: Question[] = []
  for (const q of parsed) {
    const question: Question = {
      id: '',
      order: q.order,
      type: q.type ?? 'multiple',
      question: q.question,
      options: q.options ?? [],
      answer: q.answer,
      explanation: q.explanation,
    }

    if (q.needsImage && q.imagePrompt) {
      try {
        const imageUrl = await generateImage(q.imagePrompt)
        question.imageUrl = imageUrl
        question.imagePrompt = q.imagePrompt
      } catch (e) {
        console.warn('이미지 생성 실패, 텍스트만 사용:', e)
      }
    }

    questions.push(question)
  }

  return questions
}
