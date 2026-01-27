import { NextRequest, NextResponse } from 'next/server';
import { writeFile, unlink } from 'fs/promises';
import { join } from 'path';
import prisma from '@/lib/prisma';
import { PulseEngine } from '@/lib/pulseEngine';
import { getAuthUser, unauthorizedResponse, forbiddenResponse } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const eventId = parseInt(params.id);
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        organizer: {
          select: { name: true, email: true }
        }
      }
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Refresh status
    await PulseEngine.updateEventStatus(eventId);
    const updatedEvent = await prisma.event.findUnique({
      where: { id: eventId },
      include: { organizer: { select: { name: true, email: true } } }
    });

    if (!updatedEvent) throw new Error('Failed to refetch event');

    const formattedEvent = {
      ...updatedEvent,
      status: updatedEvent.status.toLowerCase(),
      organizer_name: updatedEvent.organizer.name,
      event_date: updatedEvent.eventDate,
      poster_url: updatedEvent.posterUrl,
      pulse_score: updatedEvent.pulseScore,
      total_views: updatedEvent.totalViews,
      total_likes: updatedEvent.totalLikes,
      total_shares: updatedEvent.totalShares,
      total_checkins: updatedEvent.totalCheckins
    };

    return NextResponse.json({ event: formattedEvent });
  } catch (error: any) {
    console.error('Error fetching event:', error);
    return NextResponse.json({ error: 'Error fetching event' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const eventId = parseInt(params.id);
    const user = getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const role = user.role.toLowerCase();
    const isOrganizerOrAdmin = role === 'admin' || role === 'organizer';
    if (!isOrganizerOrAdmin) return forbiddenResponse('Admin or Organizer access required');

    const existingEvent = await prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!existingEvent) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    if (role !== 'admin' && existingEvent.organizerId !== user.id) {
      return forbiddenResponse('Access denied');
    }

    const formData = await req.formData();
    const title = formData.get('title') as string | null;
    const description = formData.get('description') as string | null;
    const category = formData.get('category') as string | null;
    const event_date = formData.get('event_date') as string | null;
    const location = formData.get('location') as string | null;
    const latitude = formData.get('latitude') as string | null;
    const longitude = formData.get('longitude') as string | null;
    const ticket_url = formData.get('ticket_url') as string | null;
    const file = formData.get('poster') as File | null;

    const updateData: any = {};
    if (title) updateData.title = title;
    if (description !== null) updateData.description = description;
    if (category !== null) updateData.category = category;
    if (event_date) updateData.eventDate = new Date(event_date);
    if (location) updateData.location = location;
    if (latitude) updateData.latitude = parseFloat(latitude);
    if (longitude) updateData.longitude = parseFloat(longitude);
    if (ticket_url !== null) updateData.ticketUrl = ticket_url;

    if (file) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const filename = `poster-${uniqueSuffix}${file.name.substring(file.name.lastIndexOf('.'))}`;
      const path = join(process.cwd(), 'public', 'uploads', 'posters', filename);

      await writeFile(path, buffer);

      if (existingEvent.posterUrl && existingEvent.posterUrl.startsWith('/uploads/')) {
        try {
          const oldPath = join(process.cwd(), 'public', existingEvent.posterUrl);
          await unlink(oldPath);
        } catch (e) {
          console.error('Error deleting old poster:', e);
        }
      }

      updateData.posterUrl = `/uploads/posters/${filename}`;
    }

    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: updateData
    });

    await PulseEngine.updateEventStatus(eventId);

    return NextResponse.json({
      message: 'Event updated successfully',
      event: updatedEvent
    });

  } catch (error: any) {
    console.error('Error updating event:', error);
    return NextResponse.json({ error: 'Error updating event' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const eventId = parseInt(params.id);
    const user = getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const role = user.role.toLowerCase();

    const event = await prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    if (role !== 'admin' && event.organizerId !== user.id) {
      return forbiddenResponse('Access denied');
    }

    if (event.posterUrl && event.posterUrl.startsWith('/uploads/')) {
      try {
        const posterPath = join(process.cwd(), 'public', event.posterUrl);
        await unlink(posterPath);
      } catch (e) {
        console.error('Error deleting poster file:', e);
      }
    }

    await prisma.event.delete({
      where: { id: eventId }
    });

    return NextResponse.json({ message: 'Event deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting event:', error);
    return NextResponse.json({ error: 'Error deleting event' }, { status: 500 });
  }
}
