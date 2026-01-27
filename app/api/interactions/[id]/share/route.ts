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

    const { platform } = await req.json();

    await prisma.eventShare.create({
      data: {
        eventId: eventId,
        userId: user.id,
        platform: platform || 'unknown'
      }
    });

    await prisma.event.update({
      where: { id: eventId },
      data: { totalShares: { increment: 1 } }
    });

    await PulseEngine.updatePulseScore(eventId);

    return NextResponse.json({ message: 'Share recorded' });
  } catch (error: any) {
    console.error('Error recording share:', error);
    return NextResponse.json({ error: 'Error recording share' }, { status: 500 });
  }
}
