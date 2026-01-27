'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { adminAPI } from '@/lib/api'
import Navbar from '@/components/Navbar'
import Link from 'next/link'

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const [dashboard, setDashboard] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadDashboard()
    }
  }, [user])

  const loadDashboard = async () => {
    try {
      const data = await adminAPI.getDashboard()
      setDashboard(data)
    } catch (error) {
      console.error('Error loading admin dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-black to-black pointer-events-none" />
        <Navbar />
        <div className="glass p-8 rounded-2xl border border-white/10 relative z-10">
          <p className="text-center text-gray-400">Access denied. Admin account required.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <Navbar />
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
          <p className="text-gray-400 animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-purple-900/20 via-black to-black pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-3xl pointer-events-none" />

      <Navbar />

      <div className="flex-1 container mx-auto px-4 py-24 z-10 relative">
        <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4 animate-fade-in">
          <div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 mb-2">Admin Dashboard</h1>
            <p className="text-gray-400">Overview of platform statistics and management</p>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-medium">
              Live Status
            </span>
          </div>
        </div>

        {dashboard && (
          <div className="space-y-8 animate-scale-in">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="glass p-6 rounded-3xl border border-white/5 hover:border-purple-500/30 transition-all hover:bg-white/5 group">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                  </div>
                  <span className="text-xs font-medium text-gray-500 bg-white/5 px-2 py-1 rounded-lg">Total</span>
                </div>
                <p className="text-3xl font-bold text-white mb-1">{dashboard.stats.totalUsers}</p>
                <p className="text-sm text-gray-400">Registered Users</p>
              </div>

              <div className="glass p-6 rounded-3xl border border-white/5 hover:border-purple-500/30 transition-all hover:bg-white/5 group">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                  </div>
                  <span className="text-xs font-medium text-gray-500 bg-white/5 px-2 py-1 rounded-lg">Active</span>
                </div>
                <p className="text-3xl font-bold text-white mb-1">{dashboard.stats.totalOrganizers}</p>
                <p className="text-sm text-gray-400">Organizers</p>
              </div>

              <div className="glass p-6 rounded-3xl border border-white/5 hover:border-purple-500/30 transition-all hover:bg-white/5 group">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 rounded-2xl bg-green-500/10 text-green-400 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                  </div>
                  <span className="text-xs font-medium text-gray-500 bg-white/5 px-2 py-1 rounded-lg">Active</span>
                </div>
                <p className="text-3xl font-bold text-white mb-1">{dashboard.stats.totalAttendees}</p>
                <p className="text-sm text-gray-400">Attendees</p>
              </div>

              <div className="glass p-6 rounded-3xl border border-white/5 hover:border-purple-500/30 transition-all hover:bg-white/5 group">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 rounded-2xl bg-yellow-500/10 text-yellow-400 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <span className="text-xs font-medium text-gray-500 bg-white/5 px-2 py-1 rounded-lg">Published</span>
                </div>
                <p className="text-3xl font-bold text-white mb-1">{dashboard.stats.totalEvents}</p>
                <p className="text-sm text-gray-400">Total Events</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Quick Actions */}
              <div className="glass p-8 rounded-[2rem] border border-white/5">
                <h3 className="text-xl font-bold text-white mb-6">Quick Actions</h3>
                <div className="space-y-4">
                  <Link
                    href="/admin/users"
                    className="flex items-center p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-purple-500/30 transition-all group"
                  >
                    <div className="p-3 rounded-xl bg-purple-500/20 text-purple-400 mr-4 group-hover:scale-110 transition-transform">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">Manage Users</h4>
                      <p className="text-xs text-gray-400">View and edit user roles</p>
                    </div>
                  </Link>

                  <Link
                    href="/create-event"
                    className="flex items-center p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-purple-500/30 transition-all group"
                  >
                    <div className="p-3 rounded-xl bg-blue-500/20 text-blue-400 mr-4 group-hover:scale-110 transition-transform">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">Create Event</h4>
                      <p className="text-xs text-gray-400">Launch a new event</p>
                    </div>
                  </Link>

                  <Link
                    href="/dashboard"
                    className="flex items-center p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-purple-500/30 transition-all group"
                  >
                    <div className="p-3 rounded-xl bg-green-500/20 text-green-400 mr-4 group-hover:scale-110 transition-transform">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">Event Analytics</h4>
                      <p className="text-xs text-gray-400">Check event performance</p>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Recent Users Table */}
              <div className="col-span-1 lg:col-span-2 glass rounded-[2rem] border border-white/5 overflow-hidden">
                <div className="p-8 border-b border-white/5">
                  <h3 className="text-xl font-bold text-white">Recent Users</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-white/5">
                      <tr>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Name</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Email</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Role</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {dashboard.recentUsers.map((user: any) => (
                        <tr key={user.id} className="hover:bg-white/5 transition-colors">
                          <td className="px-8 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-xs font-bold uppercase mr-3">
                                {user.name.charAt(0)}
                              </div>
                              <span className="text-sm font-medium text-white">{user.name}</span>
                            </div>
                          </td>
                          <td className="px-8 py-4 whitespace-nowrap text-sm text-gray-400">
                            {user.email}
                          </td>
                          <td className="px-8 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${user.role === 'admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                                user.role === 'organizer' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                  'bg-gray-500/10 text-gray-400 border-gray-500/20'
                              }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-8 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

