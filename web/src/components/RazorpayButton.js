'use client'

import { useEffect, useState } from 'react'

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve()
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = resolve
    script.onerror = () => reject(new Error('Unable to load Razorpay Checkout. Check your connection and try again.'))
    document.body.appendChild(script)
  })
}

export default function RazorpayButton({ plan }) {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [userRole, setUserRole] = useState('farmer')

  useEffect(() => {
    try {
      setUserRole(JSON.parse(localStorage.getItem('agrovani_user') || '{}').role || 'farmer')
    } catch {
      setUserRole('farmer')
    }
  }, [])

  const priceInr = userRole === 'farmer' ? Number(plan.farmerPriceInr ?? 0) : plan.priceInr

  async function startPayment() {
    if (priceInr === 0) {
      setStatus(userRole === 'farmer' ? 'All farmer platform features are free.' : `${plan.name} is free and ready to use.`)
      return
    }

    setBusy(true)
    setStatus('')
    try {
      const user = JSON.parse(localStorage.getItem('agrovani_user') || '{}')
      await loadRazorpay()
      const orderResponse = await fetch('/api/payments/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: plan.id, userEmail: user?.email || null, userRole }),
      })
      const order = await orderResponse.json()
      if (!orderResponse.ok) throw new Error(order.error || 'Unable to create Razorpay order')

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'AgroVani',
        description: `${plan.name} membership`,
        order_id: order.orderId,
        prefill: { email: user?.email || '' },
        theme: { color: '#2563eb' },
        handler: async (payment) => {
          try {
            const verifyResponse = await fetch('/api/payments/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...payment, planId: plan.id }),
            })
            const result = await verifyResponse.json()
            if (!verifyResponse.ok) throw new Error(result.error || 'Payment verification failed')
            setStatus(`Payment verified for ${plan.name}. Account activation is not available in this prototype.`)
          } catch (error) {
            setStatus(error.message || 'Payment verification failed. Contact support with your payment ID.')
          }
        },
        modal: { ondismiss: () => setStatus('Payment cancelled.') },
      })
      checkout.on('payment.failed', (event) => setStatus(event.error?.description || 'Payment failed. Please try again.'))
      checkout.open()
    } catch (error) {
      setStatus(error.message || 'Unable to start payment.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-6">
      <button type="button" onClick={startPayment} disabled={busy} className={`w-full rounded-full px-4 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${priceInr === 0 || plan.highlight ? 'bg-yellow-300 text-blue-950 shadow-[0_12px_30px_rgba(250,204,21,0.18)] hover:bg-yellow-200' : 'border border-blue-300/30 bg-blue-700 text-white hover:bg-blue-600'}`}>
        {busy ? 'Opening payment…' : priceInr === 0 ? 'Included' : `Pay ₹${priceInr.toLocaleString('en-IN')}`}
      </button>
      {status && <p role="status" className="mt-2 text-xs leading-5 text-blue-100/75">{status}</p>}
    </div>
  )
}