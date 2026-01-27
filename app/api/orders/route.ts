import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser, unauthorizedResponse } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req)
  if (!user) return unauthorizedResponse()

  try {
    const { eventId, ticketType, quantity, totalPrice, paymentMethod } = await req.json()

    // Generate unique codes
    const transactionId = `TX-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    const ticketCode = `EP-${eventId}-${Math.floor(Math.random() * 90000) + 10000}`

    const order = await prisma.ticketOrder.create({
      data: {
        userId: user.id,
        eventId,
        ticketType,
        quantity,
        totalPrice,
        paymentMethod,
        transactionId,
        ticketCode,
        status: 'COMPLETED' // Auto-complete for mock flow
      },
      include: {
        event: {
          select: {
            title: true
          }
        }
      }
    })

    // Update pulse score of the event (buying a ticket boosts it)
    await prisma.event.update({
      where: { id: eventId },
      data: {
        totalCheckins: { increment: 1 }, // Using checkins as a proxy for sales here
        pulseScore: { increment: 10 }
      }
    })

    return NextResponse.json({ order })
  } catch (error: any) {
    console.error('Error creating order:', error)
    return NextResponse.json({ error: 'Failed to process order' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req)
  if (!user) return unauthorizedResponse()

  try {
    const orders = await prisma.ticketOrder.findMany({
      where: { userId: user.id },
      include: {
        event: {
          select: {
            title: true,
            location: true,
            eventDate: true,
            posterUrl: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ orders })
  } catch (error) {
    console.error('Error fetching tickets:', error)
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 })
  }
}
