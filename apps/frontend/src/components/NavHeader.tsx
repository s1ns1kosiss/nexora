'use client'

import Link from 'next/link'
import { ArrowLeft, LogOut, LayoutDashboard } from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import { useAuth } from '@/hooks/useAuth'

interface NavHeaderProps {
  title: string
  backUrl?: string
  showBack?: boolean
  showNav?: boolean
}

export default function NavHeader({ title, backUrl = '/dashboard', showBack = true, showNav = false }: NavHeaderProps) {
  const { logout } = useAuth()

  const handleLogout = () => {
    logout()
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-4">
          {showBack && (
            <Link
              href={backUrl}
              className="flex items-center gap-1.5 text-sm text-gray-500 transition-all hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
            >
              <ArrowLeft className="h-4 w-4" /> Volver
            </Link>
          )}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold text-white shadow-sm">
              N
            </div>
            <span className="bg-gradient-to-r from-gray-900 to-gray-500 bg-clip-text text-lg font-bold text-transparent dark:from-gray-100 dark:to-gray-400">
              {title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {showNav && (
            <>
              <Link
                href="/dashboard"
                className="hidden sm:flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-800"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>

            </>
          )}
          <ThemeToggle />
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-800"
            title="Cerrar sesión"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  )
}
