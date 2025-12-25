'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter, usePathname } from 'next/navigation'

export default function Navbar() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    router.push('/')
    setMobileMenuOpen(false)
  }

  const isActive = (path: string) => {
    if (path === '/') {
      return pathname === '/'
    }
    // For exact matches (like /admin), check exact match
    // For paths with children (like /admin/users), use startsWith
    if (path === '/admin') {
      return pathname === '/admin'
    }
    return pathname.startsWith(path)
  }

  const linkClass = (path: string) => {
    const baseClass = "block px-3 py-2 rounded-md text-base font-medium transition-colors"
    const activeClass = "text-primary-600 bg-primary-50 font-semibold"
    const inactiveClass = "text-gray-700 hover:text-primary-600 hover:bg-gray-50"
    return isActive(path) ? `${baseClass} ${activeClass}` : `${baseClass} ${inactiveClass}`
  }

  const mobileLinkClass = (path: string) => {
    const baseClass = "block px-3 py-2 rounded-md text-base font-medium transition-colors"
    const activeClass = "text-primary-600 bg-primary-50 font-semibold"
    const inactiveClass = "text-gray-700 hover:text-primary-600 hover:bg-gray-50"
    return isActive(path) ? `${baseClass} ${activeClass}` : `${baseClass} ${inactiveClass}`
  }

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link 
            href="/" 
            className="text-xl md:text-2xl font-bold text-primary-600 hover:text-primary-700 transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            Event Pulse
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2 lg:gap-4">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <>
                    <Link href="/admin" className={linkClass('/admin')}>
                      Admin Panel
                    </Link>
                    <Link href="/admin/users" className={linkClass('/admin/users')}>
                      Manage Users
                    </Link>
                  </>
                )}
                {(user.role === 'organizer' || user.role === 'admin') && (
                  <>
                    <Link href="/create-event" className={linkClass('/create-event')}>
                      Create Event
                    </Link>
                    <Link href="/dashboard" className={linkClass('/dashboard')}>
                      Dashboard
                    </Link>
                  </>
                )}
                <Link href="/profile" className={linkClass('/profile')}>
                  <span className="hidden lg:inline">{user.name}</span>
                  <span className="lg:hidden">Profile</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-3 lg:px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm lg:text-base"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className={linkClass('/login')}>
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-3 lg:px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm lg:text-base"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-primary-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {!mobileMenuOpen ? (
                <svg
                  className="block h-6 w-6"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg
                  className="block h-6 w-6"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1 bg-white">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <>
                    <Link 
                      href="/admin" 
                      className={mobileLinkClass('/admin')}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                    <Link 
                      href="/admin/users" 
                      className={mobileLinkClass('/admin/users')}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Manage Users
                    </Link>
                  </>
                )}
                {(user.role === 'organizer' || user.role === 'admin') && (
                  <>
                    <Link 
                      href="/create-event" 
                      className={mobileLinkClass('/create-event')}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Create Event
                    </Link>
                    <Link 
                      href="/dashboard" 
                      className={mobileLinkClass('/dashboard')}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                  </>
                )}
                <Link 
                  href="/profile" 
                  className={mobileLinkClass('/profile')}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Profile ({user.name})
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link 
                  href="/login" 
                  className={mobileLinkClass('/login')}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="block w-full text-center px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

