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
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    if (user) {
      checkLikeStatus(event.id.toString())
        .then(status => setLiked(status.liked))
        .catch(() => { })
    }
  }, [user, event.id])

  const statusColors = {
    upcoming: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    live: 'bg-red-500/20 text-red-500 border-red-500/30 animate-pulse',
    ended: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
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
        className="glass rounded-[2rem] overflow-hidden group transition-all duration-500 hover:border-purple-500/30 hover:shadow-2xl hover:shadow-purple-500/10"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image Container */}
        <div className="relative aspect-[4/5] overflow-hidden">
          {event.poster_url && !imageError ? (
            <img
              src={getImageUrl(event.poster_url) || ''}
              alt={event.title}
              className={`w-full h-full object-cover transition-transform duration-700 ease-out ${isHovered ? 'scale-110 rotate-1' : 'scale-100'}`}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-900/40 to-black flex items-center justify-center p-8">
              <h3 className="text-xl font-bold text-center text-white/40 line-clamp-3">{event.title}</h3>
            </div>
          )}

          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity"></div>

          {/* Status Badge */}
          <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold border backdrop-blur-md ${statusColors[event.status]}`}>
              {event.status.toUpperCase()}
            </span>
            {event.ticket_url && (
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-white text-black flex items-center gap-1 shadow-lg">
                TICKETS
              </span>
            )}
          </div>

          {/* Engagement Badge (Top Left) */}
          <div className="absolute top-4 left-4">
            <div className="glass px-2.5 py-1 rounded-full flex items-center gap-1.5 border-white/5">
              <span className="w-1.5 h-1.5 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.8)]"></span>
              <span className="text-[10px] font-bold text-white tracking-wider">{event.pulse_score} PULSE</span>
            </div>
          </div>

          {/* Content Overlay */}
          <div className="absolute bottom-6 left-6 right-6">
            <h3 className="text-xl font-bold text-white mb-2 leading-tight group-hover:text-purple-400 transition-colors line-clamp-2">
              {event.title}
            </h3>
            <div className="flex items-center gap-4 text-xs font-medium text-gray-300">
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                {event.location.split(',')[0]}
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {format(new Date(event.event_date), 'MMM dd')}
              </span>
            </div>
          </div>
        </div>

        {/* Footer info (Subtle) */}
        <div className="px-6 py-5 flex items-center justify-between border-t border-white/5 bg-white/5">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 transition-colors ${liked ? 'text-red-500' : 'text-gray-400 hover:text-white'}`}
            >
              <svg
                className={`w-5 h-5 ${liked ? 'fill-current' : 'none'}`}
                fill={liked ? 'currentColor' : 'none'}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span className="text-xs font-bold">{likeCount}</span>
            </button>
            <div className="flex items-center gap-1.5 text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span className="text-xs font-bold">{event.total_views}</span>
            </div>
          </div>

          {event.category && (
            <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500">
              {event.category}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
