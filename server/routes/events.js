const express = require('express');
const { body, validationResult, query } = require('express-validator');
const multer = require('multer');
const path = require('path');
const prisma = require('../config/database');
const { authenticateToken, requireOrganizer, requireAdminOrOrganizer } = require('../middleware/auth');
const PulseEngine = require('../utils/pulseEngine');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../uploads/posters/');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'poster-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get all events with filters
router.get('/', [
  query('status').optional().isIn(['upcoming', 'live', 'ended']),
  query('category').optional().isString(),
  query('sort').optional().isIn(['trending', 'upcoming', 'nearby']),
  query('search').optional().isString(),
  query('lat').optional().isFloat(),
  query('lng').optional().isFloat(),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const { status, category, sort = 'trending', search, lat, lng, limit = 20 } = req.query;

    // Update event statuses before querying
    await PulseEngine.batchUpdateEventStatuses();

    // Build where clause
    const where = {};
    if (status) {
      where.status = status.toUpperCase();
    }
    if (category) {
      where.category = category;
    }
    if (search) {
      // MySQL doesn't support case-insensitive mode, so we'll use contains
      // For case-insensitive search in MySQL, we can use raw query or handle it differently
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } }
      ];
    }

    // Build orderBy clause
    let orderBy = {};
    if (sort === 'trending') {
      orderBy = [
        { pulseScore: 'desc' },
        { totalViews: 'desc' }
      ];
    } else if (sort === 'upcoming') {
      orderBy = { eventDate: 'asc' };
    } else if (sort === 'nearby' && lat && lng) {
      // For nearby, we'll use a simple approach - sort by created_at for now
      // In production, you'd want to use raw SQL for geospatial queries
      orderBy = { createdAt: 'desc' };
    } else {
      orderBy = { createdAt: 'desc' };
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        organizer: {
          select: {
            name: true
          }
        }
      },
      orderBy,
      take: parseInt(limit)
    });

    // Transform to match expected format
    const formattedEvents = events.map(event => ({
      ...event,
      organizer_id: event.organizerId,
      organizer_name: event.organizer.name,
      status: event.status.toLowerCase(),
      event_date: event.eventDate,
      poster_url: event.posterUrl,
      ticket_url: event.ticketUrl,
      pulse_score: event.pulseScore,
      total_views: event.totalViews,
      total_likes: event.totalLikes,
      total_shares: event.totalShares,
      total_checkins: event.totalCheckins,
      created_at: event.createdAt,
      updated_at: event.updatedAt
    }));

    res.json({ events: formattedEvents });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Error fetching events' });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Update event status
    await PulseEngine.updateEventStatus(id);

    const event = await prisma.event.findUnique({
      where: { id: parseInt(id) },
      include: {
        organizer: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Transform to match expected format
    const formattedEvent = {
      ...event,
      organizer_id: event.organizerId,
      organizer_name: event.organizer.name,
      organizer_email: event.organizer.email,
      status: event.status.toLowerCase(),
      event_date: event.eventDate,
      poster_url: event.posterUrl,
      ticket_url: event.ticketUrl,
      pulse_score: event.pulseScore,
      total_views: event.totalViews,
      total_likes: event.totalLikes,
      total_shares: event.totalShares,
      total_checkins: event.totalCheckins,
      created_at: event.createdAt,
      updated_at: event.updatedAt
    };

    res.json({ event: formattedEvent });
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Error fetching event' });
  }
});

// Create event (Organizer or Admin only)
router.post('/', authenticateToken, requireAdminOrOrganizer, upload.single('poster'), [
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').optional().isString(),
  body('category').optional().isString(),
  body('event_date').isISO8601().withMessage('Valid event date required'),
  body('location').trim().isLength({ min: 3 }).withMessage('Location required'),
  body('latitude').optional().isFloat(),
  body('longitude').optional().isFloat(),
  body('ticket_url').optional().isURL().withMessage('Ticket URL must be a valid URL')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      category,
      event_date,
      location,
      latitude,
      longitude,
      ticket_url
    } = req.body;

    const posterUrl = req.file ? `/uploads/posters/${req.file.filename}` : null;

    const event = await prisma.event.create({
      data: {
        organizerId: req.user.id,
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

    // Update event status
    await PulseEngine.updateEventStatus(event.id);

    // Fetch updated event
    const updatedEvent = await prisma.event.findUnique({
      where: { id: event.id }
    });

    // Transform to match expected format
    const formattedEvent = {
      ...updatedEvent,
      status: updatedEvent.status.toLowerCase(),
      event_date: updatedEvent.eventDate,
      poster_url: updatedEvent.posterUrl,
      pulse_score: updatedEvent.pulseScore,
      total_views: updatedEvent.totalViews,
      total_likes: updatedEvent.totalLikes,
      total_shares: updatedEvent.totalShares,
      total_checkins: updatedEvent.totalCheckins,
      created_at: updatedEvent.createdAt,
      updated_at: updatedEvent.updatedAt
    };

    res.status(201).json({
      message: 'Event created successfully',
      event: formattedEvent
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Error creating event' });
  }
});

// Update event (Organizer or Admin only)
router.put('/:id', authenticateToken, requireAdminOrOrganizer, upload.single('poster'), [
  body('title').optional().trim().isLength({ min: 3 }),
  body('description').optional().isString(),
  body('category').optional().isString(),
  body('event_date').optional().isISO8601(),
  body('location').optional().trim().isLength({ min: 3 }),
  body('ticket_url').optional().isURL().withMessage('Ticket URL must be a valid URL')
], async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists and belongs to organizer (or allow admin to edit any event)
    const whereClause = { id: parseInt(id) };
    if (req.user.role?.toLowerCase() !== 'admin') {
      whereClause.organizerId = req.user.id;
    }

    const existingEvent = await prisma.event.findFirst({
      where: whereClause
    });

    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found or access denied' });
    }

    // Build update data
    const updateData = {};
    const allowedFields = ['title', 'description', 'category', 'location', 'latitude', 'longitude'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'latitude' || field === 'longitude') {
          updateData[field] = parseFloat(req.body[field]);
        } else {
          updateData[field] = req.body[field];
        }
      }
    });

    if (req.body.event_date) {
      updateData.eventDate = new Date(req.body.event_date);
    }

    if (req.body.ticket_url !== undefined) {
      updateData.ticketUrl = req.body.ticket_url || null;
    }

    if (req.file) {
      updateData.posterUrl = `/uploads/posters/${req.file.filename}`;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    const updatedEvent = await prisma.event.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    // Update event status
    await PulseEngine.updateEventStatus(id);

    // Fetch updated event
    const finalEvent = await prisma.event.findUnique({
      where: { id: parseInt(id) }
    });

    // Transform to match expected format
    const formattedEvent = {
      ...finalEvent,
      status: finalEvent.status.toLowerCase(),
      event_date: finalEvent.eventDate,
      poster_url: finalEvent.posterUrl,
      pulse_score: finalEvent.pulseScore,
      total_views: finalEvent.totalViews,
      total_likes: finalEvent.totalLikes,
      total_shares: finalEvent.totalShares,
      total_checkins: finalEvent.totalCheckins,
      created_at: finalEvent.createdAt,
      updated_at: finalEvent.updatedAt
    };

    res.json({
      message: 'Event updated successfully',
      event: formattedEvent
    });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Error updating event' });
  }
});

// Delete event (Organizer or Admin only)
router.delete('/:id', authenticateToken, requireAdminOrOrganizer, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists and belongs to organizer (or allow admin to delete any event)
    const whereClause = { id: parseInt(id) };
    if (req.user.role?.toLowerCase() !== 'admin') {
      whereClause.organizerId = req.user.id;
    }

    const event = await prisma.event.findFirst({
      where: whereClause
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found or access denied' });
    }

    await prisma.event.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Error deleting event' });
  }
});

module.exports = router;
