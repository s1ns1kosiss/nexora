'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Printer, Loader2, FileText, ArrowLeft } from 'lucide-react'
import ThemeToggle from '@/components/ThemeToggle'
import { api, setOnUnauthorized } from '@/lib/api'

export default function ReportsPage() {
  const params = useParams()
  const router = useRouter()
  const [report, setReport] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const projectId = params.id as string

  useEffect(() => {
    setOnUnauthorized(() => { localStorage.removeItem('token'); router.push('/login') })
    loadReport()
    return () => setOnUnauthorized(null)
  }, [])

  async function loadReport() {
    try {
      const data = await api.reports.list(projectId)
      setReport(Array.isArray(data) ? data[data.length - 1] : data)
    } catch {
      setReport(null)
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => window.print()

  if (loading) {
    return <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-slate-950"><Loader2 className="h-8 w-8 animate-spin text-indigo-600" /></div>
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      <div className="pointer-events-none fixed inset-0 bg-grid-gray dark:bg-grid-white" style={{ backgroundSize: '60px 60px' }} />

      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3">
          <Link href={`/analysis/${projectId}/conversation`} className="flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
            <ArrowLeft className="h-4 w-4" /> Conversación
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold text-white shadow-sm">N</div>
            <span className="bg-gradient-to-r from-gray-900 to-gray-500 bg-clip-text text-lg font-bold text-transparent dark:from-gray-100 dark:to-gray-400">Reporte</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-all hover:bg-gray-50 hover:shadow-sm print:hidden dark:border-gray-700 dark:bg-slate-900 dark:text-gray-300 dark:hover:bg-slate-800">
              <Printer className="h-3.5 w-3.5" /> Imprimir
            </button>
            <div className="print:hidden"><ThemeToggle /></div>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-4xl px-6 py-8">
        {!report ? (
          <div className="animate-fade-in rounded-2xl border border-dashed border-gray-300 bg-white p-16 text-center shadow-sm dark:border-gray-700 dark:bg-slate-900">
            <FileText className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600" />
            <h3 className="mt-6 text-xl font-semibold text-gray-900 dark:text-gray-100">Sin reporte disponible</h3>
            <p className="mt-3 text-gray-500 dark:text-gray-400">Genere el reporte desde la conversación con la IA.</p>
            <Link href={`/analysis/${projectId}/conversation`}
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:scale-105 dark:shadow-indigo-900/30">
              Ir a la conversación
            </Link>
          </div>
        ) : (
          <div className="animate-fade-in rounded-2xl border border-gray-200/80 bg-white p-8 shadow-xl shadow-gray-200/50 dark:border-gray-800 dark:bg-slate-900 dark:shadow-black/20">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-6 dark:border-gray-800">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-950/50 dark:to-purple-950/50">
                <FileText className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Reporte Técnico</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Generado por Nexora AI</p>
              </div>
            </div>
            <div className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 dark:prose-headings:text-gray-100 dark:prose-p:text-gray-300 dark:prose-strong:text-gray-100">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-700 dark:text-gray-300">{report.content}</pre>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
