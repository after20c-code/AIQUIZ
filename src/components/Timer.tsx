import { useEffect, useState, useCallback } from 'react'

interface TimerProps {
  seconds: number
  onTimeout: () => void
  isActive: boolean
}

export default function Timer({ seconds, onTimeout, isActive }: TimerProps) {
  const [remaining, setRemaining] = useState(seconds)

  const handleTimeout = useCallback(() => {
    onTimeout()
  }, [onTimeout])

  useEffect(() => {
    setRemaining(seconds)
  }, [seconds])

  useEffect(() => {
    if (!isActive) return
    if (remaining <= 0) {
      handleTimeout()
      return
    }
    const timer = setTimeout(() => setRemaining((r) => r - 1), 1000)
    return () => clearTimeout(timer)
  }, [remaining, isActive, handleTimeout])

  const ratio = remaining / seconds
  const circumference = 2 * Math.PI * 40

  let color = '#22C55E'
  let textColor = 'text-green-600'
  let isUrgent = false

  if (ratio <= 0.1) {
    color = '#EF4444'
    textColor = 'text-red-600'
    isUrgent = true
  } else if (ratio <= 0.5) {
    color = '#EAB308'
    textColor = 'text-yellow-600'
  }

  const strokeDashoffset = circumference * (1 - ratio)

  return (
    <div className={`relative inline-flex items-center justify-center ${isUrgent ? 'shake' : ''}`}>
      <svg width="96" height="96" viewBox="0 0 96 96">
        <circle
          cx="48"
          cy="48"
          r="40"
          fill="none"
          stroke="#E5E7EB"
          strokeWidth="8"
        />
        <circle
          cx="48"
          cy="48"
          r="40"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(-90 48 48)"
          className={`transition-all duration-1000 ${isUrgent ? 'pulse-border' : ''}`}
        />
      </svg>
      <div className={`absolute text-2xl font-bold ${textColor}`}>
        {remaining}
      </div>
    </div>
  )
}
