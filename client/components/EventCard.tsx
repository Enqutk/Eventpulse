'use client'

import Link from 'next/link'
import { format } from 'date-fns'
import PulseMeter from './PulseMeter'
import { getImageUrl } from '@/lib/utils'

interface EventCardProps {
  event: {
    id: number
    title: string
    description?: string
    category?: string
    event_date: string
    location: string
    poster_url?: string
    pulse_score: number
    status: 'upcoming' | 'live' | 'ended'
    total_views: number
    total_likes: number
    organizer_name?: string
  }
}

export default function EventCard({ event }: EventCardProps) {
  const statusColors = {
    upcoming: 'bg-blue-100 text-blue-800',
    live: 'bg-green-100 text-green-800',
    ended: 'bg-gray-100 text-gray-800'
  }

  return (
    <Link href={`/events/${event.id}`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
        {event.poster_url && (
          <div className="relative h-48 w-full">
            <img
              src={getImageUrl(event.poster_url) || ''}
              alt={event.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                // Hide image if it fails to load
                e.currentTarget.style.display = 'none'
              }}
            />
          </div>
        )}
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-xl font-semibold text-gray-900 line-clamp-2">
              {event.title}
            </h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[event.status]}`}>
              {event.status}
            </span>
          </div>
          
          {event.category && (
            <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded mb-2">
              {event.category}
            </span>
          )}

          <div className="mt-3 space-y-1 text-sm text-gray-600">
            <p>📅 {format(new Date(event.event_date), 'MMM dd, yyyy h:mm a')}</p>
            <p>📍 {event.location}</p>
            {event.organizer_name && (
              <p>👤 {event.organizer_name}</p>
            )}
          </div>

          <div className="mt-4 pt-4 border-t">
            <PulseMeter score={event.pulse_score} />
            <div className="flex gap-4 mt-2 text-xs text-gray-500">
              <span>👁️ {event.total_views}</span>
              <span>❤️ {event.total_likes}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}

