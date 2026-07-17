'use client'

import { Sun, Moon } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 shadow-sm transition-all hover:bg-gray-50 hover:shadow-md hover:scale-105 dark:border-gray-800 dark:bg-slate-900 dark:text-gray-400 dark:hover:bg-slate-800"
      aria-label="Cambiar tema"
    >
      <Sun className={`h-4 w-4 transition-all duration-300 ${theme === 'dark' ? 'scale-0 opacity-0 absolute' : 'scale-100 opacity-100'}`} />
      <Moon className={`h-4 w-4 transition-all duration-300 ${theme === 'light' ? 'scale-0 opacity-0 absolute' : 'scale-100 opacity-100'}`} />
    </button>
  )
}
