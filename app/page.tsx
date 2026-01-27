'use client'

import { useState, useEffect, Suspense } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import EventCard from '@/components/EventCard'
import EventFilters from '@/components/EventFilters'
import Navbar from '@/components/Navbar'
import { fetchEvents } from '@/lib/api'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

function HomeInner() {
  const { user } = useAuth()
  const searchParams = useSearchParams()
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    sort: 'trending',
    status: '',
    category: '',
    search: ''
  })

  useEffect(() => {
    const searchQuery = searchParams.get('search') || ''
    setFilters(prev => ({ ...prev, search: searchQuery }))
  }, [searchParams])

  useEffect(() => {
    loadEvents()
  }, [filters])

  const loadEvents = async () => {
    try {
      setLoading(true)
      const data = await fetchEvents(filters)
      setEvents(data.events || [])
    } catch (error) {
      console.error('Error loading events:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center text-center px-6 pt-20">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-purple-600/20 blur-[120px] rounded-full"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto animate-fade-in">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-400 text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-purple-500 mr-2 shadow-[0_0_8px_rgba(168,85,247,0.8)]"></span>
            Ethio • EVENTS
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6">
            Live Events <br />
            <span className="text-purple-500">& Experiences</span>
          </h1>

          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed capitalize">
            Discover unforgettable concerts, workshops, and exclusive events. <br className="hidden md:block" />
            Book your seats and be part of something extraordinary.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/#events" className="btn-primary flex items-center gap-2">
              Explore Events
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Mouse Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 opacity-60">
          <div className="mouse-scroll"></div>
        </div>
      </section>

      {/* Events Listing Section */}
      <main id="events" className="container mx-auto px-6 py-24 border-t border-white/5 bg-black/20">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold mb-4">Trending Events</h2>
            <p className="text-gray-400">Handpicked experiences happening near you and across the country.</p>
          </div>

          <div className="glass p-1 rounded-2xl flex gap-1">
            <EventFilters filters={filters} onFilterChange={setFilters} />
          </div>
        </div>

        {/* Loading State - Skeleton Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="rounded-[2rem] overflow-hidden border border-white/5 bg-white/5 h-[450px]">
                <div className="aspect-[4/5] animate-skeleton"></div>
                <div className="p-6 space-y-4">
                  <div className="h-6 bg-white/10 rounded-full w-3/4 animate-pulse"></div>
                  <div className="h-4 bg-white/5 rounded-full w-1/2 animate-pulse"></div>
                  <div className="flex justify-between items-center pt-4">
                    <div className="h-8 w-20 bg-white/5 rounded-full animate-pulse"></div>
                    <div className="h-4 w-12 bg-white/5 rounded-full animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-32 glass rounded-3xl">
            <span className="text-6xl mb-6 block">🎬</span>
            <h3 className="text-2xl font-bold mb-2">No events found</h3>
            <p className="text-gray-400">Try adjusting your filters or check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </main>

      {/* Footer / About Placeholder */}
      <footer id="about" className="container mx-auto px-6 py-24 border-t border-white/5 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">About Ethio Events</h2>
          <p className="text-gray-400 leading-relaxed mb-8">
            Ethio Events is Ethiopia's leading platform for discovering and booking tickets for the best events in town.
            From underground concerts to international tech workshops, we connect you with the heartbeat of the city.
          </p>
          <div className="flex justify-center gap-12 text-sm text-gray-500 font-medium tracking-widest uppercase">
            <span>2024 © Ethio Events</span>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function Home() {
  // Wrap useSearchParams usage in a Suspense boundary as required by Next.js
  return (
    <Suspense fallback={<div className="min-h-screen"><Navbar /></div>}>
      <HomeInner />
    </Suspense>
  )
}
