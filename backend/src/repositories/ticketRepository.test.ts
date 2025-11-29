// Basic tests for ticket repository

import ticketRepository from './ticketRepository';
import userRepository from './userRepository';
import { TicketStatus, Priority } from '../models/ticket';
import { UserRole } from '../models/user';
import pool from '../db/connection';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { describe } from 'node:test';

// Check if database is available
let dbAvailable = false;

beforeAll(async () => {
  try {
    await pool.query('SELECT 1');
    dbAvailable = true;
  } catch (error) {
    console.warn('Database not available, skipping database-dependent tests');
    dbAvailable = false;
  }
});

describe('TicketRepository', () => {
  let testUserId: string;
  let testAdminId: string;

  beforeAll(async () => {
    if (!dbAvailable) return;

    // Create test users
    const testUser = await userRepository.createUser({
      email: `test-${Date.now()}@example.com`,
      passwordHash: 'hashedpassword',
      role: UserRole.USER
    });
    testUserId = testUser.id;

    const testAdmin = await userRepository.createUser({
      email: `admin-${Date.now()}@example.com`,
      passwordHash: 'hashedpassword',
      role: UserRole.ADMIN
    });
    testAdminId = testAdmin.id;
  });

  afterAll(async () => {
    if (!dbAvailable) return;

    // Clean up test data
    await pool.query('DELETE FROM tickets WHERE user_id = $1 OR user_id = $2', [testUserId, testAdminId]);
    await pool.query('DELETE FROM users WHERE id = $1 OR id = $2', [testUserId, testAdminId]);
    await pool.end();
  });

  describe('createTicket', () => {
    it('should create a ticket with default values', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const ticket = await ticketRepository.createTicket({
        userId: testUserId,
        title: 'Test Ticket',
        description: 'Test Description'
      });

      expect(ticket.id).toBeDefined();
      expect(ticket.userId).toBe(testUserId);
      expect(ticket.title).toBe('Test Ticket');
      expect(ticket.description).toBe('Test Description');
      expect(ticket.status).toBe(TicketStatus.OPEN);
      expect(ticket.priority).toBe(Priority.MEDIUM);
      expect(ticket.createdAt).toBeDefined();
      expect(ticket.updatedAt).toBeDefined();
    });

    it('should create a ticket with specified priority', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const ticket = await ticketRepository.createTicket({
        userId: testUserId,
        title: 'Urgent Ticket',
        description: 'Urgent Description',
        priority: Priority.URGENT
      });

      expect(ticket.priority).toBe(Priority.URGENT);
    });
  });

  describe('getTicketById', () => {
    it('should retrieve a ticket by ID', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const created = await ticketRepository.createTicket({
        userId: testUserId,
        title: 'Retrieve Test',
        description: 'Retrieve Description'
      });

      const retrieved = await ticketRepository.getTicketById(created.id);

      expect(retrieved).not.toBeNull();
      expect(retrieved?.id).toBe(created.id);
      expect(retrieved?.title).toBe('Retrieve Test');
    });

    it('should return null for non-existent ticket', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const retrieved = await ticketRepository.getTicketById('00000000-0000-0000-0000-000000000000');
      expect(retrieved).toBeNull();
    });
  });

  describe('getTicketsByUser', () => {
    it('should retrieve all tickets for a user', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      // Create multiple tickets
      await ticketRepository.createTicket({
        userId: testUserId,
        title: 'User Ticket 1',
        description: 'Description 1'
      });
      await ticketRepository.createTicket({
        userId: testUserId,
        title: 'User Ticket 2',
        description: 'Description 2'
      });

      const tickets = await ticketRepository.getTicketsByUser(testUserId);

      expect(tickets.length).toBeGreaterThanOrEqual(2);
      expect(tickets.every(t => t.userId === testUserId)).toBe(true);
    });

    it('should return tickets sorted by creation date descending', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const tickets = await ticketRepository.getTicketsByUser(testUserId);

      for (let i = 0; i < tickets.length - 1; i++) {
        expect(tickets[i].createdAt.getTime()).toBeGreaterThanOrEqual(
          tickets[i + 1].createdAt.getTime()
        );
      }
    });
  });

  describe('getAllTickets', () => {
    it('should retrieve all tickets from all users', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const allTickets = await ticketRepository.getAllTickets();

      expect(allTickets.length).toBeGreaterThan(0);
      
      // Should include tickets from different users
      const userIds = new Set(allTickets.map(t => t.userId));
      expect(userIds.size).toBeGreaterThan(0);
    });
  });

  describe('filterTickets', () => {
    it('should filter tickets by status', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const tickets = await ticketRepository.filterTickets({
        status: TicketStatus.OPEN
      });

      expect(tickets.every(t => t.status === TicketStatus.OPEN)).toBe(true);
    });

    it('should filter tickets by priority', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      await ticketRepository.createTicket({
        userId: testUserId,
        title: 'High Priority',
        description: 'High Priority Description',
        priority: Priority.HIGH
      });

      const tickets = await ticketRepository.filterTickets({
        priority: Priority.HIGH
      });

      expect(tickets.length).toBeGreaterThan(0);
      expect(tickets.every(t => t.priority === Priority.HIGH)).toBe(true);
    });

    it('should filter tickets by both status and priority', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const tickets = await ticketRepository.filterTickets({
        status: TicketStatus.OPEN,
        priority: Priority.MEDIUM
      });

      expect(tickets.every(t => 
        t.status === TicketStatus.OPEN && t.priority === Priority.MEDIUM
      )).toBe(true);
    });

    it('should filter tickets by user', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const tickets = await ticketRepository.filterTickets({
        userId: testUserId
      });

      expect(tickets.every(t => t.userId === testUserId)).toBe(true);
    });
  });

  describe('updateTicketStatus', () => {
    it('should update ticket status and record history', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const ticket = await ticketRepository.createTicket({
        userId: testUserId,
        title: 'Status Update Test',
        description: 'Status Update Description'
      });

      const updated = await ticketRepository.updateTicketStatus(
        ticket.id,
        TicketStatus.IN_PROGRESS,
        testAdminId
      );

      expect(updated).not.toBeNull();
      expect(updated?.status).toBe(TicketStatus.IN_PROGRESS);
      expect(updated?.statusHistory).toBeDefined();
      expect(updated?.statusHistory?.length).toBeGreaterThan(0);
      
      const lastChange = updated?.statusHistory?.[updated.statusHistory.length - 1];
      expect(lastChange?.status).toBe(TicketStatus.IN_PROGRESS);
      expect(lastChange?.changedBy).toBe(testAdminId);
    });

    it('should return null for non-existent ticket', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const updated = await ticketRepository.updateTicketStatus(
        '00000000-0000-0000-0000-000000000000',
        TicketStatus.CLOSED,
        testAdminId
      );

      expect(updated).toBeNull();
    });
  });

  describe('getStatusHistory', () => {
    it('should retrieve status history for a ticket', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      const ticket = await ticketRepository.createTicket({
        userId: testUserId,
        title: 'History Test',
        description: 'History Description'
      });

      await ticketRepository.updateTicketStatus(ticket.id, TicketStatus.IN_PROGRESS, testAdminId);
      await ticketRepository.updateTicketStatus(ticket.id, TicketStatus.RESOLVED, testAdminId);

      const history = await ticketRepository.getStatusHistory(ticket.id);

      expect(history.length).toBe(2);
      expect(history[0].status).toBe(TicketStatus.IN_PROGRESS);
      expect(history[1].status).toBe(TicketStatus.RESOLVED);
    });
  });
});
