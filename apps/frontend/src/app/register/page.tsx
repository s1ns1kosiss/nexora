'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Loader2, ArrowRight, User, Mail, Lock, Building2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

export default function RegisterPage() {
  const router = useRouter()
  const { register } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', organizationName: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Error al registrarse')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50 p-4 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <div className="pointer-events-none fixed inset-0 bg-grid-gray dark:bg-grid-white" style={{ backgroundSize: '60px 60px' }} />

      <div className="animate-scale-in w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-lg font-bold text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">N</div>
            <span className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent dark:from-gray-100 dark:to-gray-400">Nexora</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white/80 p-8 shadow-xl shadow-gray-200/50 backdrop-blur-xl dark:border-gray-800 dark:bg-slate-900/80 dark:shadow-black/20">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Crear cuenta</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Regístrese para comenzar a usar Nexora</p>

          {error && (
            <div className="mt-6 animate-fade-in rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-400">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {[{ icon: User, placeholder: 'Nombre completo', key: 'name', type: 'text' },
              { icon: Mail, placeholder: 'Correo electrónico', key: 'email', type: 'email' },
              { icon: Lock, placeholder: 'Contraseña', key: 'password', type: 'password' },
              { icon: Building2, placeholder: 'Nombre de la organización', key: 'organizationName', type: 'text' },
            ].map((field) => (
              <div key={field.key} className="relative">
                <field.icon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input type={field.type} placeholder={field.placeholder} required={field.key !== 'organizationName'} minLength={field.key === 'password' ? 6 : undefined}
                  value={(form as any)[field.key]} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 transition-all focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-slate-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-indigo-500" />
              </div>
            ))}
            <button type="submit" disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 dark:shadow-indigo-900/30">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Crear cuenta'}
              {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          ¿Ya tiene cuenta?{' '}
          <Link href="/login" className="font-medium text-indigo-600 transition-colors hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">Inicie sesión</Link>
        </p>
      </div>
    </div>
  )
}
