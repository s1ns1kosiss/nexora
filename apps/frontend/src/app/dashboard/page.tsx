'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, FolderOpen, Clock, BarChart3, ChevronRight, Loader2, FileText, Bot } from 'lucide-react'
import NavHeader from '@/components/NavHeader'
import { api, setOnUnauthorized, ApiError } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'

interface Project {
  id: string
  name: string
  description: string
  createdAt: string
  status: string
}

export default function DashboardPage() {
  const router = useRouter()
  const { token, loading: authLoading } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ total: 0, analysis: 0, architecture: 0, reports: 0 })

  useEffect(() => {
    setOnUnauthorized(() => { localStorage.removeItem('token'); router.push('/login') })
    if (!authLoading && !token) { router.push('/login'); return }
    if (token) loadProjects()
    return () => setOnUnauthorized(null)
  }, [token, authLoading])

  async function loadProjects() {
    try {
      const data = await api.projects.list('')
      setProjects(data)
      setStats({
        total: data.length,
        analysis: data.filter((p: any) => p.status === 'analysis').length,
        architecture: data.filter((p: any) => p.status === 'architecture').length,
        reports: data.filter((p: any) => p.status === 'completed' || p.status === 'report').length,
      })
    } catch (err: any) {
      if (err instanceof ApiError && err.status === 401) { setLoading(false); return }
      setProjects([])
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date: string) => new Date(date).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' })

  const statusColors: Record<string, string> = {
    analysis: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400',
    architecture: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400',
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
    report: 'bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-400',
  }

  const statusLabels: Record<string, string> = {
    analysis: 'Análisis', architecture: 'Arquitectura', completed: 'Completado', report: 'Reporte',
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      <div className="pointer-events-none fixed inset-0 bg-grid-gray dark:bg-grid-white" style={{ backgroundSize: '60px 60px' }} />
      <NavHeader title="Dashboard" showBack={false} showNav />

      <main className="relative mx-auto max-w-5xl px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Mis proyectos</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Gestione sus análisis y arquitecturas de software</p>
          </div>
          <Link href="/analysis/new"
            className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:scale-105 active:scale-95 dark:shadow-indigo-900/30">
            <Plus className="h-4 w-4" /> Nuevo proyecto
          </Link>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-4">
          {[
            { icon: FolderOpen, label: 'Total proyectos', value: stats.total, bg: 'bg-indigo-100 dark:bg-indigo-950/50', text: 'text-indigo-600 dark:text-indigo-400' },
            { icon: Bot, label: 'En análisis', value: stats.analysis, bg: 'bg-amber-100 dark:bg-amber-950/50', text: 'text-amber-600 dark:text-amber-400' },
            { icon: BarChart3, label: 'Con arquitectura', value: stats.architecture, bg: 'bg-blue-100 dark:bg-blue-950/50', text: 'text-blue-600 dark:text-blue-400' },
            { icon: FileText, label: 'Reportes', value: stats.reports, bg: 'bg-purple-100 dark:bg-purple-950/50', text: 'text-purple-600 dark:text-purple-400' },
          ].map((stat) => (
            <div key={stat.label} className="group rounded-2xl border border-gray-200/80 bg-white/60 p-5 backdrop-blur-sm transition-all hover:shadow-lg hover:-translate-y-0.5 dark:border-gray-800 dark:bg-slate-900/60">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} transition-transform group-hover:scale-110`}>
                <stat.icon className={`h-5 w-5 ${stat.text}`} />
              </div>
              <div className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-indigo-600" /></div>
        ) : projects.length === 0 ? (
          <div className="animate-fade-in rounded-2xl border border-dashed border-gray-300 bg-white p-16 text-center shadow-sm dark:border-gray-700 dark:bg-slate-900">
            <FolderOpen className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600" />
            <h3 className="mt-4 text-xl font-semibold text-gray-900 dark:text-gray-100">No hay proyectos aún</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Cree su primer proyecto para comenzar el análisis con IA.</p>
            <Link href="/analysis/new"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:scale-105 dark:shadow-indigo-900/30">
              <Plus className="h-4 w-4" /> Crear proyecto
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((project, i) => (
              <Link key={project.id} href={`/analysis/${project.id}/conversation`}
                className="group animate-slide-up flex items-center justify-between rounded-2xl border border-gray-200/80 bg-white/60 p-5 backdrop-blur-sm transition-all hover:shadow-lg hover:-translate-y-0.5 dark:border-gray-800 dark:bg-slate-900/60"
                style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-950/50 dark:to-purple-950/50">
                    <FolderOpen className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors dark:text-gray-100 dark:group-hover:text-indigo-400">{project.name}</h3>
                    {project.description && <p className="mt-0.5 text-sm text-gray-500 line-clamp-1 dark:text-gray-400">{project.description}</p>}
                    <div className="mt-1.5 flex items-center gap-3 text-xs text-gray-400 dark:text-gray-500">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDate(project.createdAt)}</span>
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[project.status] || 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'}`}>{statusLabels[project.status] || project.status}</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-300 transition-all group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:text-gray-600 dark:group-hover:text-indigo-400" />
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
