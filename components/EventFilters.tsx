'use client'

import { useState } from 'react'

interface EventFiltersProps {
  filters: {
    sort: string
    status: string
    category: string
  }
  onFilterChange: (filters: any) => void
}

export default function EventFilters({ filters, onFilterChange }: EventFiltersProps) {
  const handleChange = (key: string, value: string) => {
    onFilterChange({ ...filters, [key]: value })
  }

  const sortOptions = [
    { value: 'trending', label: 'Trending' },
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'nearby', label: 'Nearby' }
  ]

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'live', label: 'Live' },
    { value: 'ended', label: 'Ended' }
  ]

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    { value: 'Technology', label: 'Tech' },
    { value: 'Music', label: 'Music' },
    { value: 'Sports', label: 'Sports' },
    { value: 'Education', label: 'Education' },
    { value: 'Business', label: 'Business' },
  ]

  return (
    <div className="w-full flex items-center gap-3 overflow-x-auto scrollbar-hide py-2">
      {/* Sort Section */}
      <div className="flex gap-2">
        {sortOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => handleChange('sort', option.value)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 whitespace-nowrap border ${filters.sort === option.value
                ? 'bg-purple-600 border-purple-500 text-white shadow-[0_0_15px_rgba(147,51,234,0.4)]'
                : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="h-4 w-px bg-white/10 mx-2 flex-shrink-0"></div>

      {/* Category Section */}
      <div className="flex gap-2">
        {categoryOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => handleChange('category', option.value)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 whitespace-nowrap border ${filters.category === option.value
                ? 'bg-white text-black border-white'
                : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
