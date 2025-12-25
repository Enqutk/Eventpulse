'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { fetchEvent, recordView, toggleLike, checkIn, getInteractionStatus, shareEvent, deleteEvent } from '@/lib/api'
import { format } from 'date-fns'
import PulseMeter from '@/components/PulseMeter'
import Navbar from '@/components/Navbar'
import { getImageUrl } from '@/lib/utils'
import { useSocket } from '@/hooks/useSocket'

export default function EventDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const eventId = params.id as string
  const [event, setEvent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [interactionStatus, setInteractionStatus] = useState({ liked: false, checkedIn: false })
  const [pulseScore, setPulseScore] = useState(0)

  const socket = useSocket()

  useEffect(() => {
    loadEvent()
    if (user) {
      loadInteractionStatus()
    }
  }, [eventId, user])

  useEffect(() => {
    if (socket && eventId) {
      socket.emit('subscribe-event', eventId)
      
      socket.on('pulse-update', (data: { eventId: string; pulseScore: number }) => {
        if (data.eventId === eventId) {
          setPulseScore(data.pulseScore)
          if (event) {
            setEvent({ ...event, pulse_score: data.pulseScore })
          }
        }
      })

      return () => {
        socket.off('pulse-update')
      }
    }
  }, [socket, eventId, event])

  const loadEvent = async () => {
    try {
      setLoading(true)
      const data = await fetchEvent(eventId)
      setEvent(data.event)
      setPulseScore(data.event.pulse_score)
      
      // Record view
      await recordView(eventId)
    } catch (error) {
      console.error('Error loading event:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadInteractionStatus = async () => {
    try {
      const status = await getInteractionStatus(eventId)
      setInteractionStatus(status)
    } catch (error) {
      console.error('Error loading interaction status:', error)
    }
  }

  const handleLike = async () => {
    if (!user) {
      router.push('/login')
      return
    }
    try {
      const result = await toggleLike(eventId)
      setInteractionStatus({ ...interactionStatus, liked: result.liked })
      await loadEvent()
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  const handleCheckIn = async () => {
    if (!user) {
      router.push('/login')
      return
    }
    try {
      await checkIn(eventId)
      setInteractionStatus({ ...interactionStatus, checkedIn: true })
      await loadEvent()
      alert('Check-in successful!')
    } catch (error: any) {
      alert(error.response?.data?.error || 'Error checking in')
    }
  }

  const handleShare = async (platform: string) => {
    if (!user) {
      router.push('/login')
      return
    }
    try {
      await shareEvent(eventId, platform)
      const shareUrl = `${window.location.origin}/events/${eventId}`
      
      if (platform === 'copy') {
        navigator.clipboard.writeText(shareUrl)
        alert('Link copied to clipboard!')
      } else {
        // Implement other sharing platforms
        alert('Share functionality coming soon!')
      }
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${event.title}"? This action cannot be undone.`)) {
      return
    }

    try {
      await deleteEvent(eventId)
      alert('Event deleted successfully!')
      router.push('/dashboard')
    } catch (error: any) {
      alert(error.response?.data?.error || 'Error deleting event')
    }
  }

  const canEdit = user && event && (
    user.role === 'admin' || 
    (user.role === 'organizer' && event.organizer_id === user.id)
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-gray-500">Event not found</p>
        </div>
      </div>
    )
  }

  const canCheckIn = event.status === 'live' && !interactionStatus.checkedIn

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={() => router.back()}
          className="mb-4 text-primary-600 hover:text-primary-700"
        >
          ← Back
        </button>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {event.poster_url && (
            <div className="relative h-64 md:h-96 w-full">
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

          <div className="p-6 md:p-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {event.title}
                </h1>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                  event.status === 'live' ? 'bg-green-100 text-green-800' :
                  event.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {event.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-gray-600 mb-4">{event.description}</p>
                
                <div className="space-y-2 text-gray-700">
                  <p><strong>Date & Time:</strong> {format(new Date(event.event_date), 'MMMM dd, yyyy h:mm a')}</p>
                  <p><strong>Location:</strong> {event.location}</p>
                  {event.category && (
                    <p><strong>Category:</strong> {event.category}</p>
                  )}
                  {event.organizer_name && (
                    <p><strong>Organizer:</strong> {event.organizer_name}</p>
                  )}
                </div>
              </div>

              <div>
                <PulseMeter score={pulseScore} />
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-2xl font-bold text-gray-900">{event.total_views}</p>
                    <p className="text-sm text-gray-600">Views</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-2xl font-bold text-gray-900">{event.total_likes}</p>
                    <p className="text-sm text-gray-600">Likes</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-2xl font-bold text-gray-900">{event.total_shares}</p>
                    <p className="text-sm text-gray-600">Shares</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-2xl font-bold text-gray-900">{event.total_checkins}</p>
                    <p className="text-sm text-gray-600">Check-ins</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-6 border-t">
              {canEdit && (
                <>
                  <Link
                    href={`/events/${eventId}/edit`}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                  >
                    ✏️ Edit Event
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
                  >
                    🗑️ Delete Event
                  </button>
                  <div className="w-full border-t my-2"></div>
                </>
              )}

              <button
                onClick={handleLike}
                className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                  interactionStatus.liked
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {interactionStatus.liked ? '❤️ Liked' : '🤍 Like'}
              </button>

              {canCheckIn && (
                <button
                  onClick={handleCheckIn}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"
                >
                  ✅ Check In
                </button>
              )}

              {interactionStatus.checkedIn && (
                <span className="px-6 py-2 bg-green-100 text-green-800 rounded-lg font-medium">
                  ✓ Checked In
                </span>
              )}

              <button
                onClick={() => handleShare('copy')}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
              >
                🔗 Share
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

