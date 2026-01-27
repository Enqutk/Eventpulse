import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, unauthorizedResponse, forbiddenResponse } from '@/lib/auth';

// Uses auth from request headers, so force this route to be dynamic
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const role = user.role.toLowerCase();
    if (role !== 'admin' && role !== 'organizer') {
      return forbiddenResponse('Admin or Organizer access required');
    }

    const whereClause: any = {};
    if (role !== 'admin') {
      whereClause.organizerId = user.id;
    }

    const events = await prisma.event.findMany({
      where: whereClause,
      select: {
        id: true,
        title: true,
        status: true,
        pulseScore: true,
        totalViews: true,
        totalLikes: true,
        totalShares: true,
        totalCheckins: true,
        eventDate: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const totals = events.reduce((acc: any, event: any) => {
      acc.totalEvents += 1;
      acc.totalViews += event.totalViews;
      acc.totalLikes += event.totalLikes;
      acc.totalShares += event.totalShares;
      acc.totalCheckins += event.totalCheckins;
      acc.avgPulseScore = (acc.avgPulseScore * (acc.totalEvents - 1) + event.pulseScore) / acc.totalEvents;
      return acc;
    }, {
      totalEvents: 0,
      totalViews: 0,
      totalLikes: 0,
      totalShares: 0,
      totalCheckins: 0,
      avgPulseScore: 0
    });

    const formattedEvents = events.map((event: any) => ({
      id: event.id,
      title: event.title,
      status: event.status.toLowerCase(),
      pulse_score: event.pulseScore,
      total_views: event.totalViews,
      total_likes: event.totalLikes,
      total_shares: event.totalShares,
      total_checkins: event.totalCheckins,
      event_date: event.eventDate,
      created_at: event.createdAt
    }));

    return NextResponse.json({
      totals,
      events: formattedEvents
    });
  } catch (error: any) {
    console.error('Error fetching dashboard:', error);
    return NextResponse.json({ error: 'Error fetching dashboard' }, { status: 500 });
  }
}
