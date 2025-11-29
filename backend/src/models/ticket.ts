// Ticket model types and interfaces

export enum TicketStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in-progress',
  RESOLVED = 'resolved',
  CLOSED = 'closed'
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export interface StatusChange {
  id: string;
  ticketId: string;
  status: TicketStatus;
  changedBy: string;       // User ID of admin
  changedAt: Date;
}

export interface Ticket {
  id: string;              // UUID
  userId: string;          // Foreign key to User
  title: string;           // Required, non-empty
  description: string;     // Required, non-empty
  status: TicketStatus;    // Current ticket status
  priority: Priority;      // Ticket priority level
  createdAt: Date;
  updatedAt: Date;
  statusHistory?: StatusChange[];
}

export interface CreateTicketData {
  userId: string;
  title: string;
  description: string;
  priority?: Priority;
}

export interface TicketFilters {
  status?: TicketStatus;
  priority?: Priority;
  userId?: string;
}
