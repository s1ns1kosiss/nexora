'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Send, Bot, User, Loader2, BarChart3, FileText, Lightbulb, ArrowLeft, Monitor } from 'lucide-react'
import ThemeToggle from '@/components/ThemeToggle'
import { api, setOnUnauthorized, ApiError } from '@/lib/api'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export default function ConversationPage() {
  const params = useParams()
  const router = useRouter()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [projectName, setProjectName] = useState('')
  const [projectStatus, setProjectStatus] = useState('analysis')

  const projectId = params.id as string

  useEffect(() => {
    setOnUnauthorized(() => { localStorage.removeItem('token'); router.push('/login') })
    loadConversation()
    return () => setOnUnauthorized(null)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function loadConversation() {
    try {
      const [conv, proj] = await Promise.all([
        api.conversations.get(projectId),
        api.projects.get(projectId),
      ])
      setProjectName(proj.name)
      setProjectStatus(proj.status)
      setMessages(conv.messages || conv)
    } catch (err: any) {
      if (err instanceof ApiError && err.status === 401) router.push('/login')
    } finally {
      setLoading(false)
    }
  }

  async function sendMessage(content?: string) {
    const message = content || input
    if (!message.trim() || sending) return
    setSending(true)
    setInput('')

    const tempId = `temp-${Date.now()}`
    setMessages((prev) => [...prev, { id: tempId, role: 'user', content: message, createdAt: new Date().toISOString() }])

    try {
      const data = await api.ai.sendMessage(projectId, message)
      setMessages((prev) => [...prev, data.userMessage, data.assistantMessage])
      const proj = await api.projects.get(projectId)
      setProjectStatus(proj.status)
    } catch {
      setMessages((prev) => prev.map((m) => m.id === tempId ? { ...m, content: 'Error al enviar mensaje.' } : m))
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }

  const quickActions = [
    { label: 'Generar Arquitectura', icon: Monitor, action: () => sendMessage('Genera la arquitectura técnica del proyecto'), bg: 'bg-indigo-100 dark:bg-indigo-950/50', text: 'text-indigo-600 dark:text-indigo-400' },
    { label: 'Estimar Costos', icon: BarChart3, action: () => sendMessage('Genera una estimación de costos del proyecto'), bg: 'bg-emerald-100 dark:bg-emerald-950/50', text: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Analizar Riesgos', icon: Lightbulb, action: () => sendMessage('Analiza los riesgos técnicos del proyecto'), bg: 'bg-amber-100 dark:bg-amber-950/50', text: 'text-amber-600 dark:text-amber-400' },
    { label: 'Generar Reporte', icon: FileText, action: () => sendMessage('Genera el reporte técnico completo'), bg: 'bg-purple-100 dark:bg-purple-950/50', text: 'text-purple-600 dark:text-purple-400' },
  ]

  const statusInfo: Record<string, { color: string; label: string }> = {
    analysis: { color: 'bg-amber-500', label: 'En análisis' },
    architecture: { color: 'bg-blue-500', label: 'Arquitectura lista' },
    completed: { color: 'bg-emerald-500', label: 'Completado' },
  }
  const status = statusInfo[projectStatus] || { color: 'bg-gray-400', label: projectStatus }

  if (loading) {
    return <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-slate-950"><Loader2 className="h-8 w-8 animate-spin text-indigo-600" /></div>
  }

  return (
    <div className="flex h-screen flex-col bg-gray-50 dark:bg-slate-950">
      <header className="flex items-center justify-between border-b border-gray-200 bg-white/80 px-6 py-3 backdrop-blur-md dark:border-gray-800 dark:bg-slate-950/80">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
            <ArrowLeft className="h-4 w-4" /> Proyectos
          </Link>
          <div className="h-5 w-px bg-gray-200 dark:bg-gray-800" />
          <div>
            <h1 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{projectName}</h1>
            <div className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${status.color}`} />
              <span className="text-xs text-gray-500 dark:text-gray-400">{status.label}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {projectStatus !== 'analysis' && (
            <>
              <Link href={`/architecture/${projectId}`} className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-700 dark:bg-slate-900 dark:text-gray-300 dark:hover:bg-slate-800">
                <Monitor className="h-3.5 w-3.5" /> Arquitectura
              </Link>
              <Link href={`/reports/${projectId}`} className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-all hover:shadow-md dark:shadow-indigo-900/30">
                <FileText className="h-3.5 w-3.5" /> Reporte
              </Link>
            </>
          )}
          <ThemeToggle />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6">
          {messages.length === 0 ? (
            <div className="animate-fade-in flex flex-col items-center justify-center py-16">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-950/50 dark:to-purple-950/50">
                <Bot className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-100">Inicie el análisis conversacional</h2>
              <p className="mt-2 max-w-md text-center text-sm text-gray-500 dark:text-gray-400">Describa su proyecto o seleccione una acción rápida.</p>
              <div className="mt-8 grid w-full max-w-lg gap-3 sm:grid-cols-2">
                {quickActions.map((action) => (
                  <button key={action.label} onClick={action.action}
                    className="group flex items-center gap-3 rounded-2xl border border-gray-200/80 bg-white/60 p-4 text-left backdrop-blur-sm transition-all hover:shadow-lg hover:-translate-y-0.5 dark:border-gray-800 dark:bg-slate-900/60">
                     <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.bg}`}>
                       <action.icon className={`h-5 w-5 ${action.text}`} />
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{action.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-${msg.role === 'user' ? 'slide-in-right' : 'slide-in-left'}`}>
                  {msg.role === 'assistant' && (
                    <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-950/50 dark:to-purple-950/50">
                      <Bot className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-2xl px-5 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30'
                      : 'border border-gray-200/80 bg-white shadow-sm dark:border-gray-700 dark:bg-slate-900 dark:text-gray-100'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  {msg.role === 'user' && (
                    <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gray-100 dark:bg-slate-800">
                      <User className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                    </div>
                  )}
                </div>
              ))}
              {sending && (
                <div className="flex items-start gap-3 animate-slide-in-left">
                  <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-950/50 dark:to-purple-950/50">
                    <Bot className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="rounded-2xl border border-gray-200/80 bg-white px-5 py-3 shadow-sm dark:border-gray-700 dark:bg-slate-900">
                    <span className="flex gap-1">
                      <span className="h-2 w-2 animate-typing rounded-full bg-gray-400 dark:bg-gray-500" style={{ animationDelay: '0ms' }} />
                      <span className="h-2 w-2 animate-typing rounded-full bg-gray-400 dark:bg-gray-500" style={{ animationDelay: '300ms' }} />
                      <span className="h-2 w-2 animate-typing rounded-full bg-gray-400 dark:bg-gray-500" style={{ animationDelay: '600ms' }} />
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {messages.length > 0 && (
        <div className="border-t border-gray-200 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-slate-950/80">
          <div className="mx-auto max-w-3xl px-4 py-2">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {quickActions.map((action) => (
                <button key={action.label} onClick={action.action}
                  className="flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:bg-gray-50 hover:shadow-sm hover:scale-105 dark:border-gray-700 dark:bg-slate-900 dark:text-gray-400 dark:hover:bg-slate-800">
                  <action.icon className="h-3 w-3" /> {action.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-gray-200 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-3xl items-end gap-3 px-4 py-3">
          <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown}
            placeholder="Escriba su mensaje..." rows={1}
            className="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl border border-gray-300 bg-white px-5 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-slate-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-indigo-500" />
          <button onClick={() => sendMessage()} disabled={!input.trim() || sending}
            className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 dark:shadow-indigo-900/30">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}
