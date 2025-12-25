'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter, usePathname } from 'next/navigation'

export default function Navbar() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const mobileSearchInputRef = useRef<HTMLInputElement>(null)

  // Clear search when navigating away from home
  useEffect(() => {
    if (pathname !== '/') {
      setSearchQuery('')
    }
  }, [pathname])

  // Auto-focus mobile search input when menu opens
  useEffect(() => {
    if (mobileMenuOpen && mobileSearchInputRef.current) {
      // Small delay to ensure the input is rendered
      setTimeout(() => {
        mobileSearchInputRef.current?.focus()
      }, 100)
    }
  }, [mobileMenuOpen])

  const handleLogout = () => {
    logout()
    router.push('/')
    setMobileMenuOpen(false)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/?search=${encodeURIComponent(searchQuery.trim())}`)
      setMobileMenuOpen(false)
    }
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchQuery(value)
    // If on home page, update URL with search query (debounced to avoid too many updates)
    if (pathname === '/') {
      // Use requestAnimationFrame to batch updates and prevent focus loss
      requestAnimationFrame(() => {
        const params = new URLSearchParams(window.location.search)
        if (value.trim()) {
          params.set('search', value.trim())
        } else {
          params.delete('search')
        }
        const newUrl = params.toString() ? `/?${params.toString()}` : '/'
        window.history.replaceState({}, '', newUrl)
      })
    }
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
        <div className="flex justify-between items-center h-16 gap-3">
          {/* Logo */}
          <Link 
            href="/" 
            className="text-xl md:text-2xl font-bold text-primary-600 hover:text-primary-700 transition-colors flex-shrink-0"
            onClick={() => setMobileMenuOpen(false)}
          >
            Event Pulse
          </Link>
          
          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                placeholder="Search events..."
                className={`w-full px-4 py-2 pl-10 pr-10 border rounded-full text-sm transition-all ${
                  isSearchFocused 
                    ? 'border-primary-500 ring-2 ring-primary-200' 
                    : 'border-gray-300 hover:border-gray-400'
                } focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500`}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    if (pathname === '/') {
                      window.history.replaceState({}, '', '/')
                    }
                  }}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </form>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2 lg:gap-4 flex-shrink-0">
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
          <div className="md:hidden flex items-center gap-2">
            {/* Mobile Search Icon - Opens search on mobile */}
            <button
              onClick={() => {
                // On mobile, focus search input in mobile menu
                setMobileMenuOpen(!mobileMenuOpen)
              }}
              className="p-2 rounded-md text-gray-700 hover:text-primary-600 hover:bg-gray-100"
              aria-label="Search"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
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
          {/* Mobile Search Bar */}
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <form onSubmit={handleSearch} className="w-full">
              <div className="relative">
                <input
                  ref={mobileSearchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={(e) => {
                    // Only blur if clicking outside the input area
                    const relatedTarget = e.relatedTarget as HTMLElement
                    if (!relatedTarget || !e.currentTarget.contains(relatedTarget)) {
                      setIsSearchFocused(false)
                    }
                  }}
                  placeholder="Search events..."
                  className={`w-full px-4 py-2.5 pl-10 pr-10 border rounded-lg text-sm transition-all ${
                    isSearchFocused 
                      ? 'border-primary-500 ring-2 ring-primary-200' 
                      : 'border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500`}
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      if (pathname === '/') {
                        window.history.replaceState({}, '', '/')
                      }
                    }}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Only show navigation menu when search is not focused or empty */}
          {(!isSearchFocused || !searchQuery) && (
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
          )}
        </div>
      )}
    </nav>
  )
}
