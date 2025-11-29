// Ticket Service
// Handles ticket creation, retrieval, updates, and statistics

import { 
  Ticket, 
  TicketStatus, 
  Priority, 
  CreateTicketData, 
  TicketFilters 
} from '../models/ticket';
import ticketRepository from '../repositories/ticketRepository';

export interface TicketStatistics {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
}

export class TicketService {
  /**
   * Create a new ticket with validation
   * Validates title and description are non-empty
   */
  async createTicket(data: CreateTicketData): Promise<Ticket> {
    // Validate required fields
    if (!data.title || data.title.trim().length === 0) {
      throw new Error('Title is required and cannot be empty');
    }

    if (!data.description || data.description.trim().length === 0) {
      throw new Error('Description is required and cannot be empty');
    }

    if (!data.userId || data.userId.trim().length === 0) {
      throw new Error('User ID is required');
    }

    // Validate priority if provided
    if (data.priority && !Object.values(Priority).includes(data.priority)) {
      throw new Error('Invalid priority value');
    }

    // Create the ticket
    const ticket = await ticketRepository.createTicket(data);
    return ticket;
  }

  /**
   * Get a ticket by ID
   */
  async getTicketById(id: string): Promise<Ticket | null> {
    if (!id || id.trim().length === 0) {
      throw new Error('Ticket ID is required');
    }

    return await ticketRepository.getTicketById(id);
  }

  /**
   * Get all tickets for a specific user
   * Results are sorted by creation date descending (newest first)
   */
  async getTicketsByUser(userId: string): Promise<Ticket[]> {
    if (!userId || userId.trim().length === 0) {
      throw new Error('User ID is required');
    }

    return await ticketRepository.getTicketsByUser(userId);
  }

  /**
   * Get all tickets (admin function)
   * Results are sorted by creation date descending
   */
  async getAllTickets(): Promise<Ticket[]> {
    return await ticketRepository.getAllTickets();
  }

  /**
   * Update ticket status with history tracking
   * Only valid status values are accepted
   */
  async updateTicketStatus(
    ticketId: string, 
    status: TicketStatus, 
    adminId: string
  ): Promise<Ticket> {
    // Validate inputs
    if (!ticketId || ticketId.trim().length === 0) {
      throw new Error('Ticket ID is required');
    }

    if (!adminId || adminId.trim().length === 0) {
      throw new Error('Admin ID is required');
    }

    // Validate status value
    if (!Object.values(TicketStatus).includes(status)) {
      throw new Error('Invalid status value');
    }

    // Check if ticket exists
    const existingTicket = await ticketRepository.getTicketById(ticketId);
    if (!existingTicket) {
      throw new Error('Ticket not found');
    }

    // Update the status
    const updatedTicket = await ticketRepository.updateTicketStatus(ticketId, status, adminId);
    
    if (!updatedTicket) {
      throw new Error('Failed to update ticket status');
    }

    return updatedTicket;
  }

  /**
   * Filter tickets by status and/or priority
   */
  async filterTickets(filters: TicketFilters): Promise<Ticket[]> {
    // Validate filter values if provided
    if (filters.status && !Object.values(TicketStatus).includes(filters.status)) {
      throw new Error('Invalid status filter value');
    }

    if (filters.priority && !Object.values(Priority).includes(filters.priority)) {
      throw new Error('Invalid priority filter value');
    }

    return await ticketRepository.filterTickets(filters);
  }

  /**
   * Get ticket statistics grouped by status
   * Returns counts for each status and total count
   */
  async getTicketStatistics(): Promise<TicketStatistics> {
    const allTickets = await ticketRepository.getAllTickets();

    const stats: TicketStatistics = {
      total: allTickets.length,
      open: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0
    };

    // Count tickets by status
    for (const ticket of allTickets) {
      switch (ticket.status) {
        case TicketStatus.OPEN:
          stats.open++;
          break;
        case TicketStatus.IN_PROGRESS:
          stats.inProgress++;
          break;
        case TicketStatus.RESOLVED:
          stats.resolved++;
          break;
        case TicketStatus.CLOSED:
          stats.closed++;
          break;
      }
    }

    return stats;
  }
}

export default new TicketService();
