const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const prisma = require('../config/database');

// Get all comments for an event
router.get('/events/:eventId/comments', async (req, res) => {
  try {
    const { eventId } = req.params;

    const comments = await prisma.eventComment.findMany({
      where: { eventId: parseInt(eventId) },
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

    // Transform to match expected format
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

    res.json({ comments: formattedComments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ error: 'Error fetching comments' });
  }
});

// Create a new comment
router.post('/events/:eventId/comments', authenticateToken, [
  body('content').trim().isLength({ min: 1 }).withMessage('Comment content is required'),
  body('content').trim().isLength({ max: 1000 }).withMessage('Comment must be less than 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { eventId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    // Check if event exists
    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const comment = await prisma.eventComment.create({
      data: {
        eventId: parseInt(eventId),
        userId: userId,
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

    // Transform to match expected format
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

    res.status(201).json({ comment: formattedComment });
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: 'Error creating comment' });
  }
});

// Delete a comment (only by comment owner, event organizer, or admin)
router.delete('/comments/:commentId', authenticateToken, async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role?.toLowerCase();

    // Get comment with event and user info
    const comment = await prisma.eventComment.findUnique({
      where: { id: parseInt(commentId) },
      include: {
        event: {
          select: {
            organizerId: true
          }
        }
      }
    });

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    // Check permissions: comment owner, event organizer, or admin
    const canDelete = 
      comment.userId === userId ||
      comment.event.organizerId === userId ||
      userRole === 'admin';

    if (!canDelete) {
      return res.status(403).json({ error: 'You do not have permission to delete this comment' });
    }

    await prisma.eventComment.delete({
      where: { id: parseInt(commentId) }
    });

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({ error: 'Error deleting comment' });
  }
});

module.exports = router;

