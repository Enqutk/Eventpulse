'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { fetchEvent, recordView, toggleLike, checkIn, getInteractionStatus, shareEvent, deleteEvent, getComments, createComment, deleteComment } from '@/lib/api'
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
  const [comments, setComments] = useState<any[]>([])
  const [commentContent, setCommentContent] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)
  const [submittingComment, setSubmittingComment] = useState(false)

  const socket = useSocket()

  useEffect(() => {
    loadEvent()
    loadComments()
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

  const loadComments = async () => {
    try {
      setLoadingComments(true)
      const data = await getComments(eventId)
      setComments(data.comments || [])
    } catch (error) {
      console.error('Error loading comments:', error)
    } finally {
      setLoadingComments(false)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      router.push('/login')
      return
    }
    if (!commentContent.trim()) return

    try {
      setSubmittingComment(true)
      const data = await createComment(eventId, commentContent.trim())
      setComments([data.comment, ...comments])
      setCommentContent('')
    } catch (error) {
      console.error('Error submitting comment:', error)
      alert('Error posting comment. Please try again.')
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleDeleteComment = async (commentId: number) => {
    if (!confirm('Are you sure you want to delete this comment?')) {
      return
    }

    try {
      await deleteComment(commentId.toString())
      setComments(comments.filter(c => c.id !== commentId))
    } catch (error: any) {
      console.error('Error deleting comment:', error)
      alert(error.response?.data?.error || 'Error deleting comment')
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
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <Navbar />
        <div className="flex justify-center items-center py-20">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 bg-primary-600 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-gray-500">Event not found</p>
        </div>
      </div>
    )
  }

  const canCheckIn = event.status === 'live' && !interactionStatus.checkedIn
  const statusColors: Record<string, string> = {
    upcoming: 'bg-blue-500',
    live: 'bg-green-500 animate-pulse',
    ended: 'bg-gray-500'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <Navbar />
      
      {/* Back Button */}
      <div className="container mx-auto px-4 pt-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors mb-4"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Events
        </button>
      </div>

      <div className="container mx-auto px-4 pb-8">
        <div className="max-w-5xl mx-auto">
          {/* Hero Image Section */}
          <div className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] rounded-2xl overflow-hidden shadow-2xl mb-6">
            {event.poster_url ? (
              <img
                src={getImageUrl(event.poster_url) || ''}
                alt={event.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-8xl mb-4">📅</div>
                  <p className="text-gray-600 text-xl font-medium">{event.title}</p>
                </div>
              </div>
            )}

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>

            {/* Status Badge - Top Right */}
            <div className="absolute top-4 right-4">
              <span className={`px-4 py-2 rounded-full text-sm font-bold text-white shadow-lg ${statusColors[event.status]}`}>
                {event.status === 'live' && '🔴 '}
                {event.status.toUpperCase()}
              </span>
            </div>

            {/* Pulse Score Badge - Top Left */}
            <div className="absolute top-4 left-4">
              <div className="bg-black/70 backdrop-blur-sm px-4 py-2 rounded-full">
                <span className="text-white text-sm font-bold flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                  Pulse: {pulseScore}
                </span>
              </div>
            </div>

            {/* Event Title Overlay - Bottom */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3 drop-shadow-lg">
                {event.title}
              </h1>
              {event.organizer_name && (
                <div className="flex items-center gap-3 text-white/90">
                  <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold">
                    {event.organizer_name.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium">{event.organizer_name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Event Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Engagement Actions Bar */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                {/* Get Ticket Button - Prominent if ticket URL exists */}
                {event.ticket_url && (
                  <div className="mb-6">
                    <a
                      href={event.ticket_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-3 w-full px-6 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-bold text-lg hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4v-3a2 2 0 00-2-2H5z" />
                      </svg>
                      <span>Get Tickets</span>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                )}
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={handleLike}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all ${
                        interactionStatus.liked
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <svg 
                        className={`w-6 h-6 ${interactionStatus.liked ? 'fill-current' : ''}`}
                        fill={interactionStatus.liked ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      <span>{interactionStatus.liked ? 'Liked' : 'Like'}</span>
                      <span className="text-sm">({event.total_likes})</span>
                    </button>

                    <button
                      onClick={() => handleShare('copy')}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                      </svg>
                      <span>Share</span>
                    </button>

                    {canCheckIn && (
                      <button
                        onClick={handleCheckIn}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Check In</span>
                      </button>
                    )}

                    {interactionStatus.checkedIn && (
                      <span className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-xl font-semibold">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Checked In
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Event Details Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Event Details</h2>
                
                {event.description && (
                  <p className="text-gray-700 text-lg leading-relaxed mb-6">
                    {event.description}
                  </p>
                )}

                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                      <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Date & Time</p>
                      <p className="text-gray-900 font-semibold">{format(new Date(event.event_date), 'EEEE, MMMM dd, yyyy')}</p>
                      <p className="text-gray-600">{format(new Date(event.event_date), 'h:mm a')}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                      <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Location</p>
                      <p className="text-gray-900 font-semibold">{event.location}</p>
                    </div>
                  </div>

                  {event.category && (
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 font-medium">Category</p>
                        <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 rounded-full font-semibold mt-1">
                          {event.category}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Edit/Delete Actions */}
              {canEdit && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Event Management</h3>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href={`/events/${eventId}/edit`}
                      className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit Event
                    </Link>
                    <button
                      onClick={handleDelete}
                      className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete Event
                    </button>
                  </div>
                </div>
              )}

              {/* Comments Section */}
              <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Comments ({comments.length})</h2>

                {/* Comment Form */}
                {user ? (
                  <form onSubmit={handleSubmitComment} className="mb-6">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
                          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                      </div>
                      <div className="flex-1">
                        <textarea
                          value={commentContent}
                          onChange={(e) => setCommentContent(e.target.value)}
                          placeholder="Write a comment..."
                          rows={3}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                          maxLength={1000}
                        />
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-sm text-gray-500">{commentContent.length}/1000</span>
                          <button
                            type="submit"
                            disabled={!commentContent.trim() || submittingComment}
                            className="px-6 py-2 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {submittingComment ? 'Posting...' : 'Post Comment'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="mb-6 p-4 bg-gray-50 rounded-xl text-center">
                    <p className="text-gray-600 mb-3">Please log in to leave a comment</p>
                    <Link
                      href="/login"
                      className="inline-block px-6 py-2 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all"
                    >
                      Login
                    </Link>
                  </div>
                )}

                {/* Comments List */}
                {loadingComments ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                  </div>
                ) : comments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>No comments yet. Be the first to comment!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {comments.map((comment) => {
                      const canDelete = user && (
                        user.id === comment.user_id ||
                        user.role === 'admin' ||
                        (user.role === 'organizer' && event?.organizer_id === user.id)
                      )
                      
                      return (
                        <div key={comment.id} className="flex gap-3 p-4 bg-gray-50 rounded-xl">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
                              {comment.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-1">
                              <div>
                                <p className="font-semibold text-gray-900">{comment.user.name}</p>
                                <p className="text-sm text-gray-500">
                                  {format(new Date(comment.created_at), 'MMM dd, yyyy h:mm a')}
                                </p>
                              </div>
                              {canDelete && (
                                <button
                                  onClick={() => handleDeleteComment(comment.id)}
                                  className="text-red-600 hover:text-red-700 transition-colors"
                                  title="Delete comment"
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              )}
                            </div>
                            <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Stats & Pulse */}
            <div className="space-y-6">
              {/* Pulse Meter Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Pulse Score</h3>
                <PulseMeter score={pulseScore} />
              </div>

              {/* Engagement Stats Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Engagement</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </div>
                      <span className="font-medium text-gray-700">Views</span>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">{event.total_views}</span>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                        <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </div>
                      <span className="font-medium text-gray-700">Likes</span>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">{event.total_likes}</span>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                      </div>
                      <span className="font-medium text-gray-700">Shares</span>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">{event.total_shares}</span>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <span className="font-medium text-gray-700">Check-ins</span>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">{event.total_checkins}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
