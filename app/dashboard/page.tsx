'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { getDashboard, deleteEvent, ticketAPI } from '@/lib/api'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [dashboard, setDashboard] = useState<any>(null)
  const [tickets, setTickets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'events' | 'tickets'>(user?.role === 'attendee' ? 'tickets' : 'events')

  useEffect(() => {
    if (user) {
      if (user.role !== 'attendee') {
        loadDashboard()
      } else {
        setActiveTab('tickets')
      }
      loadTickets()
    }
  }, [user])

  const loadDashboard = async () => {
    try {
      const data = await getDashboard()
      setDashboard(data)
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      if (user?.role === 'attendee') setLoading(false)
    }
  }

  const loadTickets = async () => {
    try {
      const data = await ticketAPI.getMyTickets()
      setTickets(data.orders || [])
    } catch (error) {
      console.error('Error loading tickets:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (eventId: number, eventTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${eventTitle}"? This action cannot be undone.`)) {
      return
    }

    try {
      await deleteEvent(eventId.toString())
      alert('Event deleted successfully!')
      loadDashboard()
    } catch (error: any) {
      alert(error.response?.data?.error || 'Error deleting event')
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="container mx-auto px-4 py-32 text-center">
          <p className="text-gray-400 text-lg">Please login to access your dashboard.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex justify-center items-center py-32">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="container mx-auto px-6 py-24">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-2">My Dashboard</h1>
            <p className="text-gray-400">Welcome back, {user.name}</p>
          </div>
          {(user.role === 'organizer' || user.role === 'admin') && (
            <Link
              href="/create-event"
              className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-purple-500/20"
            >
              Create New Event
            </Link>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          {(user.role === 'organizer' || user.role === 'admin') && (
            <button
              onClick={() => setActiveTab('events')}
              className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'events' ? 'bg-purple-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
            >
              Organized Events
            </button>
          )}
          <button
            onClick={() => setActiveTab('tickets')}
            className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'tickets' ? 'bg-purple-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
          >
            My Tickets
          </button>
        </div>

        {activeTab === 'events' && dashboard && (
          <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { label: 'Total Events', value: dashboard.totals.totalEvents },
                { label: 'Total Views', value: dashboard.totals.totalViews },
                { label: 'Total Likes', value: dashboard.totals.totalLikes },
                { label: 'Total Shares', value: dashboard.totals.totalShares },
                { label: 'Avg Pulse', value: Math.round(dashboard.totals.avgPulseScore) }
              ].map((stat, i) => (
                <div key={i} className="glass p-6 rounded-3xl border border-white/5">
                  <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="glass rounded-[2rem] border border-white/5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Event</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Pulse</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {dashboard.events.map((event: any) => (
                      <tr key={event.id} className="hover:bg-white/5 transition-colors group">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Link href={`/events/${event.id}`} className="font-bold text-white hover:text-purple-400 transition-colors">
                            {event.title}
                          </Link>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${event.status === 'live' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-white/10 text-gray-400 border-white/10'}`}>
                            {event.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                          {format(new Date(event.event_date), 'MMM dd, yyyy')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-purple-400 font-bold">{event.pulse_score}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Link href={`/analytics/${event.id}`} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-all">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                            </Link>
                            <Link href={`/events/${event.id}/edit`} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-blue-400 hover:text-blue-300 transition-all">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            </Link>
                            <button onClick={() => handleDelete(event.id, event.title)} className="p-2 bg-white/5 hover:bg-red-500/20 rounded-xl text-red-500 transition-all">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in">
            {tickets.length === 0 ? (
              <div className="col-span-full py-20 text-center glass rounded-[2rem] border border-white/5">
                <div className="text-6xl mb-6">🎟️</div>
                <h3 className="text-2xl font-bold mb-2">No tickets found</h3>
                <p className="text-gray-400 mb-8">You haven't purchased any tickets yet.</p>
                <Link href="/#events" className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-full font-bold transition-all">
                  Browse Events
                </Link>
              </div>
            ) : (
              tickets.map((ticket) => (
                <div key={ticket.id} className="glass rounded-[2rem] border border-white/5 overflow-hidden group hover:border-purple-500/30 transition-all duration-500">
                  <div className="relative aspect-[16/9]">
                    <img
                      src={ticket.event.posterUrl ? (activeTab === 'tickets' ? ticket.event.posterUrl : '') : ''} // Mock condition
                      className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
                      alt={ticket.event.title}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                        e.currentTarget.parentElement!.classList.add('bg-gradient-to-br', 'from-purple-900/40', 'to-black')
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    <div className="absolute bottom-4 left-6">
                      <h3 className="text-xl font-bold text-white">{ticket.event.title}</h3>
                      <p className="text-gray-300 text-sm">{format(new Date(ticket.event.eventDate), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Transaction ID:</span>
                      <span className="text-white font-mono">{ticket.transactionId}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-black mb-1">Type</p>
                        <p className="font-bold text-white">{ticket.ticketType} × {ticket.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500 uppercase font-black mb-1">Code</p>
                        <p className="font-bold text-purple-400 font-mono">{ticket.ticketCode}</p>
                      </div>
                    </div>
                    <button className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl font-bold transition-all mt-4">
                      View QR Code
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}

