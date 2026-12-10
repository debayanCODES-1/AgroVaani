'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, BadgeCheck, Building2, ShieldCheck, UserRound, Lock, Mail, MapPin, ChevronRight, CheckCircle2, ShoppingCart, Truck } from 'lucide-react'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import InstallAppButton from '@/components/InstallAppButton'

const roles = [
  {
    key: 'farmer',
    label: 'Farmer',
    accent: 'emerald',
    username: 'farmer@agrovani.in',
    password: 'AgroVani@123',
    redirect: '/farmer/onboarding',
    badge: 'Crop & field access',
  },
  {
    key: 'seller',
    label: 'Seller',
    accent: 'amber',
    username: 'seller@agrovani.in',
    password: 'AgroVani@123',
    redirect: '/seller/dashboard',
    badge: 'Residue marketplace',
  },
  {
    key: 'buyer',
    label: 'Buyer',
    accent: 'sky',
    username: 'buyer@agrovani.in',
    password: 'AgroVani@123',
    redirect: '/buyer/dashboard',
    badge: 'Marketplace & orders',
  },
  {
    key: 'driver',
    label: 'Driver',
    accent: 'violet',
    username: 'driver@agrovani.in',
    password: 'AgroVani@123',
    redirect: '/driver/dashboard',
    badge: 'Pickup & route access',
  },
  {
    key: 'admin',
    label: 'Admin',
    accent: 'blue',
    username: 'admin@agrovani.in',
    password: 'AgroVani@123',
    redirect: '/admin/dashboard',
    badge: 'Monitoring & oversight',
  },
]

const roleStyles = {
  farmer: {
    ring: 'ring-yellow-300',
    bg: 'from-blue-600 to-blue-400',
    text: 'text-yellow-300',
    chip: 'bg-blue-900/70 text-blue-100',
    button: 'bg-blue-600 hover:bg-blue-500',
  },
  seller: {
    ring: 'ring-yellow-300',
    bg: 'from-blue-700 to-yellow-500',
    text: 'text-yellow-300',
    chip: 'bg-blue-900/70 text-blue-100',
    button: 'bg-blue-600 hover:bg-blue-500',
  },
  buyer: {
    ring: 'ring-blue-300',
    bg: 'from-blue-600 to-cyan-400',
    text: 'text-blue-200',
    chip: 'bg-blue-900/70 text-blue-100',
    button: 'bg-blue-600 hover:bg-blue-500',
  },
  driver: {
    ring: 'ring-yellow-300',
    bg: 'from-yellow-500 to-amber-400',
    text: 'text-yellow-300',
    chip: 'bg-blue-900/70 text-blue-100',
    button: 'bg-blue-600 hover:bg-blue-500',
  },
  admin: {
    ring: 'ring-blue-300',
    bg: 'from-blue-700 to-blue-500',
    text: 'text-blue-200',
    chip: 'bg-blue-900/70 text-blue-100',
    button: 'bg-blue-600 hover:bg-blue-500',
  },
}

export default function LoginPage() {
  const router = useRouter()
  const [activeRole, setActiveRole] = useState('farmer')
  const [form, setForm] = useState({ email: 'farmer@agrovani.in', password: 'AgroVani@123' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const currentRole = useMemo(
    () => roles.find((role) => role.key === activeRole) || roles[0],
    [activeRole],
  )

  const handleSubmit = (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')

    const trimEmail = form.email.trim().toLowerCase()
    const trimPassword = form.password.trim()

    const valid = trimEmail === currentRole.username.toLowerCase() && trimPassword === currentRole.password

    if (!valid) {
      setBusy(false)
      setError('Invalid credentials. Please use the correct username and password for this role.')
      return
    }

    const sessionUser = {
      role: currentRole.key,
      name: currentRole.label,
      email: trimEmail,
      loginAt: new Date().toISOString(),
    }

    localStorage.setItem('agrovani_user', JSON.stringify(sessionUser))
    router.push(currentRole.redirect)
    setBusy(false)
  }

  const setInput = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  return (
    <main className="page-onboarding bg-image min-h-screen text-blue-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="glass-panel overflow-hidden rounded-[28px] border border-blue-100/25 bg-blue-950/55 shadow-[0_28px_90px_rgba(0,0,0,0.48)]">
          <div className="flex flex-wrap items-center justify-end gap-3 px-6 pt-5 lg:px-10"><InstallAppButton compact /><LanguageSwitcher /></div>
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-sky-300 to-yellow-300" />

          <div className="flex flex-col gap-0 lg:flex-row">
            <section className="flex-1 border-b border-blue-100/15 bg-blue-950/25 px-6 py-8 text-blue-50 lg:border-b-0 lg:border-r lg:px-10 lg:py-10">
              <div className="flex items-center justify-between gap-4 border-b border-blue-100/15 pb-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-yellow-300">AgroVani</p>
                  <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">Agriculture workspace</h1>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-yellow-200/30 bg-yellow-300/10 text-yellow-300">
                  <ShieldCheck className="h-6 w-6" />
                </div>
              </div>

              <div className="glass-card mt-8 rounded-[20px] p-5">
                <div className="flex items-center gap-3">
                  <div className={`rounded-full bg-gradient-to-r ${roleStyles[currentRole.key].bg} p-2`}>
                    {currentRole.key === 'farmer' && <UserRound className="h-5 w-5 text-white" />}
                    {currentRole.key === 'seller' && <Building2 className="h-5 w-5 text-white" />}
                    {currentRole.key === 'buyer' && <ShoppingCart className="h-5 w-5 text-white" />}
                    {currentRole.key === 'driver' && <Truck className="h-5 w-5 text-white" />}
                    {currentRole.key === 'admin' && <BadgeCheck className="h-5 w-5 text-white" />}
                    {currentRole.key === 'driver' && <Truck className="h-5 w-5 text-white" />}
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-blue-200/65">Workspace access</p>
                    <p className="text-xl font-semibold text-white">{currentRole.label} Login</p>
                  </div>
                </div>

                <div className={`mt-5 inline-flex rounded-full ${roleStyles[currentRole.key].chip} px-3 py-1 text-xs font-semibold`}>
                  {currentRole.badge}
                </div>

                <ul className="mt-6 space-y-3 text-sm text-blue-100/80">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-yellow-300" />
                    Secure access to sector-specific dashboards
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-yellow-300" />
                    Farmer, seller and admin workflows kept separate
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-yellow-300" />
                    Updated to support agricultural operations and reporting
                  </li>
                </ul>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-blue-200/65">Region</p>
                  <p className="mt-2 text-lg font-semibold text-white">India</p>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-blue-200/65">Mode</p>
                  <p className="mt-2 text-lg font-semibold text-white">Role based</p>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-blue-200/65">Support</p>
                  <p className="mt-2 text-lg font-semibold text-white">AgroSaathi</p>
                </div>
              </div>
            </section>

            <section className="flex-1 bg-blue-950/30 px-6 py-8 lg:px-10 lg:py-10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-yellow-300">Sign in</p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">Welcome back</h2>
                </div>
                <Link href="/" className="text-sm font-semibold text-blue-100/75 transition hover:text-yellow-200">Back to home</Link>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {roles.map((role) => (
                  <button
                    key={role.key}
                    type="button"
                    onClick={() => {
                      setActiveRole(role.key)
                      setForm({
                        email: role.username,
                        password: role.password,
                      })
                      setError('')
                    }}
                    className={`rounded-2xl border p-3 text-left transition ${activeRole === role.key ? `${roleStyles[role.key].chip} border-current shadow-sm` : 'border-slate-200 bg-slate-50 hover:bg-slate-100'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-blue-50">{role.label}</span>
                      <ChevronRight className="h-4 w-4 text-blue-200/65" />
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-8 rounded-2xl border border-yellow-200/25 bg-yellow-300/10 px-4 py-3 text-sm text-yellow-100">
                <span className="font-semibold">Demo access:</span> this is a mock authentication flow. No account or payment is created.
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-5">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-semibold text-blue-100">Email / Username</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/65" />
                    <input
                      id="email"
                      type="text"
                      value={form.email}
                      onChange={setInput('email')}
                      className="h-12 w-full rounded-xl border border-blue-200/25 bg-blue-950/45 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-blue-200/45 focus:border-yellow-300/70 focus:bg-blue-950/70 focus:ring-2 focus:ring-blue-400/30"
                      placeholder="Enter your email or username"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-semibold text-blue-100">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/65" />
                    <input
                      id="password"
                      type="password"
                      value={form.password}
                      onChange={setInput('password')}
                      className="h-12 w-full rounded-xl border border-blue-200/25 bg-blue-950/45 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-blue-200/45 focus:border-yellow-300/70 focus:bg-blue-950/70 focus:ring-2 focus:ring-blue-400/30"
                      placeholder="Enter your password"
                    />
                  </div>
                </div>

                {error && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-sm text-blue-100/75">
                    <input type="checkbox" className="h-4 w-4 rounded border-blue-200/35 bg-blue-950/50 text-yellow-300 focus:ring-yellow-300" />
                    Keep me signed in
                  </label>
                  <button type="button" className="font-medium text-blue-100/75 transition hover:text-yellow-200">Need help?</button>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className={`flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-yellow-100/25 bg-gradient-to-r ${roleStyles[currentRole.key].bg} font-semibold text-white shadow-[0_12px_30px_rgba(37,99,235,0.3)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70`}
                >
                  {busy ? 'Signing in...' : `Sign in as ${currentRole.label}`}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="glass-panel mt-8 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-sm text-blue-100">
                  <MapPin className="h-4 w-4 text-yellow-300" />
                  Secure agricultural operations platform for Punjab & beyond
                </div>
                <div className="mt-3 flex items-center gap-3 text-xs text-blue-200/65">
                  <span className="rounded-full border border-yellow-200/25 bg-yellow-300/10 px-2 py-1 text-yellow-200">Demo credentials</span>
                  <span>Farmer, Seller, Buyer, Driver and Admin roles</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
