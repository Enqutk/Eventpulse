import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUser, unauthorizedResponse, forbiddenResponse } from '@/lib/auth';

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const commentId = parseInt(params.id);
    const user = getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const comment = await prisma.eventComment.findUnique({
      where: { id: commentId },
      include: {
        event: { select: { organizerId: true } }
      }
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    const canDelete =
      comment.userId === user.id ||
      comment.event.organizerId === user.id ||
      user.role.toLowerCase() === 'admin';

    if (!canDelete) {
      return forbiddenResponse('You do not have permission to delete this comment');
    }

    await prisma.eventComment.delete({
      where: { id: commentId }
    });

    return NextResponse.json({ message: 'Comment deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting comment:', error);
    return NextResponse.json({ error: 'Error deleting comment' }, { status: 500 });
  }
}
