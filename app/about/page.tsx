'use client'

import Navbar from '@/components/Navbar'
import Link from 'next/link'

export default function AboutPage() {
  const teamMembers = [
    { name: 'Fasika sisay', role: 'Lead Developer', description: 'Expert in full-stack architecture and real-time systems.' },
    { name: 'Melat kassa', role: 'UI/UX Designer', description: 'Passion for creating beautiful and intuitive user experiences.' },
    { name: 'Selamawit tilahun', role: 'Backend Engineer', description: 'Specializes in database optimization and API security.' },
    { name: 'Natnael dereje', role: 'Frontend Developer', description: 'Focuses on creating responsive and interactive user interfaces.' },
    { name: 'Mujehid teha', role: 'Project Coordinator', description: 'Ensures smooth delivery and cross-team collaboration.' }
  ]

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="container mx-auto px-6 py-32">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-20 animate-fade-in">
            <div className="inline-flex items-center px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-400 text-sm font-medium mb-6">
              Who We Are
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">About <span className="text-purple-500">Ethio Events</span></h1>
            <p className="text-gray-400 text-lg leading-relaxed max-w-2xl mx-auto">
              We are a team of passionate developers and designers dedicated to building Ethiopia's most dynamic event discovery platform.
              Our mission is to connect people with unforgettable experiences.
            </p>
          </div>

          {/* Team Grid */}
          <section className="mb-32">
            <h2 className="text-3xl font-bold mb-12 text-center">Meet Our Team</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {teamMembers.map((member, index) => (
                <div key={index} className="glass p-8 rounded-[2rem] hover:border-purple-500/30 transition-all group delay-100">
                  <div className="w-16 h-16 rounded-2xl bg-purple-600/20 flex items-center justify-center text-purple-400 text-2xl font-bold mb-6 group-hover:scale-110 transition-transform">
                    {member.name.charAt(index % member.name.length === 0 ? 1 : 1).toUpperCase() === '[' ? '👤' : member.name.charAt(0)}
                  </div>
                  <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                  <p className="text-purple-500 text-sm font-medium mb-4">{member.role}</p>
                  <p className="text-gray-400 text-sm leading-relaxed">{member.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Vision */}
          <section className="glass p-12 rounded-[3rem] text-center border-purple-500/10 mb-20">
            <h2 className="text-3xl font-bold mb-6">Our Vision</h2>
            <p className="text-gray-400 leading-relaxed mb-10 max-w-2xl mx-auto">
              By leveraging real-time data and pulse scores, we empower event organizers to reach their audience
              and attendees to find their next favorite memory.
            </p>
            <Link href="/#events" className="btn-primary inline-flex">
              Explore Now
            </Link>
          </section>
        </div>
      </main>

      <footer className="container mx-auto px-6 py-12 border-t border-white/5 text-center text-gray-500 text-sm">
        2024 © Ethio Events Group Project
      </footer>
    </div>
  )
}
