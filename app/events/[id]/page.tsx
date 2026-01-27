'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { fetchEvent, recordView, toggleLike, checkIn, getInteractionStatus, shareEvent, deleteEvent, getComments, createComment, deleteComment } from '@/lib/api'
import { format } from 'date-fns'
import PulseMeter from '@/components/PulseMeter'
import Navbar from '@/components/Navbar'
import CheckoutModal from '@/components/CheckoutModal'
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
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)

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
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Navbar />
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-900 border-t-purple-500"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 bg-purple-500 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="container mx-auto px-4 py-32 text-center">
          <p className="text-gray-400 text-xl">Event not found</p>
          <button onClick={() => router.back()} className="mt-6 text-purple-400 hover:text-purple-300 font-bold">Return to Events</button>
        </div>
      </div>
    )
  }

  const canCheckIn = event.status === 'live' && !interactionStatus.checkedIn
  const statusColors: Record<string, string> = {
    upcoming: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    live: 'bg-red-500/20 text-red-400 border-red-500/30 animate-pulse',
    ended: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-purple-500/30">
      <Navbar />

      {/* Background Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative z-10 container mx-auto px-6 pt-28 pb-12">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-all mb-8 group"
        >
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-all">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </div>
          <span className="font-medium">Back to Events</span>
        </button>

        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-12">
            {/* Hero Image */}
            <div className="lg:col-span-8 relative aspect-[16/9] md:aspect-[21/9] lg:aspect-auto lg:h-[500px] rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 animate-scale-in">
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
                <div className="w-full h-full bg-gradient-to-br from-purple-900/40 to-black flex items-center justify-center">
                  <h2 className="text-4xl font-bold opacity-20 text-center px-10">{event.title}</h2>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"></div>

              {/* Floating Badges */}
              <div className="absolute top-6 left-6 flex gap-3">
                <div className="glass px-4 py-2 rounded-full border border-white/10 flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                  <span className="text-xs font-black tracking-widest uppercase">Pulse: {pulseScore}</span>
                </div>
              </div>
              <div className="absolute top-6 right-6">
                <span className={`px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase border ${statusColors[event.status]}`}>
                  {event.status}
                </span>
              </div>

              {/* Title Overlay */}
              <div className="absolute bottom-10 left-10 right-10">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-4 tracking-tight leading-tight">
                  {event.title}
                </h1>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center text-xl font-bold border border-white/10">
                    {event.organizer_name?.charAt(0).toUpperCase() || 'E'}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Organized by</p>
                    <p className="text-white font-bold">{event.organizer_name || 'Ethio Events'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats Sidebar */}
            <div className="lg:col-span-4 flex flex-col gap-6 animate-scale-in" style={{ animationDelay: '0.1s' }}>
              <div className="glass p-8 rounded-[2.5rem] border border-white/10 h-full flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Engagement
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Views', value: event.total_views, icon: '👁️' },
                      { label: 'Likes', value: event.total_likes, icon: '❤️' },
                      { label: 'Shares', value: event.total_shares, icon: '🔗' },
                      { label: 'Pulse', value: pulseScore, icon: '🔥' }
                    ].map((stat, i) => (
                      <div key={i} className="bg-white/5 p-4 rounded-3xl border border-white/5">
                        <p className="text-xs text-gray-500 font-black uppercase mb-1">{stat.label}</p>
                        <p className="text-2xl font-bold">{stat.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <button
                    onClick={handleLike}
                    className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all ${interactionStatus.liked
                      ? 'bg-red-500/20 text-red-500 border border-red-500/30'
                      : 'bg-white/5 hover:bg-white/10 border border-white/10'
                      }`}
                  >
                    <svg className={`w-6 h-6 ${interactionStatus.liked ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    {interactionStatus.liked ? 'Liked' : 'Like Event'}
                  </button>

                  {/* Get Tickets Button */}
                  <button
                    onClick={() => !user ? router.push('/login') : setIsCheckoutOpen(true)}
                    className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-purple-500/30 transition-all active:scale-95"
                  >
                    Get Tickets now
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Details & Information Tab */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Main Info */}
            <div className="lg:col-span-8 space-y-10 animate-scale-in" style={{ animationDelay: '0.2s' }}>
              <section className="glass p-10 rounded-[3rem] border border-white/10">
                <h2 className="text-3xl font-bold mb-8 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-purple-500/20 flex items-center justify-center">
                    <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>
                  </div>
                  About the Event
                </h2>
                <div className="prose prose-invert max-w-none">
                  <p className="text-gray-300 text-lg leading-relaxed">
                    {event.description || 'No description provided for this event.'}
                  </p>
                </div>
              </section>

              {/* Comments */}
              <section className="glass p-10 rounded-[3rem] border border-white/10">
                <h2 className="text-2xl font-bold mb-8">Discussions ({comments.length})</h2>
                {user ? (
                  <form onSubmit={handleSubmitComment} className="mb-10">
                    <div className="relative group">
                      <textarea
                        value={commentContent}
                        onChange={(e) => setCommentContent(e.target.value)}
                        placeholder="Join the conversation..."
                        className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 text-white focus:outline-none focus:border-purple-500 transition-all min-h-[120px]"
                      />
                      <button
                        type="submit"
                        disabled={!commentContent.trim() || submittingComment}
                        className="absolute bottom-4 right-4 px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold transition-all disabled:opacity-50"
                      >
                        Post
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 mb-10 text-center">
                    <p className="text-gray-400 mb-4 font-medium">Want to join the discussion?</p>
                    <Link href="/login" className="text-purple-400 font-bold hover:text-purple-300">Login to comment</Link>
                  </div>
                )}

                <div className="space-y-6">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-4 p-6 bg-white/5 rounded-3xl border border-white/5 hover:border-white/10 transition-all">
                      <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center font-bold text-lg">
                        {comment.user.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-bold text-white">{comment.user.name}</h4>
                          <span className="text-xs text-gray-500">{format(new Date(comment.created_at), 'MMM dd')}</span>
                        </div>
                        <p className="text-gray-400">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Side Info */}
            <div className="lg:col-span-4 space-y-6 animate-scale-in" style={{ animationDelay: '0.3s' }}>
              <div className="glass p-8 rounded-[2.5rem] border border-white/10">
                <h3 className="text-xl font-bold mb-8">Location & Time</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-black uppercase tracking-widest mb-1">Date</p>
                      <p className="font-bold">{format(new Date(event.event_date), 'MMMM dd, yyyy')}</p>
                      <p className="text-sm text-gray-400">{format(new Date(event.event_date), 'h:mm a')}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-black uppercase tracking-widest mb-1">Venue</p>
                      <p className="font-bold">{event.location}</p>
                    </div>
                  </div>
                </div>
              </div>

              {canEdit && (
                <div className="glass p-8 rounded-[2.5rem] border border-white/10">
                  <h3 className="text-xl font-bold mb-6">Tools</h3>
                  <div className="flex flex-col gap-4">
                    <Link href={`/events/${eventId}/edit`} className="w-full py-3 bg-blue-600/20 text-blue-400 rounded-2xl font-bold text-center border border-blue-600/20">Edit Page</Link>
                    <button onClick={handleDelete} className="w-full py-3 bg-red-600/20 text-red-500 rounded-2xl font-bold border border-red-600/20">Delete Event</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <CheckoutModal
        event={event}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </div>
  )
}
