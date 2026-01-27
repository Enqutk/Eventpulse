import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const eventId = parseInt(params.id);
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const [like, checkin] = await Promise.all([
      prisma.eventLike.findUnique({
        where: {
          eventId_userId: {
            eventId: eventId,
            userId: user.id
          }
        }
      }),
      prisma.eventCheckin.findUnique({
        where: {
          eventId_userId: {
            eventId: eventId,
            userId: user.id
          }
        }
      })
    ]);

    return NextResponse.json({
      liked: !!like,
      checkedIn: !!checkin
    });
  } catch (error: any) {
    console.error('Error fetching interaction status:', error);
    return NextResponse.json({ error: 'Error fetching interaction status' }, { status: 500 });
  }
}
