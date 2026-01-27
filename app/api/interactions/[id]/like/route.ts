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

    const existing = await prisma.eventLike.findUnique({
      where: {
        eventId_userId: {
          eventId: eventId,
          userId: user.id
        }
      }
    });

    if (existing) {
      await prisma.eventLike.delete({
        where: {
          eventId_userId: {
            eventId: eventId,
            userId: user.id
          }
        }
      });

      await prisma.event.update({
        where: { id: eventId },
        data: { totalLikes: { decrement: 1 } }
      });

      await PulseEngine.updatePulseScore(eventId);

      return NextResponse.json({ message: 'Event unliked', liked: false });
    } else {
      await prisma.eventLike.create({
        data: {
          eventId: eventId,
          userId: user.id
        }
      });

      await prisma.event.update({
        where: { id: eventId },
        data: { totalLikes: { increment: 1 } }
      });

      await PulseEngine.updatePulseScore(eventId);

      return NextResponse.json({ message: 'Event liked', liked: true });
    }
  } catch (error: any) {
    console.error('Error toggling like:', error);
    return NextResponse.json({ error: 'Error toggling like' }, { status: 500 });
  }
}
