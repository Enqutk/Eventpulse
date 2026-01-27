import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, unauthorizedResponse, forbiddenResponse } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const eventId = parseInt(params.id);
    const user = getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const role = user.role.toLowerCase();
    if (role !== 'admin' && role !== 'organizer') {
      return forbiddenResponse('Admin or Organizer access required');
    }

    const whereClause: any = { id: eventId };
    if (role !== 'admin') {
      whereClause.organizerId = user.id;
    }

    const event = await prisma.event.findFirst({
      where: whereClause
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found or access denied' }, { status: 404 });
    }

    const pulseHistory = await prisma.pulseHistory.findMany({
      where: { eventId: eventId },
      orderBy: { recordedAt: 'desc' },
      take: 100,
      select: { pulseScore: true, recordedAt: true }
    });

    const topLikers = await prisma.eventLike.findMany({
      where: { eventId: eventId },
      include: {
        user: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    const checkins = await prisma.eventCheckin.findMany({
      where: { eventId: eventId },
      include: {
        user: { select: { id: true, name: true, email: true } }
      },
      orderBy: { checkedInAt: 'desc' }
    });

    const shareStatsRaw = await prisma.eventShare.groupBy({
      by: ['platform'],
      where: { eventId: eventId },
      _count: { platform: true }
    });

    const shareStats = shareStatsRaw.map(stat => ({
      platform: stat.platform || 'unknown',
      count: stat._count.platform
    }));

    return NextResponse.json({
      event: {
        id: event.id,
        title: event.title,
        status: event.status.toLowerCase(),
        pulse_score: event.pulseScore,
        total_views: event.totalViews,
        total_likes: event.totalLikes,
        total_shares: event.totalShares,
        total_checkins: event.totalCheckins
      },
      pulseHistory: pulseHistory.map(ph => ({
        pulse_score: ph.pulseScore,
        recorded_at: ph.recordedAt
      })),
      topLikers: topLikers.map(like => ({
        id: like.user.id,
        name: like.user.name,
        email: like.user.email,
        created_at: like.createdAt
      })),
      checkins: checkins.map(checkin => ({
        id: checkin.user.id,
        name: checkin.user.name,
        email: checkin.user.email,
        checked_in_at: checkin.checkedInAt
      })),
      shareStats
    });
  } catch (error: any) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Error fetching analytics' }, { status: 500 });
  }
}
