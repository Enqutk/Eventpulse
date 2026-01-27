'use client'

import { useState } from 'react'
import { ticketAPI } from '@/lib/api'
import { useRouter } from 'next/navigation'

interface CheckoutModalProps {
  event: {
    id: number
    title: string
    price?: number | string
  }
  isOpen: boolean
  onClose: () => void
}

export default function CheckoutModal({ event, isOpen, onClose }: CheckoutModalProps) {
  const [step, setStep] = useState<'details' | 'seats' | 'payment' | 'success'>('details')
  const [quantity, setQuantity] = useState(1)
  const [ticketType, setTicketType] = useState('Regular')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  // Dynamic pricing based on event price
  const basePrice = event.price ? (typeof event.price === 'string' ? parseFloat(event.price) : event.price) : 500

  const pricePerTicketMap: Record<string, number> = {
    'Regular': basePrice,
    'VIP': basePrice * 2,
    'VVIP': basePrice * 5
  }

  const pricePerTicket = pricePerTicketMap[ticketType] || basePrice
  const totalPrice = pricePerTicket * quantity

  if (!isOpen) return null

  const handleCheckout = async () => {
    if (!paymentMethod) return

    setLoading(true)
    try {
      await ticketAPI.createOrder({
        eventId: event.id,
        ticketType: ticketType,
        quantity,
        totalPrice,
        paymentMethod
      })
      setStep('success')
    } catch (error) {
      console.error('Error creating order:', error)
      alert('Failed to process payment. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const paymentOptions = [
    { id: 'chapa', name: 'Chapa', logo: '💳', color: 'bg-[#6128ff]' },
    { id: 'telebirr', name: 'Telebirr', logo: '📱', color: 'bg-[#0034a7]' },
    { id: 'cbebirr', name: 'CBE Birr', logo: '🏦', color: 'bg-[#7a067a]' },
  ]

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md animate-fade-in"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-lg glass border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl animate-scale-in">
        <div className="p-8 md:p-10">

          {step === 'details' && (
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">Buy Tickets</h2>
                  <p className="text-gray-400 text-sm">{event.title}</p>
                </div>
                <button onClick={onClose} className="p-2 text-gray-500 hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-gray-300 font-medium">Quantity</span>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors text-white"
                    >
                      −
                    </button>
                    <span className="text-xl font-bold text-white w-6 text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors text-white"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center py-4 border-t border-white/10">
                  <span className="text-gray-400">Price per ticket</span>
                  <span className="text-white font-semibold">{pricePerTicket} ETB</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-white/10">
                  <span className="text-white font-bold">Total Amount</span>
                  <span className="text-2xl font-bold text-purple-400">{totalPrice} ETB</span>
                </div>
              </div>

              <button
                onClick={() => setStep('seats')}
                className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-lg transition-all shadow-lg shadow-purple-500/20 active:scale-[0.98]"
              >
                Proceed to Seat Selection
              </button>
            </div>
          )}

          {step === 'seats' && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <button onClick={() => setStep('details')} className="p-2 text-gray-500 hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h2 className="text-2xl font-bold text-white">Select Seat Type</h2>
              </div>

              <div className="grid gap-4">
                {[
                  { id: 'Regular', name: 'Regular', price: 500, desc: 'Standard seating' },
                  { id: 'VIP', name: 'VIP', price: 1000, desc: 'Premium view + Drink' },
                  { id: 'VVIP', name: 'VVIP', price: 2500, desc: 'Front row + Backstage access' },
                ].map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setTicketType(type.id)}
                    className={`flex items-center justify-between p-5 rounded-3xl border transition-all duration-300 ${ticketType === type.id
                      ? 'border-purple-500 bg-purple-500/10 shadow-lg shadow-purple-500/5'
                      : 'border-white/5 bg-white/5 hover:border-white/20'
                      }`}
                  >
                    <div className="text-left">
                      <p className="font-bold text-white text-lg">{type.name}</p>
                      <p className="text-gray-400 text-xs">{type.desc}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-purple-400 font-bold">{type.price} ETB</p>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep('payment')}
                className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-lg transition-all shadow-lg shadow-purple-500/20 active:scale-[0.98] mt-4"
              >
                Proceed to Payment
              </button>
            </div>
          )}

          {step === 'payment' && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <button onClick={() => setStep('details')} className="p-2 text-gray-500 hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h2 className="text-2xl font-bold text-white">Select Payment</h2>
              </div>

              <div className="grid gap-4">
                {paymentOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`flex items-center justify-between p-5 rounded-3xl border transition-all duration-300 ${paymentMethod === opt.id
                      ? 'border-purple-500 bg-purple-500/10 shadow-lg shadow-purple-500/5'
                      : 'border-white/5 bg-white/5 hover:border-white/20'
                      }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl ${opt.color} flex items-center justify-center text-2xl shadow-inner`}>
                        {opt.logo}
                      </div>
                      <span className="font-bold text-white text-lg">{opt.name}</span>
                    </div>
                    {paymentMethod === opt.id && (
                      <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <button
                onClick={handleCheckout}
                disabled={!paymentMethod || loading}
                className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-lg transition-all shadow-lg shadow-purple-500/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-4"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </div>
                ) : `Pay ${totalPrice} ETB`}
              </button>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center py-10 space-y-8 animate-fade-in">
              <div className="relative inline-block">
                <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-20"></div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-white mb-3">Payment Successful!</h2>
                <p className="text-gray-400">Your tickets have been confirmed. You can find them in your dashboard.</p>
              </div>

              <div className="bg-white/5 rounded-[2rem] p-6 border border-white/10 flex flex-col items-center">
                <div className="w-48 h-48 bg-white rounded-2xl p-4 mb-4">
                  {/* Mock QR Code */}
                  <div className="w-full h-full border-4 border-black border-dashed flex items-center justify-center bg-gray-50">
                    <span className="text-black font-black text-center text-xs">EP-ORD-2026<br />SCAN ME</span>
                  </div>
                </div>
                <p className="text-purple-400 font-mono text-sm">#EP-ORD-{Math.floor(Math.random() * 90000) + 10000}</p>
              </div>

              <button
                onClick={() => {
                  onClose()
                  router.push('/dashboard')
                }}
                className="w-full py-4 bg-white text-black rounded-2xl font-bold text-lg hover:bg-gray-200 transition-all active:scale-[0.98]"
              >
                View in Dashboard
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
