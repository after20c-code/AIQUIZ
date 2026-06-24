import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAdminStore } from './store/useStore'

// Admin pages
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import CreateQuizSet from './pages/admin/CreateQuizSet'
import ReviewQuestions from './pages/admin/ReviewQuestions'
import SeedOscarQuiz from './pages/admin/SeedOscarQuiz'

// Participant pages
import Home from './pages/participant/Home'
import NicknameInput from './pages/participant/NicknameInput'
import QuizList from './pages/participant/QuizList'
import QuizPlay from './pages/participant/QuizPlay'
import Results from './pages/participant/Results'
import Leaderboard from './pages/Leaderboard'

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAdmin, checkAdmin } = useAdminStore()
  useEffect(() => { checkAdmin() }, [checkAdmin])
  if (!isAdmin) return <Navigate to="/admin/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="max-w-2xl mx-auto min-h-screen">
        <Routes>
          {/* 공통 */}
          <Route path="/" element={<Home />} />
          <Route path="/leaderboard/:setId" element={<Leaderboard />} />

          {/* 임직원 */}
          <Route path="/quiz" element={<QuizList />} />
          <Route path="/quiz/:setId/join" element={<NicknameInput />} />
          <Route path="/quiz/:setId/play" element={<QuizPlay />} />
          <Route path="/quiz/:setId/results" element={<Results />} />

          {/* 관리자 */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/create" element={<AdminRoute><CreateQuizSet /></AdminRoute>} />
          <Route path="/admin/review" element={<AdminRoute><ReviewQuestions /></AdminRoute>} />
          <Route path="/admin/seed-oscar" element={<AdminRoute><SeedOscarQuiz /></AdminRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
