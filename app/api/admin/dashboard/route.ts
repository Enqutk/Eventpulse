import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { UserRole } from '@prisma/client';
import { getAuthUser, unauthorizedResponse, forbiddenResponse } from '@/lib/auth';

// This route reads request headers for auth, so force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorizedResponse();

    if ((user.role as string).toLowerCase() !== 'admin') {
      return forbiddenResponse();
    }

    const [
      totalUsers,
      totalOrganizers,
      totalAttendees,
      totalEvents,
      recentUsers
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: UserRole.ORGANIZER } }),
      prisma.user.count({ where: { role: UserRole.ATTENDEE } }),
      prisma.event.count(),
      prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      })
    ]);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalOrganizers,
        totalAttendees,
        totalEvents
      },
      recentUsers: recentUsers.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: (user.role as string).toLowerCase(),
        createdAt: user.createdAt
      }))
    });
  } catch (error: any) {
    console.error('Error fetching admin dashboard:', error.message || error);
    return NextResponse.json({
      error: 'Error fetching admin dashboard',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
  }
}
