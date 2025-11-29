// Ticket repository for database operations

import pool from '../db/connection';
import { 
  Ticket, 
  TicketStatus, 
  Priority, 
  CreateTicketData, 
  TicketFilters,
  StatusChange 
} from '../models/ticket';

export class TicketRepository {
  /**
   * Create a new ticket in the database
   */
  async createTicket(data: CreateTicketData): Promise<Ticket> {
    const priority = data.priority || Priority.MEDIUM;
    const status = TicketStatus.OPEN;
    
    const query = `
      INSERT INTO tickets (user_id, title, description, status, priority)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING 
        id, 
        user_id as "userId", 
        title, 
        description, 
        status, 
        priority, 
        created_at as "createdAt", 
        updated_at as "updatedAt"
    `;
    
    const result = await pool.query(query, [
      data.userId,
      data.title,
      data.description,
      status,
      priority
    ]);
    
    return result.rows[0];
  }

  /**
   * Get a ticket by ID
   */
  async getTicketById(id: string): Promise<Ticket | null> {
    const query = `
      SELECT 
        id, 
        user_id as "userId", 
        title, 
        description, 
        status, 
        priority, 
        created_at as "createdAt", 
        updated_at as "updatedAt"
      FROM tickets
      WHERE id = $1
    `;
    
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const ticket = result.rows[0];
    
    // Fetch status history
    ticket.statusHistory = await this.getStatusHistory(id);
    
    return ticket;
  }

  /**
   * Get all tickets for a specific user
   */
  async getTicketsByUser(userId: string): Promise<Ticket[]> {
    const query = `
      SELECT 
        id, 
        user_id as "userId", 
        title, 
        description, 
        status, 
        priority, 
        created_at as "createdAt", 
        updated_at as "updatedAt"
      FROM tickets
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Get all tickets (admin function)
   */
  async getAllTickets(): Promise<Ticket[]> {
    const query = `
      SELECT 
        id, 
        user_id as "userId", 
        title, 
        description, 
        status, 
        priority, 
        created_at as "createdAt", 
        updated_at as "updatedAt"
      FROM tickets
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query(query);
    return result.rows;
  }

  /**
   * Filter tickets by status and/or priority
   */
  async filterTickets(filters: TicketFilters): Promise<Ticket[]> {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (filters.userId !== undefined) {
      conditions.push(`user_id = $${paramCount++}`);
      values.push(filters.userId);
    }

    if (filters.status !== undefined) {
      conditions.push(`status = $${paramCount++}`);
      values.push(filters.status);
    }

    if (filters.priority !== undefined) {
      conditions.push(`priority = $${paramCount++}`);
      values.push(filters.priority);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT 
        id, 
        user_id as "userId", 
        title, 
        description, 
        status, 
        priority, 
        created_at as "createdAt", 
        updated_at as "updatedAt"
      FROM tickets
      ${whereClause}
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query(query, values);
    return result.rows;
  }

  /**
   * Update ticket status
   */
  async updateTicketStatus(
    ticketId: string, 
    status: TicketStatus, 
    adminId: string
  ): Promise<Ticket | null> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Update the ticket status
      const updateQuery = `
        UPDATE tickets
        SET status = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING 
          id, 
          user_id as "userId", 
          title, 
          description, 
          status, 
          priority, 
          created_at as "createdAt", 
          updated_at as "updatedAt"
      `;
      
      const updateResult = await client.query(updateQuery, [status, ticketId]);
      
      if (updateResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }
      
      // Record the status change in history
      const historyQuery = `
        INSERT INTO status_history (ticket_id, status, changed_by)
        VALUES ($1, $2, $3)
      `;
      
      await client.query(historyQuery, [ticketId, status, adminId]);
      
      await client.query('COMMIT');
      
      const ticket = updateResult.rows[0];
      ticket.statusHistory = await this.getStatusHistory(ticketId);
      
      return ticket;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get status history for a ticket
   */
  async getStatusHistory(ticketId: string): Promise<StatusChange[]> {
    const query = `
      SELECT 
        id,
        ticket_id as "ticketId",
        status,
        changed_by as "changedBy",
        changed_at as "changedAt"
      FROM status_history
      WHERE ticket_id = $1
      ORDER BY changed_at ASC
    `;
    
    const result = await pool.query(query, [ticketId]);
    return result.rows;
  }

  /**
   * Delete a ticket
   */
  async deleteTicket(id: string): Promise<boolean> {
    const query = 'DELETE FROM tickets WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }
}

export default new TicketRepository();
