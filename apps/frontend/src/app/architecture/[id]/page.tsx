'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Monitor, Server, Database, Cloud, Lightbulb, CheckCircle, Layers, RotateCcw, Loader2, ArrowLeft } from 'lucide-react'
import ThemeToggle from '@/components/ThemeToggle'
import { api, setOnUnauthorized, ApiError } from '@/lib/api'

interface ArchitectureItem {
  id: string
  version: number
  name: string
  frontend: string
  frontendReason: string
  backend: string
  backendReason: string
  database: string
  databaseReason: string
  infrastructure: string
  infraReason: string
  reasoning: string
  selected: boolean
}

const layerConfig = [
  { key: 'frontend', icon: Monitor, title: 'Frontend', reasonKey: 'frontendReason', bg: 'bg-blue-100 dark:bg-blue-950/50', text: 'text-blue-600 dark:text-blue-400' },
  { key: 'backend', icon: Server, title: 'Backend', reasonKey: 'backendReason', bg: 'bg-emerald-100 dark:bg-emerald-950/50', text: 'text-emerald-600 dark:text-emerald-400' },
  { key: 'database', icon: Database, title: 'Base de Datos', reasonKey: 'databaseReason', bg: 'bg-violet-100 dark:bg-violet-950/50', text: 'text-violet-600 dark:text-violet-400' },
  { key: 'infrastructure', icon: Cloud, title: 'Infraestructura', reasonKey: 'infraReason', bg: 'bg-amber-100 dark:bg-amber-950/50', text: 'text-amber-600 dark:text-amber-400' },
]

export default function ArchitecturePage() {
  const params = useParams()
  const router = useRouter()
  const [architectures, setArchitectures] = useState<ArchitectureItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const projectId = params.id as string

  useEffect(() => {
    setOnUnauthorized(() => { localStorage.removeItem('token'); router.push('/login') })
    loadArchitectures()
    return () => setOnUnauthorized(null)
  }, [])

  async function loadArchitectures() {
    try {
      const data = await api.architectures.list(projectId)
      setArchitectures(data)
      const selected = data.find((a: ArchitectureItem) => a.selected)
      if (selected) setSelectedId(selected.id)
      else if (data.length > 0) setSelectedId(data[0].id)
    } catch {
      setArchitectures([])
    } finally {
      setLoading(false)
    }
  }

  async function generateArchitecture() {
    setGenerating(true)
    try { await api.ai.generateArchitecture(projectId); await loadArchitectures() } catch (err: any) {
      if (err instanceof ApiError && err.status !== 401) console.error(err)
    }
    setGenerating(false)
  }

  async function generateVariant() {
    setGenerating(true)
    try { await api.ai.generateArchitectureVariant(projectId); await loadArchitectures() } catch (err: any) {
      if (err instanceof ApiError && err.status !== 401) console.error(err)
    }
    setGenerating(false)
  }

  async function selectVersion(id: string) {
    try {
      await api.architectures.select(id)
      setSelectedId(id)
      setArchitectures((prev) => prev.map((a) => ({ ...a, selected: a.id === id })))
    } catch {}
  }

  const arch = architectures.find((a) => a.id === selectedId)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      <div className="pointer-events-none fixed inset-0 bg-grid-gray dark:bg-grid-white" style={{ backgroundSize: '60px 60px' }} />

      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <Link href={`/analysis/${projectId}/conversation`} className="flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
            <ArrowLeft className="h-4 w-4" /> Conversación
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold text-white shadow-sm">N</div>
            <span className="bg-gradient-to-r from-gray-900 to-gray-500 bg-clip-text text-lg font-bold text-transparent dark:from-gray-100 dark:to-gray-400">Arquitectura</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="relative mx-auto max-w-5xl px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-indigo-600" /></div>
        ) : architectures.length === 0 ? (
          <div className="animate-fade-in rounded-2xl border border-dashed border-gray-300 bg-white p-16 text-center shadow-sm dark:border-gray-700 dark:bg-slate-900">
            <Monitor className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600" />
            <h3 className="mt-6 text-xl font-semibold text-gray-900 dark:text-gray-100">Sin arquitectura generada</h3>
            <p className="mt-3 text-gray-500 max-w-md mx-auto dark:text-gray-400">Complete el análisis conversacional o genere una arquitectura directamente.</p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <button onClick={generateArchitecture} disabled={generating}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:scale-105 disabled:opacity-60 dark:shadow-indigo-900/30">
                {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lightbulb className="h-4 w-4" />} Generar Arquitectura
              </button>
              <Link href={`/analysis/${projectId}/conversation`}
                className="rounded-2xl border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50 hover:shadow-sm dark:border-gray-700 dark:bg-slate-900 dark:text-gray-300 dark:hover:bg-slate-800">
                Ir al Análisis
              </Link>
            </div>
          </div>
        ) : arch ? (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <Layers className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Versiones:</span>
                <div className="flex flex-wrap gap-2">
                  {architectures.map((a) => (
                    <button key={a.id} onClick={() => selectVersion(a.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${a.id === selectedId ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm' : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:bg-slate-900 dark:text-gray-400 dark:hover:bg-slate-800'}`}>
                      {a.name}{a.selected && <CheckCircle className="inline h-3 w-3 ml-1" />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={generateVariant} disabled={generating}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-all hover:bg-gray-50 hover:shadow-sm disabled:opacity-50 dark:border-gray-700 dark:bg-slate-900 dark:text-gray-300 dark:hover:bg-slate-800">
                  <RotateCcw className="h-3 w-3" /> Variante
                </button>
                <button onClick={generateArchitecture} disabled={generating}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-all hover:shadow-md hover:scale-105 disabled:opacity-60">
                  {generating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Lightbulb className="h-3 w-3" />} Nueva
                </button>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {layerConfig.map((layer, i) => {
                const content = (arch as any)[layer.key]
                const reason = (arch as any)[layer.reasonKey]
                return (
                  <div key={layer.key}
                    className="group rounded-2xl border border-gray-200/80 bg-white/60 p-6 shadow-sm backdrop-blur-sm transition-all hover:shadow-lg hover:-translate-y-0.5 dark:border-gray-800 dark:bg-slate-900/60"
                    style={{ animationDelay: `${i * 100}ms` }}>
                    <div className="flex items-center gap-3 mb-4">
                     <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${layer.bg} transition-transform group-hover:scale-110`}>
                         <layer.icon className={`h-5 w-5 ${layer.text}`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">{layer.title}</h3>
                        {arch?.name && <span className="text-xs text-gray-400 dark:text-gray-500">{arch.name}</span>}
                      </div>
                    </div>
                    <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed dark:text-gray-300">{content}</div>
                    {reason && (
                      <details className="mt-4">
                        <summary className="cursor-pointer text-xs font-medium text-gray-500 hover:text-gray-700 transition-colors dark:text-gray-400 dark:hover:text-gray-200">
                          <span className="inline-flex items-center gap-1"><Lightbulb className="h-3 w-3" /> Ver razonamiento</span>
                        </summary>
                        <p className="mt-2 text-xs text-gray-500 leading-relaxed rounded-xl bg-gray-50 p-3 dark:bg-slate-800 dark:text-gray-400">{reason}</p>
                      </details>
                    )}
                  </div>
                )
              })}
            </div>

            {arch?.reasoning && (
              <div className="rounded-2xl border border-gray-200/80 bg-white/60 p-6 shadow-sm backdrop-blur-sm dark:border-gray-800 dark:bg-slate-900/60">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-950/50">
                    <Lightbulb className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">Razonamiento de Arquitectura</h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed dark:text-gray-300">{arch.reasoning}</p>
              </div>
            )}

            <div className="flex items-center justify-between rounded-2xl border border-gray-200/80 bg-white/60 p-4 shadow-sm backdrop-blur-sm dark:border-gray-800 dark:bg-slate-900/60">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {architectures.length} {architectures.length === 1 ? 'versión' : 'versiones'} disponible{architectures.length !== 1 ? 's' : ''}
              </span>
              <div className="flex gap-2">
                <Link href={`/analysis/${projectId}/conversation`}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 transition-all hover:bg-gray-50 hover:shadow-sm dark:border-gray-700 dark:bg-slate-900 dark:text-gray-300 dark:hover:bg-slate-800">
                  Volver al análisis
                </Link>
                <Link href={`/reports/${projectId}`}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:shadow-md hover:scale-105">
                  Ver Reporte
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="animate-fade-in rounded-2xl border border-dashed border-gray-300 bg-white p-16 text-center shadow-sm dark:border-gray-700 dark:bg-slate-900">
            <Monitor className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600" />
            <h3 className="mt-6 text-xl font-semibold text-gray-900 dark:text-gray-100">Arquitectura no encontrada</h3>
            <p className="mt-3 text-gray-500 max-w-md mx-auto dark:text-gray-400">La versión seleccionada no está disponible.</p>
            <button onClick={loadArchitectures} className="mt-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:scale-105 dark:shadow-indigo-900/30">
              Recargar
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
