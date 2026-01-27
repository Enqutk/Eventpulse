'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { getEventAnalytics } from '@/lib/api'
import Navbar from '@/components/Navbar'
import { format } from 'date-fns'

export default function AnalyticsPage() {
  const params = useParams()
  const { user } = useAuth()
  const eventId = params.id as string
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user && user.role === 'organizer') {
      loadAnalytics()
    }
  }, [eventId, user])

  const loadAnalytics = async () => {
    try {
      const data = await getEventAnalytics(eventId)
      setAnalytics(data)
    } catch (error) {
      console.error('Error loading analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!user || user.role !== 'organizer') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-gray-500">Access denied. Organizer account required.</p>
        </div>
      </div>
    )
  }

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

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-gray-500">Analytics not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Event Analytics</h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">{analytics.event.title}</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <p className="text-sm text-gray-600">Pulse Score</p>
              <p className="text-2xl font-bold text-primary-600">{analytics.event.pulse_score}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Views</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.event.total_views}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Likes</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.event.total_likes}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Shares</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.event.total_shares}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Check-ins</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.event.total_checkins}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Top Likers</h3>
            {analytics.topLikers.length > 0 ? (
              <ul className="space-y-2">
                {analytics.topLikers.map((liker: any) => (
                  <li key={liker.id} className="flex justify-between items-center">
                    <span className="text-gray-700">{liker.name}</span>
                    <span className="text-sm text-gray-500">
                      {format(new Date(liker.created_at), 'MMM dd, yyyy')}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No likes yet</p>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Check-ins</h3>
            {analytics.checkins.length > 0 ? (
              <ul className="space-y-2">
                {analytics.checkins.map((checkin: any) => (
                  <li key={checkin.id} className="flex justify-between items-center">
                    <span className="text-gray-700">{checkin.name}</span>
                    <span className="text-sm text-gray-500">
                      {format(new Date(checkin.checked_in_at), 'MMM dd, yyyy h:mm a')}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No check-ins yet</p>
            )}
          </div>
        </div>

        {analytics.shareStats && analytics.shareStats.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mt-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Share Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {analytics.shareStats.map((stat: any) => (
                <div key={stat.platform}>
                  <p className="text-sm text-gray-600">{stat.platform}</p>
                  <p className="text-xl font-bold text-gray-900">{stat.count}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

