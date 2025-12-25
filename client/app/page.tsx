'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import EventCard from '@/components/EventCard'
import EventFilters from '@/components/EventFilters'
import Navbar from '@/components/Navbar'
import { fetchEvents } from '@/lib/api'
import { useSearchParams } from 'next/navigation'

export default function Home() {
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
    // Get search query from URL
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <Navbar />
      <main className="container mx-auto px-2 sm:px-4 py-4 md:py-6">
        {/* Minimal Header */}
        <div className="mb-3 px-2">
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">
            Discover Events
          </h1>
        </div>

        {/* Ultra Minimal Sticky Filters */}
        <div className="sticky top-16 z-30 mb-4 bg-white/95 backdrop-blur-md py-2.5 border-b border-gray-200">
          <EventFilters filters={filters} onFilterChange={setFilters} />
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 bg-primary-600 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-gray-500 text-xl font-medium">No events found</p>
            <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
          </div>
        ) : (
          /* Pinterest/Instagram Style Masonry Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 lg:gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
