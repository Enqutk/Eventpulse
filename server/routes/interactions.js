const express = require('express');
const prisma = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const PulseEngine = require('../utils/pulseEngine');

const router = express.Router();

// View event (track view)
router.post('/:eventId/view', async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user?.id || null;
    const ipAddress = req.ip || req.connection.remoteAddress;

    // Check if already viewed (for unique views)
    if (userId) {
      const existing = await prisma.eventView.findFirst({
        where: {
          eventId: parseInt(eventId),
          userId: userId
        }
      });

      if (!existing) {
        await prisma.eventView.create({
          data: {
            eventId: parseInt(eventId),
            userId: userId,
            ipAddress: ipAddress
          }
        });

        // Update total views
        await prisma.event.update({
          where: { id: parseInt(eventId) },
          data: {
            totalViews: {
              increment: 1
            }
          }
        });

        // Update pulse score
        const io = req.app.get('io');
        await PulseEngine.updatePulseScore(eventId, io);
      }
    } else {
      // Anonymous view by IP
      const existing = await prisma.eventView.findFirst({
        where: {
          eventId: parseInt(eventId),
          ipAddress: ipAddress,
          userId: null
        }
      });

      if (!existing) {
        await prisma.eventView.create({
          data: {
            eventId: parseInt(eventId),
            ipAddress: ipAddress
          }
        });

        await prisma.event.update({
          where: { id: parseInt(eventId) },
          data: {
            totalViews: {
              increment: 1
            }
          }
        });

        const io = req.app.get('io');
        await PulseEngine.updatePulseScore(eventId, io);
      }
    }

    res.json({ message: 'View recorded' });
  } catch (error) {
    console.error('Error recording view:', error);
    res.status(500).json({ error: 'Error recording view' });
  }
});

// Like/Unlike event
router.post('/:eventId/like', authenticateToken, async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    // Check if already liked
    const existing = await prisma.eventLike.findUnique({
      where: {
        eventId_userId: {
          eventId: parseInt(eventId),
          userId: userId
        }
      }
    });

    if (existing) {
      // Unlike
      await prisma.eventLike.delete({
        where: {
          eventId_userId: {
            eventId: parseInt(eventId),
            userId: userId
          }
        }
      });

      await prisma.event.update({
        where: { id: parseInt(eventId) },
        data: {
          totalLikes: {
            decrement: 1
          }
        }
      });

      const io = req.app.get('io');
      await PulseEngine.updatePulseScore(eventId, io);

      res.json({ message: 'Event unliked', liked: false });
    } else {
      // Like
      await prisma.eventLike.create({
        data: {
          eventId: parseInt(eventId),
          userId: userId
        }
      });

      await prisma.event.update({
        where: { id: parseInt(eventId) },
        data: {
          totalLikes: {
            increment: 1
          }
        }
      });

      const io = req.app.get('io');
      await PulseEngine.updatePulseScore(eventId, io);

      res.json({ message: 'Event liked', liked: true });
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ error: 'Error toggling like' });
  }
});

// Check if user liked event
router.get('/:eventId/like-status', authenticateToken, async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    const like = await prisma.eventLike.findUnique({
      where: {
        eventId_userId: {
          eventId: parseInt(eventId),
          userId: userId
        }
      }
    });

    res.json({ liked: !!like });
  } catch (error) {
    console.error('Error checking like status:', error);
    res.status(500).json({ error: 'Error checking like status' });
  }
});

// Share event
router.post('/:eventId/share', authenticateToken, async (req, res) => {
  try {
    const { eventId } = req.params;
    const { platform } = req.body;
    const userId = req.user.id;

    await prisma.eventShare.create({
      data: {
        eventId: parseInt(eventId),
        userId: userId,
        platform: platform || 'unknown'
      }
    });

    await prisma.event.update({
      where: { id: parseInt(eventId) },
      data: {
        totalShares: {
          increment: 1
        }
      }
    });

    const io = req.app.get('io');
    await PulseEngine.updatePulseScore(eventId, io);

    res.json({ message: 'Share recorded' });
  } catch (error) {
    console.error('Error recording share:', error);
    res.status(500).json({ error: 'Error recording share' });
  }
});

// Check-in to event
router.post('/:eventId/checkin', authenticateToken, async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    // Check if event exists and is live
    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) },
      select: {
        status: true,
        eventDate: true
      }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const now = new Date();
    const eventDate = new Date(event.eventDate);

    // Check if event is live (within event time window)
    if (event.status !== 'LIVE' && now < eventDate) {
      return res.status(400).json({ error: 'Event has not started yet' });
    }

    if (event.status === 'ENDED') {
      return res.status(400).json({ error: 'Event has ended' });
    }

    // Check if already checked in
    const existing = await prisma.eventCheckin.findUnique({
      where: {
        eventId_userId: {
          eventId: parseInt(eventId),
          userId: userId
        }
      }
    });

    if (existing) {
      return res.status(400).json({ error: 'Already checked in' });
    }

    // Record check-in
    await prisma.eventCheckin.create({
      data: {
        eventId: parseInt(eventId),
        userId: userId
      }
    });

    await prisma.event.update({
      where: { id: parseInt(eventId) },
      data: {
        totalCheckins: {
          increment: 1
        }
      }
    });

    // Update pulse score
    const io = req.app.get('io');
    await PulseEngine.updatePulseScore(eventId, io);

    res.json({ message: 'Check-in successful' });
  } catch (error) {
    console.error('Error recording check-in:', error);
    res.status(500).json({ error: 'Error recording check-in' });
  }
});

// Get user's interaction status for an event
router.get('/:eventId/status', authenticateToken, async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    const [like, checkin] = await Promise.all([
      prisma.eventLike.findUnique({
        where: {
          eventId_userId: {
            eventId: parseInt(eventId),
            userId: userId
          }
        }
      }),
      prisma.eventCheckin.findUnique({
        where: {
          eventId_userId: {
            eventId: parseInt(eventId),
            userId: userId
          }
        }
      })
    ]);

    res.json({
      liked: !!like,
      checkedIn: !!checkin
    });
  } catch (error) {
    console.error('Error fetching interaction status:', error);
    res.status(500).json({ error: 'Error fetching interaction status' });
  }
});

module.exports = router;
