import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import prisma from '@/lib/prisma';
import { PulseEngine } from '@/lib/pulseEngine';
import { getAuthUser, unauthorizedResponse, forbiddenResponse } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const status = searchParams.get('status');
    const sortBy = searchParams.get('sortBy') || 'eventDate';
    const order = searchParams.get('order') || 'asc';

    const where: any = {};
    if (category && category !== 'All') where.category = category;
    if (status && status !== 'All') where.status = status.toUpperCase();
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { location: { contains: search } }
      ];
    }

    const events = await prisma.event.findMany({
      where,
      orderBy: { [sortBy]: order },
      include: {
        organizer: {
          select: { name: true }
        }
      }
    });

    const formattedEvents = events.map(event => ({
      ...event,
      status: event.status.toLowerCase(),
      organizer_name: event.organizer.name,
      event_date: event.eventDate,
      poster_url: event.posterUrl,
      pulse_score: event.pulseScore,
      total_views: event.totalViews,
      total_likes: event.totalLikes,
      total_shares: event.totalShares,
      total_checkins: event.totalCheckins
    }));

    return NextResponse.json({ events: formattedEvents });
  } catch (error: any) {
    console.error('Error fetching events:', error);
    return NextResponse.json({ error: 'Error fetching events' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const role = user.role.toLowerCase();
    if (role !== 'admin' && role !== 'organizer') {
      return forbiddenResponse('Admin or Organizer access required');
    }

    const formData = await req.formData();
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const category = formData.get('category') as string;
    const event_date = formData.get('event_date') as string;
    const location = formData.get('location') as string;
    const latitude = formData.get('latitude') as string;
    const longitude = formData.get('longitude') as string;
    const ticket_url = formData.get('ticket_url') as string;
    const file = formData.get('poster') as File | null;

    if (!title || !event_date || !location) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let posterUrl = null;
    if (file) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const filename = `poster-${uniqueSuffix}${file.name.substring(file.name.lastIndexOf('.'))}`;
      const path = join(process.cwd(), 'public', 'uploads', 'posters', filename);

      await writeFile(path, buffer);
      posterUrl = `/uploads/posters/${filename}`;
    }

    const event = await prisma.event.create({
      data: {
        organizerId: user.id,
        title,
        description: description || null,
        category: category || null,
        eventDate: new Date(event_date),
        location,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        posterUrl: posterUrl,
        ticketUrl: ticket_url || null
      }
    });

    await PulseEngine.updateEventStatus(event.id);

    const updatedEvent = await prisma.event.findUnique({
      where: { id: event.id }
    });

    if (!updatedEvent) throw new Error('Failed to fetch created event');

    const formattedEvent = {
      ...updatedEvent,
      status: updatedEvent.status.toLowerCase(),
      event_date: updatedEvent.eventDate,
      poster_url: updatedEvent.posterUrl,
      pulse_score: updatedEvent.pulseScore,
      total_views: updatedEvent.totalViews,
      total_likes: updatedEvent.totalLikes,
      total_shares: updatedEvent.totalShares,
      total_checkins: updatedEvent.totalCheckins
    };

    return NextResponse.json({
      message: 'Event created successfully',
      event: formattedEvent
    }, { status: 201 });

  } catch (error: any) {
    console.error('Error creating event:', error);
    return NextResponse.json({ error: 'Error creating event' }, { status: 500 });
  }
}
