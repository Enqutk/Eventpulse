import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { PulseEngine } from '@/lib/pulseEngine';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const eventId = parseInt(params.id);
    const user = getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { status: true, eventDate: true }
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const now = new Date();
    const eventDate = new Date(event.eventDate);

    if (event.status !== 'LIVE' && now < eventDate) {
      return NextResponse.json({ error: 'Event has not started yet' }, { status: 400 });
    }

    if (event.status === 'ENDED') {
      return NextResponse.json({ error: 'Event has ended' }, { status: 400 });
    }

    const existing = await prisma.eventCheckin.findUnique({
      where: {
        eventId_userId: {
          eventId: eventId,
          userId: user.id
        }
      }
    });

    if (existing) {
      return NextResponse.json({ error: 'Already checked in' }, { status: 400 });
    }

    await prisma.eventCheckin.create({
      data: {
        eventId: eventId,
        userId: user.id
      }
    });

    await prisma.event.update({
      where: { id: eventId },
      data: { totalCheckins: { increment: 1 } }
    });

    await PulseEngine.updatePulseScore(eventId);

    return NextResponse.json({ message: 'Check-in successful' });
  } catch (error: any) {
    console.error('Error recording check-in:', error);
    return NextResponse.json({ error: 'Error recording check-in' }, { status: 500 });
  }
}
