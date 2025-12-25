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
  const [isExpanded, setIsExpanded] = useState(false)

  const handleChange = (key: string, value: string) => {
    onFilterChange({ ...filters, [key]: value })
  }

  const sortOptions = [
    { value: 'trending', label: '🔥 Trending' },
    { value: 'upcoming', label: '📅 Upcoming' },
    { value: 'nearby', label: '📍 Nearby' }
  ]

  const statusOptions = [
    { value: '', label: 'All' },
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'live', label: 'Live' },
    { value: 'ended', label: 'Ended' }
  ]

  const categoryOptions = [
    { value: '', label: 'All' },
    { value: 'Technology', label: 'Tech' },
    { value: 'Music', label: 'Music' },
    { value: 'Sports', label: 'Sports' },
    { value: 'Education', label: 'Edu' },
    { value: 'Business', label: 'Biz' },
    { value: 'Arts', label: 'Arts' },
    { value: 'Social', label: 'Social' },
    { value: 'Other', label: 'Other' }
  ]

  const activeFiltersCount = [filters.status, filters.category].filter(Boolean).length

  return (
    <div className="w-full">
      {/* Compact Filter Bar - TikTok Style */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-2 -mx-1 px-1">
        {/* Sort - Always Visible */}
        {sortOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => handleChange('sort', option.value)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
              filters.sort === option.value
                ? 'bg-black text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {option.label}
          </button>
        ))}

        {/* Divider */}
        <div className="h-6 w-px bg-gray-300 flex-shrink-0"></div>

        {/* Status - Compact */}
        {statusOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => handleChange('status', option.value)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
              filters.status === option.value
                ? 'bg-black text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {option.label}
          </button>
        ))}

        {/* Divider */}
        <div className="h-6 w-px bg-gray-300 flex-shrink-0"></div>

        {/* Category - Compact */}
        {categoryOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => handleChange('category', option.value)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
              filters.category === option.value
                ? 'bg-black text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
