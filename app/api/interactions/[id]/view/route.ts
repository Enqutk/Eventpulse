import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { PulseEngine } from '@/lib/pulseEngine';
import { getAuthUser } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const eventId = parseInt(params.id);
    const user = getAuthUser(req);
    const ipAddress = req.ip || 'unknown';

    if (user) {
      const existing = await prisma.eventView.findFirst({
        where: {
          eventId: eventId,
          userId: user.id
        }
      });

      if (!existing) {
        await prisma.eventView.create({
          data: {
            eventId: eventId,
            userId: user.id,
            ipAddress: ipAddress
          }
        });

        await prisma.event.update({
          where: { id: eventId },
          data: { totalViews: { increment: 1 } }
        });

        await PulseEngine.updatePulseScore(eventId);
      }
    } else {
      const existing = await prisma.eventView.findFirst({
        where: {
          eventId: eventId,
          ipAddress: ipAddress,
          userId: null
        }
      });

      if (!existing) {
        await prisma.eventView.create({
          data: {
            eventId: eventId,
            ipAddress: ipAddress
          }
        });

        await prisma.event.update({
          where: { id: eventId },
          data: { totalViews: { increment: 1 } }
        });

        await PulseEngine.updatePulseScore(eventId);
      }
    }

    return NextResponse.json({ message: 'View recorded' });
  } catch (error: any) {
    console.error('Error recording view:', error);
    return NextResponse.json({ error: 'Error recording view' }, { status: 500 });
  }
}
