'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

const MODES = {
  focus: { label: '集中', duration: 25 * 60, color: '#FF6B6B' },
  shortBreak: { label: '短い休憩', duration: 5 * 60, color: '#4ECDC4' },
  longBreak: { label: '長い休憩', duration: 15 * 60, color: '#45B7D1' },
}

export default function PomodoroTimer() {
  const [mode, setMode] = useState('focus')
  const [timeLeft, setTimeLeft] = useState(MODES.focus.duration)
  const [isRunning, setIsRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const [completedToday, setCompletedToday] = useState(0)
  const intervalRef = useRef(null)
  const audioCtxRef = useRef(null)

  const currentMode = MODES[mode]
  const progress = 1 - timeLeft / currentMode.duration

  const playSound = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()
      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)
      oscillator.frequency.setValueAtTime(880, ctx.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.5)
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5)
      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + 0.5)
    } catch (e) {}
  }, [])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current)
            setIsRunning(false)
            playSound()
            if (mode === 'focus') {
              setSessions(s => {
                const next = s + 1
                setCompletedToday(c => c + 1)
                if (next % 4 === 0) {
                  setMode('longBreak')
                  setTimeLeft(MODES.longBreak.duration)
                } else {
                  setMode('shortBreak')
                  setTimeLeft(MODES.shortBreak.duration)
                }
                return next
              })
            } else {
              setMode('focus')
              setTimeLeft(MODES.focus.duration)
            }
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(intervalRef.current)
  }, [isRunning, mode, playSound])

  const handleModeChange = (newMode) => {
    setMode(newMode)
    setTimeLeft(MODES[newMode].duration)
    setIsRunning(false)
    clearInterval(intervalRef.current)
  }

  const handleReset = () => {
    setTimeLeft(currentMode.duration)
    setIsRunning(false)
    clearInterval(intervalRef.current)
  }

  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, '0')
  const seconds = (timeLeft % 60).toString().padStart(2, '0')

  const circumference = 2 * Math.PI * 120
  const dashOffset = circumference * (1 - progress)

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${currentMode.color}22 0%, #1a1a2e 50%, #16213e 100%)`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Segoe UI', sans-serif",
      transition: 'background 0.5s ease',
      padding: '20px',
    }}>
      <h1 style={{
        color: '#fff',
        fontSize: '2rem',
        marginBottom: '2rem',
        fontWeight: '300',
        letterSpacing: '0.1em',
      }}>🍅 ポモドーロタイマー</h1>

      {/* Mode Selector */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '3rem',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '50px',
        padding: '6px',
      }}>
        {Object.entries(MODES).map(([key, val]) => (
          <button
            key={key}
            onClick={() => handleModeChange(key)}
            style={{
              padding: '10px 20px',
              borderRadius: '50px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: mode === key ? '600' : '400',
              background: mode === key ? val.color : 'transparent',
              color: '#fff',
              transition: 'all 0.3s ease',
              transform: mode === key ? 'scale(1.05)' : 'scale(1)',
            }}
          >
            {val.label}
          </button>
        ))}
      </div>

      {/* Timer Circle */}
      <div style={{ position: 'relative', marginBottom: '3rem' }}>
        <svg width="280" height="280" viewBox="0 0 280 280">
          <circle cx="140" cy="140" r="120" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
          <circle
            cx="140" cy="140" r="120"
            fill="none"
            stroke={currentMode.color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 140 140)"
            style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease' }}
          />
        </svg>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: '4rem',
            fontWeight: '200',
            color: '#fff',
            letterSpacing: '0.05em',
            lineHeight: '1',
          }}>
            {minutes}:{seconds}
          </div>
          <div style={{
            color: currentMode.color,
            fontSize: '1rem',
            marginTop: '8px',
            fontWeight: '500',
          }}>
            {currentMode.label}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '3rem' }}>
        <button
          onClick={handleReset}
          style={{
            width: '56px', height: '56px',
            borderRadius: '50%',
            border: '2px solid rgba(255,255,255,0.3)',
            background: 'transparent',
            color: '#fff',
            fontSize: '1.2rem',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >↺</button>
        <button
          onClick={() => setIsRunning(!isRunning)}
          style={{
            width: '80px', height: '80px',
            borderRadius: '50%',
            border: 'none',
            background: currentMode.color,
            color: '#fff',
            fontSize: '1.8rem',
            cursor: 'pointer',
            boxShadow: `0 8px 32px ${currentMode.color}66`,
            transition: 'all 0.2s',
            transform: 'scale(1)',
          }}
          onMouseEnter={e => e.target.style.transform = 'scale(1.1)'}
          onMouseLeave={e => e.target.style.transform = 'scale(1)'}
        >
          {isRunning ? '⏸' : '▶'}
        </button>
        <button
          onClick={() => { handleModeChange('focus'); setSessions(0) }}
          style={{
            width: '56px', height: '56px',
            borderRadius: '50%',
            border: '2px solid rgba(255,255,255,0.3)',
            background: 'transparent',
            color: '#fff',
            fontSize: '1.1rem',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >⏭</button>
      </div>

      {/* Stats */}
      <div style={{
        display: 'flex',
        gap: '32px',
        color: 'rgba(255,255,255,0.7)',
        fontSize: '0.9rem',
        textAlign: 'center',
      }}>
        <div>
          <div style={{ fontSize: '2rem', fontWeight: '200', color: '#fff' }}>{completedToday}</div>
          <div>今日の集中</div>
        </div>
        <div style={{ width: '1px', background: 'rgba(255,255,255,0.2)' }} />
        <div>
          <div style={{ fontSize: '2rem', fontWeight: '200', color: '#fff' }}>{Math.floor(completedToday * 25)}</div>
          <div>集中分数</div>
        </div>
        <div style={{ width: '1px', background: 'rgba(255,255,255,0.2)' }} />
        <div>
          <div style={{ fontSize: '2rem', fontWeight: '200', color: '#fff' }}>{sessions % 4}/4</div>
          <div>次の長休憩まで</div>
        </div>
      </div>
    </div>
  )
}
