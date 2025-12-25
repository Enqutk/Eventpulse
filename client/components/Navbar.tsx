'use client'

import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'

export default function Navbar() {
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="text-2xl font-bold text-primary-600">
            Event Pulse
          </Link>
          
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {user.role === 'organizer' && (
                  <>
                    <Link href="/create-event" className="text-gray-700 hover:text-primary-600">
                      Create Event
                    </Link>
                    <Link href="/dashboard" className="text-gray-700 hover:text-primary-600">
                      Dashboard
                    </Link>
                  </>
                )}
                <Link href="/profile" className="text-gray-700 hover:text-primary-600">
                  {user.name}
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-700 hover:text-primary-600">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

