# 🧠 AI 퀴즈

> OpenAI GPT × Firebase 기반 사내 교육 퀴즈 플랫폼

AI가 학습 자료를 읽고 문제를 자동 생성합니다. 임직원은 타이머 기반 퀴즈를 풀고 실시간 리더보드로 경쟁합니다.

---

## 📸 화면 미리보기

<div align="center">
  <img src="docs/screenshots/01-home.png" width="280" alt="홈 화면" />
</div>

| 홈 화면 | 퀴즈 목록 | 관리자 로그인 |
|:---:|:---:|:---:|
| ![홈](docs/screenshots/01-home.png) | ![퀴즈 목록](docs/screenshots/02-quiz-list.png) | ![관리자 로그인](docs/screenshots/03-admin-login.png) |

---

## ✨ 주요 기능

### 📋 교육담당자 (관리자)
- **AI 문제 자동 생성** — 주제 입력, 텍스트 붙여넣기, **PDF 업로드** 중 선택
- **이미지 포함 문제** — DALL-E 3가 자동으로 이미지를 생성해 문제에 삽입
- **문제 검토 및 편집** — AI가 생성한 문제를 수정·삭제 후 저장
- **6자리 세트 코드 발급** — 임직원에게 코드 또는 링크로 공유
- **관리자 대시보드** — 세트별 현황, 리더보드 확인

### 🙋 임직원 (참여자)
- **코드 없이 목록에서 바로 선택**하거나, 공유받은 코드로 입장
- **카운트다운 타이머** — 남은 시간 50%/10% 기준으로 초록→노랑→빨강 변화
- **타이머 초과 시 자동 오답 처리**
- **결과 화면** — 총점, 문제별 정오답, 해설 제공
- **실시간 리더보드** — 점수↓ → 풀이시간↑ 기준 정렬, 본인 행 하이라이트

---

## 🛠 기술 스택

| 구분 | 기술 |
|------|------|
| 프론트엔드 | React 18 + TypeScript + Vite |
| 스타일링 | Tailwind CSS |
| 상태관리 | Zustand |
| 라우팅 | React Router v6 |
| 데이터베이스 | Firebase Firestore (실시간 동기화) |
| 파일 저장 | Firebase Storage |
| 서버리스 | Firebase Cloud Functions v2 |
| AI 문제 생성 | OpenAI GPT-4.5 (gpt-4.5-preview) |
| 이미지 생성 | OpenAI DALL-E 3 |
| PDF 파싱 | pdfjs-dist (브라우저 내 처리) |

---

## 🚀 빠른 시작

### 1. 저장소 클론

```bash
git clone https://github.com/YOUR_USERNAME/AIQUIZ.git
cd AIQUIZ
```

### 2. 의존성 설치

```bash
npm install
```

### 3. 환경변수 설정

`.env.example`을 복사해 `.env.local`을 생성합니다.

```bash
cp .env.example .env.local
```

`.env.local` 파일을 열고 값을 채웁니다:

```env
# Firebase 프로젝트 설정 (Firebase Console에서 확인)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=

# 관리자 비밀번호 (MVP - 사내망 환경 권장)
VITE_ADMIN_PASSWORD=your_password_here

# OpenAI API 키 (로컬 개발용 - 절대 git 커밋 금지)
VITE_OPENAI_API_KEY=sk-...
```

### 4. 개발 서버 실행

```bash
npm run dev
```

→ http://localhost:5173 접속

---

## 📖 사용 방법

### 교육담당자

1. `http://localhost:5173` 접속 → **관리자 로그인**
2. `.env.local`의 `VITE_ADMIN_PASSWORD` 값 입력
3. **퀴즈 세트 생성** 클릭
4. 학습 자료 입력 방식 선택:
   - **📌 주제** — 한 줄 주제 입력 (예: "개인정보보호법의 원칙")
   - **📄 텍스트** — 학습 자료 전문 붙여넣기
   - **📎 PDF** — PDF 파일 업로드 (최대 10MB, 앞 10페이지 자동 파싱)
5. 문제 수 / 난이도 / 유형 / 타이머 설정
6. **🖼️ 이미지 포함 문제** 토글 활성화 시 DALL-E 3 이미지 자동 생성
7. **🤖 AI 문제 생성** → 검토/편집 → **저장 & 공개**
8. 발급된 **6자리 코드** 또는 링크를 임직원에게 공유

### 임직원

1. 링크 접속 또는 `/quiz` 에서 목록 확인 (코드 없이 직접 선택 가능)
2. 닉네임 입력 (2~10자) + 선택적으로 부서/팀 입력
3. 타이머와 함께 퀴즈 진행
4. 결과 확인 → 리더보드 조회 → 재도전

---

## ⚙️ Vercel 배포

### 환경변수 등록 방법

Vercel 대시보드에서 **Project → Settings → Environment Variables**에 아래 값을 등록합니다:

| 변수명 | 설명 | 환경 |
|--------|------|------|
| `VITE_FIREBASE_API_KEY` | Firebase API 키 | Production, Preview, Development |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth 도메인 | Production, Preview, Development |
| `VITE_FIREBASE_PROJECT_ID` | Firebase 프로젝트 ID | Production, Preview, Development |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage 버킷 | Production, Preview, Development |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase 메시징 ID | Production, Preview, Development |
| `VITE_FIREBASE_APP_ID` | Firebase App ID | Production, Preview, Development |
| `VITE_FIREBASE_MEASUREMENT_ID` | Firebase 측정 ID | Production, Preview, Development |
| `VITE_ADMIN_PASSWORD` | 관리자 비밀번호 | Production, Preview |
| `VITE_OPENAI_API_KEY` | OpenAI API 키 | Production, Preview |

> ⚠️ `VITE_OPENAI_API_KEY`는 **절대** `.env.local` 외에 공개 저장소에 올리지 마세요.  
> Vercel 환경변수에만 등록하면 빌드 시 안전하게 주입됩니다.

### Vercel 배포 순서

```bash
# 1. Vercel CLI 설치
npm install -g vercel

# 2. 로그인
vercel login

# 3. 배포 (처음)
vercel --prod
```

또는 **GitHub 연동 자동 배포**:
1. [vercel.com](https://vercel.com) → **Add New Project**
2. GitHub 저장소 선택
3. **Framework Preset**: Vite 자동 감지
4. **Environment Variables** 탭에서 위 표의 변수 입력
5. **Deploy** 클릭

---

## 📂 프로젝트 구조

```
AIQUIZ/
├── src/
│   ├── lib/
│   │   ├── firebase.ts        # Firebase 초기화
│   │   ├── openai.ts          # GPT 문제 생성 + DALL-E 이미지
│   │   ├── pdfExtract.ts      # PDF 텍스트 추출 (pdfjs-dist)
│   │   ├── submitQuiz.ts      # 채점 및 리더보드 업데이트
│   │   └── types.ts           # TypeScript 타입 정의
│   ├── store/
│   │   └── useStore.ts        # Zustand 전역 상태
│   ├── components/
│   │   └── Timer.tsx          # 원형 카운트다운 타이머
│   └── pages/
│       ├── admin/             # 관리자 화면
│       │   ├── AdminLogin.tsx
│       │   ├── AdminDashboard.tsx
│       │   ├── CreateQuizSet.tsx
│       │   └── ReviewQuestions.tsx
│       ├── participant/       # 임직원 화면
│       │   ├── Home.tsx
│       │   ├── QuizList.tsx
│       │   ├── NicknameInput.tsx
│       │   ├── QuizPlay.tsx
│       │   └── Results.tsx
│       └── Leaderboard.tsx
├── functions/
│   └── src/index.ts           # Cloud Functions (generateQuestions, submitQuiz)
├── .env.example               # 환경변수 템플릿
├── firestore.rules            # Firestore 보안 규칙
└── firebase.json
```

---

## 🔒 보안 주의사항

- `.env.local` 파일은 `.gitignore`에 포함되어 있어 **절대 git에 커밋되지 않습니다**
- `api.md` 파일도 `.gitignore`에 포함
- `VITE_OPENAI_API_KEY`는 로컬 개발용이며, **프로덕션에서는 Cloud Functions 환경변수 사용 권장**
- `VITE_ADMIN_PASSWORD`는 클라이언트 번들에 포함되므로 **사내망(VPN) 환경에서만 운영 권장**

---

## 📋 개발 로드맵

- [x] **Phase 1 (MVP)** — AI 문제 생성, 타이머 퀴즈, 리더보드
- [x] PDF 업로드 및 파싱
- [x] DALL-E 이미지 포함 문제
- [ ] **Phase 2** — Firebase Authentication 도입
- [ ] 관리자 통계 대시보드 (오답률 분석, CSV 내보내기)
- [ ] QR 코드 공유
- [ ] 세트 활성화 기간 설정
- [ ] 부서별 리더보드 필터링

---

*Made with ❤️ using OpenAI + Firebase*
