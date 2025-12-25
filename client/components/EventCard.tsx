'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { getImageUrl } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { toggleLike, checkLikeStatus } from '@/lib/api'

interface EventCardProps {
  event: {
    id: number
    title: string
    description?: string
    category?: string
    event_date: string
    location: string
    poster_url?: string
    ticket_url?: string
    pulse_score: number
    status: 'upcoming' | 'live' | 'ended'
    total_views: number
    total_likes: number
    organizer_name?: string
  }
}

export default function EventCard({ event }: EventCardProps) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(event.total_likes)
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    if (user) {
      checkLikeStatus(event.id.toString())
        .then(status => setLiked(status.liked))
        .catch(() => {})
    }
  }, [user, event.id])

  const statusColors = {
    upcoming: 'bg-blue-500',
    live: 'bg-green-500 animate-pulse',
    ended: 'bg-gray-500'
  }

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!user) return

    try {
      const result = await toggleLike(event.id.toString())
      setLiked(result.liked)
      setLikeCount(prev => result.liked ? prev + 1 : prev - 1)
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  return (
    <Link href={`/events/${event.id}`}>
      <div 
        className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image Section - Instagram Style */}
        <div className="relative w-full aspect-[4/5] overflow-hidden bg-gradient-to-br from-primary-100 to-primary-200">
          {event.poster_url ? (
            <img
              src={getImageUrl(event.poster_url) || ''}
              alt={event.title}
              className={`w-full h-full object-cover transition-transform duration-500 ${isHovered ? 'scale-110' : 'scale-100'}`}
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-2">📅</div>
                <p className="text-gray-500 font-medium">{event.title}</p>
              </div>
            </div>
          )}

          {/* Status Badge - Top Right */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
            <span className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg ${statusColors[event.status]}`}>
              {event.status === 'live' && '🔴 '}
              {event.status.toUpperCase()}
            </span>
            {event.ticket_url && (
              <span className="px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
                TICKETS
              </span>
            )}
          </div>

          {/* Pulse Score Badge - Top Left */}
          <div className="absolute top-3 left-3">
            <div className="bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <span className="text-white text-xs font-bold flex items-center gap-1">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                {event.pulse_score}
              </span>
            </div>
          </div>

          {/* Overlay on Hover - Instagram Style */}
          <div className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white px-4">
                <h3 className="text-xl font-bold mb-2 line-clamp-2">{event.title}</h3>
                <p className="text-sm opacity-90">{format(new Date(event.event_date), 'MMM dd, yyyy')}</p>
              </div>
            </div>
          </div>

          {/* Bottom Gradient Overlay */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/60 to-transparent">
            <div className="absolute bottom-4 left-4 right-4">
              <h3 className="text-white font-bold text-lg mb-1 line-clamp-1 drop-shadow-lg">
                {event.title}
              </h3>
              <div className="flex items-center gap-3 text-white text-sm">
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {event.location.split(',')[0]}
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {format(new Date(event.event_date), 'MMM dd')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Section - Pinterest Style */}
        <div className="p-4">
          {/* Organizer & Category */}
          <div className="flex items-center justify-between mb-3">
            {event.organizer_name && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-bold">
                  {event.organizer_name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-700">{event.organizer_name}</span>
              </div>
            )}
            {event.category && (
              <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                {event.category}
              </span>
            )}
          </div>

          {/* Description */}
          {event.description && (
            <p className="text-sm text-gray-600 line-clamp-2 mb-3">
              {event.description}
            </p>
          )}

          {/* Engagement Stats - Instagram Style */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <div className="flex items-center gap-4">
              <button
                onClick={handleLike}
                className={`flex items-center gap-1.5 transition-colors ${liked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
              >
                <svg 
                  className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} 
                  fill={liked ? 'currentColor' : 'none'} 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span className="text-sm font-semibold">{likeCount}</span>
              </button>
              <div className="flex items-center gap-1.5 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span className="text-sm font-semibold">{event.total_views}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-primary-600">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
              <span className="text-xs font-bold">PULSE</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
