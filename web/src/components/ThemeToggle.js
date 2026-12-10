'use client'

import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const STORAGE_KEY = 'agrovani_theme'

export default function ThemeToggle() {
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    const savedTheme = localStorage.getItem(STORAGE_KEY)
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme)
      document.documentElement.dataset.theme = savedTheme
    }
  }, [])

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    document.documentElement.dataset.theme = nextTheme
    localStorage.setItem(STORAGE_KEY, nextTheme)
  }

  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  const Icon = theme === 'dark' ? Sun : Moon

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="theme-toggle fixed bottom-5 left-5 z-[1000] inline-flex h-12 w-12 items-center justify-center rounded-full border border-blue-200/30 bg-blue-950/80 text-yellow-300 shadow-[0_12px_36px_rgba(0,0,0,0.35)] backdrop-blur-2xl transition hover:-translate-y-0.5 hover:border-yellow-300/50 hover:bg-blue-900/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
    >
      <Icon className="h-5 w-5" />
    </button>
  )
}
