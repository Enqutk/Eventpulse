'use client'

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

  return (
    <div className="flex flex-wrap items-center gap-3 md:gap-4">
      {/* Sort By */}
      <div className="flex-1 min-w-[140px]">
        <select
          value={filters.sort}
          onChange={(e) => handleChange('sort', e.target.value)}
          className="w-full px-4 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all appearance-none cursor-pointer hover:border-gray-300"
        >
          <option value="trending">🔥 Trending</option>
          <option value="upcoming">📅 Upcoming</option>
          <option value="nearby">📍 Nearby</option>
        </select>
      </div>

      {/* Status Filter */}
      <div className="flex-1 min-w-[140px]">
        <select
          value={filters.status}
          onChange={(e) => handleChange('status', e.target.value)}
          className="w-full px-4 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all appearance-none cursor-pointer hover:border-gray-300"
        >
          <option value="">All Status</option>
          <option value="upcoming">⏰ Upcoming</option>
          <option value="live">🔴 Live</option>
          <option value="ended">✅ Ended</option>
        </select>
      </div>

      {/* Category Filter */}
      <div className="flex-1 min-w-[140px]">
        <select
          value={filters.category}
          onChange={(e) => handleChange('category', e.target.value)}
          className="w-full px-4 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all appearance-none cursor-pointer hover:border-gray-300"
        >
          <option value="">All Categories</option>
          <option value="Technology">💻 Technology</option>
          <option value="Music">🎵 Music</option>
          <option value="Sports">⚽ Sports</option>
          <option value="Education">📚 Education</option>
          <option value="Business">💼 Business</option>
          <option value="Arts">🎨 Arts</option>
          <option value="Social">👥 Social</option>
          <option value="Other">✨ Other</option>
        </select>
      </div>
    </div>
  )
}
