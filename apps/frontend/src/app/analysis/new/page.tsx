'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Lightbulb, Loader2, ArrowRight, Sparkles } from 'lucide-react'
import NavHeader from '@/components/NavHeader'
import { api, setOnUnauthorized, ApiError } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'

export default function NewAnalysisPage() {
  const router = useRouter()
  const { token, loading: authLoading } = useAuth()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!authLoading && !token) { router.push('/login'); return }
    setOnUnauthorized(() => { localStorage.removeItem('token'); router.push('/login') })
    return () => setOnUnauthorized(null)
  }, [token, authLoading])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    setSubmitting(true)
    setError('')

    try {
      const project = await api.projects.create({
        organizationId: '',
        name,
        description: description || 'Proyecto de análisis de software',
      })
      await api.ai.sendMessage(project.id, description || `Quiero analizar un proyecto llamado "${name}"`)
      router.push(`/analysis/${project.id}/conversation`)
    } catch (err: any) {
      if (err instanceof ApiError && err.status === 401) { router.push('/login'); return }
      setError(err.message || 'Error de conexión')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      <div className="pointer-events-none fixed inset-0 bg-grid-gray dark:bg-grid-white" style={{ backgroundSize: '60px 60px' }} />
      <NavHeader title="Nuevo Análisis" backUrl="/dashboard" />

      <main className="relative mx-auto max-w-2xl px-6 py-12">
        <div className="animate-fade-in text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" /> Nuevo análisis con IA
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Describa su proyecto</h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Cuéntenos sobre su proyecto y la IA lo guiará en el análisis.</p>
        </div>

        <div className="animate-slide-up delay-100 mt-10 rounded-2xl border border-gray-200/80 bg-white/60 p-8 shadow-xl shadow-gray-200/50 backdrop-blur-sm dark:border-gray-800 dark:bg-slate-900/60 dark:shadow-black/20">
          {error && (
            <div className="mb-6 animate-fade-in rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-400">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre del proyecto</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Plataforma E-commerce" required
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-slate-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-indigo-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Descripción inicial</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describa brevemente el proyecto: objetivo principal, usuarios, funcionalidades clave, tecnologías preferidas..." rows={8}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/20 resize-none dark:border-gray-700 dark:bg-slate-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-indigo-500" />
            </div>
            <div className="flex items-start gap-3 rounded-xl bg-indigo-50 p-4 dark:bg-indigo-950/30">
              <Lightbulb className="mt-0.5 h-5 w-5 flex-shrink-0 text-indigo-600 dark:text-indigo-400" />
              <div>
                <p className="text-sm font-medium text-indigo-900 dark:text-indigo-300">Sugerencia</p>
                <p className="mt-0.5 text-sm text-indigo-700 dark:text-indigo-400">Incluya detalles como tipo de aplicación, público objetivo, funcionalidades principales y stack tecnológico deseado.</p>
              </div>
            </div>
            <button type="submit" disabled={submitting || !name.trim()}
              className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 dark:shadow-indigo-900/30">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Iniciar análisis'}
              {!submitting && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
