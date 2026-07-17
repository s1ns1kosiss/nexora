'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Bot, BarChart3, Shield, FileText, Sparkles, Menu, X, Moon, Sun } from 'lucide-react'

export default function LandingPage() {
  const router = useRouter()
  const [mobileMenu, setMobileMenu] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('nexora-theme')
    if (stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDark(true)
    }
  }, [])

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    localStorage.setItem('nexora-theme', next ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', next)
  }

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  useEffect(() => { if (token) router.push('/dashboard') }, [token, router])

  if (!mounted) return null

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <div className="pointer-events-none fixed inset-0 bg-grid-gray dark:bg-grid-white" style={{ backgroundSize: '60px 60px' }} />

      <header className="fixed top-0 z-50 w-full border-b border-gray-200/50 bg-white/70 backdrop-blur-xl dark:border-gray-800/50 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-lg font-bold text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">
              N
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent dark:from-gray-100 dark:to-gray-400">Nexora</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <button onClick={toggleTheme} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-800">
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {dark ? 'Claro' : 'Oscuro'}
            </button>
            <Link href="/login" className="text-sm font-medium text-gray-700 transition-colors hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100">Iniciar sesión</Link>
            <Link href="/register" className="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:scale-105 dark:shadow-indigo-900/30">
              Comenzar gratis
            </Link>
          </nav>

          <button className="md:hidden p-2 text-gray-600 dark:text-gray-400" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="border-t border-gray-200/50 bg-white/95 backdrop-blur-xl md:hidden dark:border-gray-800/50 dark:bg-slate-950/95">
            <div className="flex flex-col gap-2 px-6 py-4">
              <button onClick={() => { toggleTheme(); setMobileMenu(false) }} className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-800">
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                Modo {dark ? 'claro' : 'oscuro'}
              </button>
              <Link href="/login" onClick={() => setMobileMenu(false)} className="rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-800">Iniciar sesión</Link>
              <Link href="/register" onClick={() => setMobileMenu(false)} className="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-3 text-sm font-semibold text-white text-center">Comenzar gratis</Link>
            </div>
          </div>
        )}
      </header>

      <main className="relative mx-auto max-w-7xl px-6 pt-32 pb-20">
        <section className="flex flex-col items-center text-center">
          <div className="animate-fade-in mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Plataforma de Inteligencia de Software
          </div>

          <h1 className="animate-slide-up delay-100 max-w-4xl text-5xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">Arquitecto de Software</span>
            <br />
            <span className="text-gray-900 dark:text-gray-100">impulsado por IA</span>
          </h1>

          <p className="animate-slide-up delay-200 mt-6 max-w-2xl text-lg leading-relaxed text-gray-600 dark:text-gray-400">
            Analice, diseñe, estime costos y genere propuestas técnicas profesionales para sus proyectos de software.
            Transforme requerimientos en arquitecturas listas para implementar.
          </p>

          <div className="animate-slide-up delay-300 mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-indigo-200 transition-all hover:shadow-2xl hover:scale-105 hover:from-indigo-500 hover:to-purple-500 active:scale-95 dark:shadow-indigo-900/30"
            >
              Comenzar ahora
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/login"
              className="rounded-2xl border border-gray-300 bg-white px-8 py-4 text-base font-semibold text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow-md active:scale-95 dark:border-gray-700 dark:bg-slate-900 dark:text-gray-300 dark:hover:bg-slate-800"
            >
              Iniciar sesión
            </Link>
          </div>

          <div className="animate-fade-in delay-500 mt-16 grid w-full max-w-5xl gap-6 sm:grid-cols-3">
            {[
              { value: '5min', label: 'Análisis completo', icon: Bot },
              { value: '99%', label: 'Precisión técnica', icon: Shield },
              { value: '50+', label: 'Arquitecturas generadas', icon: BarChart3 },
            ].map((stat, i) => (
              <div key={stat.label} className="rounded-2xl border border-gray-200/80 bg-white/60 p-6 backdrop-blur-sm transition-all hover:shadow-lg hover:-translate-y-0.5 dark:border-gray-800 dark:bg-slate-900/60">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-950/50">
                    <stat.icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-32">
          <h2 className="animate-fade-in text-center text-3xl font-bold text-gray-900 dark:text-gray-100">
            Todo lo que necesita para{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">diseñar software</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-gray-600 dark:text-gray-400">
            Desde el análisis inicial hasta la propuesta técnica completa, Nexora lo acompaña en cada paso.
          </p>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Bot, title: 'Análisis Inteligente', desc: 'Conversación guiada con IA para entender sus requerimientos a profundidad.', bg: 'bg-indigo-100 dark:bg-indigo-950/50', text: 'text-indigo-600 dark:text-indigo-400' },
              { icon: BarChart3, title: 'Arquitectura Técnica', desc: 'Diseño completo de frontend, backend, base de datos e infraestructura.', bg: 'bg-purple-100 dark:bg-purple-950/50', text: 'text-purple-600 dark:text-purple-400' },
              { icon: Shield, title: 'Estimación de Costos', desc: 'Desglose detallado de costos de desarrollo, infraestructura y operación.', bg: 'bg-pink-100 dark:bg-pink-950/50', text: 'text-pink-600 dark:text-pink-400' },
              { icon: FileText, title: 'Propuesta Profesional', desc: 'Generación automática de propuestas técnicas listas para presentar.', bg: 'bg-indigo-100 dark:bg-indigo-950/50', text: 'text-indigo-600 dark:text-indigo-400' },
            ].map((feature, i) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-gray-200/80 bg-white/60 p-6 backdrop-blur-sm transition-all hover:shadow-xl hover:-translate-y-1 dark:border-gray-800 dark:bg-slate-900/60"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${feature.bg} transition-transform group-hover:scale-110`}>
                  <feature.icon className={`h-6 w-6 ${feature.text}`} />
                </div>
                <h3 className="mt-5 font-semibold text-gray-900 dark:text-gray-100">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-32">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 px-8 py-16 text-center shadow-2xl shadow-indigo-200 dark:shadow-indigo-900/30">
            <div className="pointer-events-none absolute inset-0 bg-grid-white opacity-10" style={{ backgroundSize: '40px 40px' }} />
            <h2 className="relative text-3xl font-bold text-white sm:text-4xl">¿Listo para transformar su forma de diseñar software?</h2>
            <p className="relative mx-auto mt-4 max-w-2xl text-indigo-100">Cree su primera arquitectura en minutos. No requiere configuración ni instalación.</p>
            <Link
              href="/register"
              className="relative mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-semibold text-indigo-700 shadow-lg transition-all hover:shadow-xl hover:scale-105 active:scale-95"
            >
              Comenzar gratis ahora
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </section>

        <footer className="mt-20 border-t border-gray-200/50 pt-8 text-center text-sm text-gray-500 dark:border-gray-800/50 dark:text-gray-400">
          &copy; {new Date().getFullYear()} Nexora. Todos los derechos reservados.
        </footer>
      </main>
    </div>
  )
}
