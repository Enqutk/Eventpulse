const express = require('express');
const prisma = require('../config/database');
const { authenticateToken, requireOrganizer, requireAdminOrOrganizer } = require('../middleware/auth');

const router = express.Router();

// Get analytics for an event (Organizer or Admin only)
router.get('/event/:eventId', authenticateToken, requireAdminOrOrganizer, async (req, res) => {
  try {
    const { eventId } = req.params;

    // Verify event belongs to organizer (or allow admin to view any event)
    const whereClause = { id: parseInt(eventId) };
    if (req.user.role?.toLowerCase() !== 'admin') {
      whereClause.organizerId = req.user.id;
    }
    
    const event = await prisma.event.findFirst({
      where: whereClause
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found or access denied' });
    }

    // Get pulse history
    const pulseHistory = await prisma.pulseHistory.findMany({
      where: {
        eventId: parseInt(eventId)
      },
      orderBy: {
        recordedAt: 'desc'
      },
      take: 100,
      select: {
        pulseScore: true,
        recordedAt: true
      }
    });

    // Get top likers
    const topLikers = await prisma.eventLike.findMany({
      where: {
        eventId: parseInt(eventId)
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });

    // Get check-in list
    const checkins = await prisma.eventCheckin.findMany({
      where: {
        eventId: parseInt(eventId)
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        checkedInAt: 'desc'
      }
    });

    // Get share statistics
    const shareStatsRaw = await prisma.eventShare.groupBy({
      by: ['platform'],
      where: {
        eventId: parseInt(eventId)
      },
      _count: {
        platform: true
      }
    });

    const shareStats = shareStatsRaw.map(stat => ({
      platform: stat.platform || 'unknown',
      count: stat._count.platform
    }));

    res.json({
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
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Error fetching analytics' });
  }
});

// Get organizer's dashboard (all events) - Admin or Organizer
router.get('/dashboard', authenticateToken, requireAdminOrOrganizer, async (req, res) => {
  try {
    // Admin can see all events, organizers see only their events
    const whereClause = {};
    if (req.user.role?.toLowerCase() !== 'admin') {
      whereClause.organizerId = req.user.id;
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

    // Calculate totals
    const totals = events.reduce((acc, event) => {
      acc.totalEvents += 1;
      acc.totalViews += event.totalViews;
      acc.totalLikes += event.totalLikes;
      acc.totalShares += event.totalShares;
      acc.totalCheckins += event.totalCheckins;
      acc.avgPulseScore = (acc.avgPulseScore + event.pulseScore) / (acc.totalEvents || 1);
      return acc;
    }, {
      totalEvents: 0,
      totalViews: 0,
      totalLikes: 0,
      totalShares: 0,
      totalCheckins: 0,
      avgPulseScore: 0
    });

    // Transform events to match expected format
    const formattedEvents = events.map(event => ({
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

    res.json({
      totals,
      events: formattedEvents
    });
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    res.status(500).json({ error: 'Error fetching dashboard' });
  }
});

module.exports = router;
