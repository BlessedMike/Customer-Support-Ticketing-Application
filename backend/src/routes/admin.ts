// Admin Routes
// Handles admin-only operations: view all tickets, filter tickets, update status, and view statistics

import { Router, Request, Response } from 'express';
import ticketService from '../services/ticketService';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { TicketStatus, Priority } from '../models/ticket';

const router = Router();

// All admin routes require authentication and admin role
router.use(requireAuth);
router.use(requireAdmin);

/**
 * GET /api/admin/tickets
 * Get all tickets with optional filtering by status and priority
 * Requires admin authentication
 */
router.get('/tickets', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, priority } = req.query;

    // Validate status if provided
    if (status && !Object.values(TicketStatus).includes(status as TicketStatus)) {
      res.status(400).json({
        error: {
          code: 'INVALID_STATUS',
          message: 'Invalid status value. Must be one of: open, in-progress, resolved, closed'
        }
      });
      return;
    }

    // Validate priority if provided
    if (priority && !Object.values(Priority).includes(priority as Priority)) {
      res.status(400).json({
        error: {
          code: 'INVALID_PRIORITY',
          message: 'Invalid priority value. Must be one of: low, medium, high, urgent'
        }
      });
      return;
    }

    // Get tickets with optional filters
    let tickets;
    if (status || priority) {
      tickets = await ticketService.filterTickets({
        status: status as TicketStatus,
        priority: priority as Priority
      });
    } else {
      tickets = await ticketService.getAllTickets();
    }

    res.status(200).json(tickets);
  } catch (error) {
    console.error('Error fetching admin tickets:', error);
    res.status(500).json({
      error: {
        code: 'FETCH_TICKETS_FAILED',
        message: 'Failed to fetch tickets'
      }
    });
  }
});

/**
 * GET /api/admin/dashboard/stats
 * Get ticket statistics grouped by status
 * Requires admin authentication
 */
router.get('/dashboard/stats', async (req: Request, res: Response): Promise<void> => {
  try {
    const stats = await ticketService.getTicketStatistics();
    res.status(200).json(stats);
  } catch (error) {
    console.error('Error fetching ticket statistics:', error);
    res.status(500).json({
      error: {
        code: 'FETCH_STATS_FAILED',
        message: 'Failed to fetch ticket statistics'
      }
    });
  }
});

export default router;
