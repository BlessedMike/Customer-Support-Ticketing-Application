// Ticket Routes
// Handles user ticket operations: create, list, and view

import { Router, Request, Response } from 'express';
import ticketService from '../services/ticketService';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { Priority, TicketStatus } from '../models/ticket';

const router = Router();

// All ticket routes require authentication
router.use(requireAuth);

/**
 * POST /api/tickets
 * Create a new ticket
 * Requires authentication
 */
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, priority } = req.body;
    const userId = req.user!.id; // User is guaranteed by requireAuth middleware

    // Validate required fields
    if (!title || !description) {
      res.status(400).json({
        error: {
          code: 'MISSING_FIELDS',
          message: 'Title and description are required',
          details: {
            title: !title ? 'Title is required' : undefined,
            description: !description ? 'Description is required' : undefined
          }
        }
      });
      return;
    }

    // Validate priority if provided
    if (priority && !Object.values(Priority).includes(priority)) {
      res.status(400).json({
        error: {
          code: 'INVALID_PRIORITY',
          message: 'Invalid priority value. Must be one of: low, medium, high, urgent'
        }
      });
      return;
    }

    // Create the ticket
    const ticket = await ticketService.createTicket({
      userId,
      title,
      description,
      priority
    });

    res.status(201).json(ticket);
  } catch (error) {
    // Handle specific errors
    if (error instanceof Error) {
      if (error.message.includes('required') || error.message.includes('empty')) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message
          }
        });
        return;
      }

      if (error.message.includes('Invalid priority')) {
        res.status(400).json({
          error: {
            code: 'INVALID_PRIORITY',
            message: error.message
          }
        });
        return;
      }
    }

    // Generic error
    console.error('Error creating ticket:', error);
    res.status(500).json({
      error: {
        code: 'TICKET_CREATION_FAILED',
        message: 'Failed to create ticket'
      }
    });
  }
});

/**
 * GET /api/tickets
 * Get all tickets for the authenticated user
 * Returns tickets sorted by creation date descending (newest first)
 * Requires authentication
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id; // User is guaranteed by requireAuth middleware

    // Get user's tickets
    const tickets = await ticketService.getTicketsByUser(userId);

    res.status(200).json(tickets);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({
      error: {
        code: 'FETCH_TICKETS_FAILED',
        message: 'Failed to fetch tickets'
      }
    });
  }
});

/**
 * GET /api/tickets/:id
 * Get a specific ticket by ID
 * Requires authentication and ownership verification
 * Users can only access their own tickets
 */
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const ticketId = req.params.id;
    const userId = req.user!.id; // User is guaranteed by requireAuth middleware

    // Get the ticket
    const ticket = await ticketService.getTicketById(ticketId);

    // Check if ticket exists
    if (!ticket) {
      res.status(404).json({
        error: {
          code: 'TICKET_NOT_FOUND',
          message: 'Ticket not found'
        }
      });
      return;
    }

    // Verify ownership - users can only access their own tickets
    // (Admins will have separate endpoints)
    if (ticket.userId !== userId) {
      res.status(403).json({
        error: {
          code: 'ACCESS_DENIED',
          message: 'You do not have permission to access this ticket'
        }
      });
      return;
    }

    res.status(200).json(ticket);
  } catch (error) {
    console.error('Error fetching ticket:', error);
    res.status(500).json({
      error: {
        code: 'FETCH_TICKET_FAILED',
        message: 'Failed to fetch ticket'
      }
    });
  }
});

/**
 * PATCH /api/tickets/:id/status
 * Update ticket status (admin only)
 * Requires admin authentication
 */
router.patch('/:id/status', requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const ticketId = req.params.id;
    const { status } = req.body;
    const adminId = req.user!.id; // User is guaranteed by requireAuth middleware

    // Validate status is provided
    if (!status) {
      res.status(400).json({
        error: {
          code: 'MISSING_STATUS',
          message: 'Status is required'
        }
      });
      return;
    }

    // Validate status value
    if (!Object.values(TicketStatus).includes(status)) {
      res.status(400).json({
        error: {
          code: 'INVALID_STATUS',
          message: 'Invalid status value. Must be one of: open, in-progress, resolved, closed'
        }
      });
      return;
    }

    // Update the ticket status
    const updatedTicket = await ticketService.updateTicketStatus(ticketId, status, adminId);

    res.status(200).json(updatedTicket);
  } catch (error) {
    // Handle specific errors
    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        res.status(404).json({
          error: {
            code: 'TICKET_NOT_FOUND',
            message: 'Ticket not found'
          }
        });
        return;
      }

      if (error.message.includes('Invalid status')) {
        res.status(400).json({
          error: {
            code: 'INVALID_STATUS',
            message: error.message
          }
        });
        return;
      }
    }

    console.error('Error updating ticket status:', error);
    res.status(500).json({
      error: {
        code: 'UPDATE_STATUS_FAILED',
        message: 'Failed to update ticket status'
      }
    });
  }
});

export default router;
