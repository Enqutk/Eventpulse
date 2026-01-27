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
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-black uppercase tracking-widest text-gray-500">Global Pulse</span>
        <span className="text-xl font-bold text-white">{score}</span>
      </div>
      <div className="w-full bg-white/5 rounded-full h-1.5 border border-white/5 overflow-hidden">
        <div
          className={`${getColor()} h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(139,92,246,0.3)]`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

