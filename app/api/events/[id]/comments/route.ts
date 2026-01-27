import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const eventId = parseInt(params.id);

    const comments = await prisma.eventComment.findMany({
      where: { eventId: eventId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formattedComments = comments.map(comment => ({
      id: comment.id,
      event_id: comment.eventId,
      user_id: comment.userId,
      content: comment.content,
      created_at: comment.createdAt,
      updated_at: comment.updatedAt,
      user: {
        id: comment.user.id,
        name: comment.user.name,
        email: comment.user.email
      }
    }));

    return NextResponse.json({ comments: formattedComments });
  } catch (error: any) {
    console.error('Error fetching comments:', error);
    return NextResponse.json({ error: 'Error fetching comments' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const eventId = parseInt(params.id);
    const user = getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const { content } = await req.json();

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: 'Comment content is required' }, { status: 400 });
    }

    const comment = await prisma.eventComment.create({
      data: {
        eventId: eventId,
        userId: user.id,
        content: content.trim()
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    const formattedComment = {
      id: comment.id,
      event_id: comment.eventId,
      user_id: comment.userId,
      content: comment.content,
      created_at: comment.createdAt,
      updated_at: comment.updatedAt,
      user: {
        id: comment.user.id,
        name: comment.user.name,
        email: comment.user.email
      }
    };

    return NextResponse.json({ comment: formattedComment }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating comment:', error);
    return NextResponse.json({ error: 'Error creating comment' }, { status: 500 });
  }
}
