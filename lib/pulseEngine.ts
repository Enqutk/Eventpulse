import prisma from './prisma';

/**
 * Pulse Score Calculation Engine
 * Formula: (Views × 1) + (Likes × 3) + (Shares × 4) + (Check-ins × 5)
 */
export class PulseEngine {
  /**
   * Calculate pulse score for an event
   */
  static async calculatePulseScore(eventId: number) {
    try {
      const event = await prisma.event.findUnique({
        where: { id: eventId },
        select: {
          totalViews: true,
          totalLikes: true,
          totalShares: true,
          totalCheckins: true
        }
      });

      if (!event) {
        throw new Error('Event not found');
      }

      // Pulse Score Formula
      const pulseScore =
        (event.totalViews * 1) +
        (event.totalLikes * 3) +
        (event.totalShares * 4) +
        (event.totalCheckins * 5);

      return pulseScore;
    } catch (error) {
      console.error('Error calculating pulse score:', error);
      throw error;
    }
  }

  /**
   * Update pulse score for an event and emit real-time update
   */
  static async updatePulseScore(eventId: number, io: any = null) {
    try {
      const pulseScore = await this.calculatePulseScore(eventId);

      // Update event pulse score
      await prisma.event.update({
        where: { id: eventId },
        data: { pulseScore }
      });

      // Record in pulse history
      await prisma.pulseHistory.create({
        data: {
          eventId: eventId,
          pulseScore
        }
      });

      // Emit real-time update via Socket.io
      const socketServer = io || (globalThis as any).io;
      if (socketServer) {
        socketServer.to(`event-${eventId}`).emit('pulse-update', {
          eventId: eventId,
          pulseScore,
          timestamp: new Date()
        });
      }

      return pulseScore;
    } catch (error) {
      console.error('Error updating pulse score:', error);
      throw error;
    }
  }

  /**
   * Update event status based on current time
   */
  static async updateEventStatus(eventId: number) {
    try {
      const event = await prisma.event.findUnique({
        where: { id: eventId },
        select: {
          eventDate: true,
          status: true
        }
      });

      if (!event) return null;

      const now = new Date();
      const eventDate = new Date(event.eventDate);
      const eventEndTime = new Date(eventDate.getTime() + (2 * 60 * 60 * 1000)); // Assume 2 hour event duration

      let newStatus = event.status;

      if (now < eventDate) {
        newStatus = 'UPCOMING';
      } else if (now >= eventDate && now <= eventEndTime) {
        newStatus = 'LIVE';
      } else {
        newStatus = 'ENDED';
      }

      if (newStatus !== event.status) {
        await prisma.event.update({
          where: { id: eventId },
          data: { status: newStatus as any }
        });
      }

      return newStatus;
    } catch (error) {
      console.error('Error updating event status:', error);
      throw error;
    }
  }

  /**
   * Batch update all event statuses (run periodically)
   */
  static async batchUpdateEventStatuses() {
    try {
      const events = await prisma.event.findMany({
        where: {
          status: {
            not: 'ENDED' as any
          }
        },
        select: {
          id: true
        }
      });

      for (const event of events) {
        await this.updateEventStatus(event.id);
      }
    } catch (error) {
      console.error('Error batch updating event statuses:', error);
    }
  }
}
