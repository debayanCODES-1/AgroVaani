'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, BadgeCheck, Check, CreditCard, Sprout } from 'lucide-react'
import RazorpayButton from '@/components/RazorpayButton'
import { plans } from '@/lib/data/plans'

const priceFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

const roleLabels = {
  farmer: 'Farmer',
  buyer: 'Buyer',
  seller: 'Seller',
  driver: 'Driver',
  admin: 'Administrator',
}

const dashboardPaths = {
  farmer: '/farmer/dashboard',
  buyer: '/buyer/dashboard',
  seller: '/seller/dashboard',
  driver: '/driver/dashboard',
  admin: '/admin/dashboard',
}

export default function PlansPage() {
  const [role, setRole] = useState('farmer')

  useEffect(() => {
    try {
      setRole(JSON.parse(localStorage.getItem('agrovani_user') || '{}').role || 'farmer')
    } catch {
      setRole('farmer')
    }
  }, [])

  const isFarmer = role === 'farmer'
  const roleLabel = roleLabels[role] || 'Account'
  const dashboardPath = dashboardPaths[role] || '/login'
  const includedPlan = isFarmer ? plans.find((plan) => plan.farmerPriceInr === 0) : null

  return (
    <main className="min-h-screen bg-[#071426] px-4 py-5 text-slate-100 md:px-8 md:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-200/15 pb-5">
          <Link href={dashboardPath} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to {roleLabel.toLowerCase()} dashboard
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/20 bg-blue-950/50 px-3 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-xl">
            <BadgeCheck className="h-4 w-4 text-yellow-300" /> {roleLabel} account
          </span>
        </header>

        <section className="grid gap-8 border-b border-blue-200/15 py-9 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-yellow-300">Membership & billing</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-5xl">Straightforward plans for your work</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100/75">See what each plan includes and the one-time price for your account. No recurring charges.</p>
          </div>
          <div className="glass-panel flex items-center gap-3 rounded-2xl px-4 py-3">
            <CreditCard className="h-5 w-5 text-yellow-300" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-200/70">Billing</p>
              <p className="mt-0.5 text-sm font-semibold text-white">One-time checkout</p>
            </div>
          </div>
        </section>

        <section className="glass-panel my-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border-yellow-300/25 px-5 py-5 md:px-6" aria-label="Current plan status">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-300/15 text-yellow-300">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{isFarmer ? `${includedPlan?.name || 'Farmer access'} — ₹0` : 'Choose the access that fits your work'}</p>
              <p className="mt-1 text-sm text-blue-100/70">{isFarmer ? 'All farmer platform access stays free. No payment details or checkout are required.' : 'The price shown is the full one-time amount for your account.'}</p>
            </div>
          </div>
          <a href="#available-plans" className="inline-flex items-center rounded-full border border-yellow-200/35 bg-yellow-300 px-4 py-2.5 text-sm font-bold text-blue-950 transition hover:bg-yellow-200">Compare plans</a>
        </section>

        <section id="available-plans" className="py-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">Available plans</h2>
              <p className="mt-1 text-sm text-blue-100/70">Prices shown for {roleLabel.toLowerCase()} accounts{isFarmer ? ' · every plan is ₹0 for farmers' : ''}.</p>
            </div>
            <p className="rounded-full border border-blue-200/15 bg-blue-950/45 px-3 py-1.5 text-xs text-blue-100/70">One-time payment · no subscription</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => {
              const priceInr = isFarmer ? Number(plan.farmerPriceInr ?? 0) : Number(plan.priceInr)
              const isFree = priceInr === 0
              return (
                <article key={plan.id} className={`glass-card flex min-h-[410px] flex-col ${plan.highlight ? 'border-yellow-300/60 bg-gradient-to-br from-blue-800/80 to-blue-950/90 shadow-[0_24px_70px_rgba(37,99,235,0.2)]' : 'pricing-card-light'}`}>
                  <div className="flex min-h-7 items-start justify-between gap-3">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-100">{plan.name}</p>
                    {plan.highlight && <span className="rounded-full bg-yellow-300 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-950">Popular</span>}
                  </div>
                  <div className="mt-6 rounded-2xl border border-blue-200/15 bg-blue-950/35 p-4">
                    <div className="flex items-baseline gap-2">
                      <p className="text-4xl font-bold tracking-tight text-white">₹{priceFormatter.format(priceInr)}</p>
                      <span className="text-xs font-semibold text-blue-100/60">INR</span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-yellow-200">{isFree ? (isFarmer ? 'Free for farmers · always ₹0' : 'Included · no charge') : 'One-time purchase · no renewal'}</p>
                  </div>
                  <p className="mt-4 min-h-10 text-sm leading-5 text-blue-100/75">{plan.note}</p>
                  <ul className="mt-5 space-y-3 border-t border-blue-200/15 pt-5 text-sm text-blue-50">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-yellow-300" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <RazorpayButton plan={{ ...plan, priceInr }} />
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <footer className="border-t border-blue-200/15 py-5 text-xs leading-5 text-blue-100/60">
          Payment confirmation is handled by Razorpay when configured. Paid plan activation is not yet saved to an account record in this prototype.
        </footer>
      </div>
    </main>
  )
}
