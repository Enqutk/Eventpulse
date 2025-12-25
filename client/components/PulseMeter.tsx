'use client'

interface PulseMeterProps {
  score: number
  maxScore?: number
}

export default function PulseMeter({ score, maxScore = 1000 }: PulseMeterProps) {
  const percentage = Math.min((score / maxScore) * 100, 100)
  
  const getColor = () => {
    if (percentage < 30) return 'bg-red-500'
    if (percentage < 60) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-semibold text-gray-700">Pulse Score</span>
        <span className="text-sm font-bold text-primary-600">{score}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className={`${getColor()} h-2.5 rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

