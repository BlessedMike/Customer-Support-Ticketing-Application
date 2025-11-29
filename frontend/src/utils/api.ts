import axiosInstance from './axios';

// Types
export interface User {
  id: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Ticket {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  updatedAt: string;
}

export interface TicketWithOwner extends Ticket {
  owner: User;
}

export interface TicketStatistics {
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
  total: number;
}

// Authentication API
export const login = async (email: string, password: string) => {
  const response = await axiosInstance.post('/auth/login', { email, password });
  return response.data;
};

export const register = async (email: string, password: string) => {
  const response = await axiosInstance.post('/auth/register', { email, password });
  return response.data;
};

export const logout = async () => {
  try {
    await axiosInstance.post('/auth/logout');
  } catch (error) {
    console.error('Logout error:', error);
  }
};

// Ticket API
export const createTicket = async (
  title: string,
  description: string,
  priority?: 'low' | 'medium' | 'high' | 'urgent'
) => {
  const response = await axiosInstance.post('/tickets', { title, description, priority });
  return response.data;
};

export const getUserTickets = async (): Promise<Ticket[]> => {
  const response = await axiosInstance.get('/tickets');
  return response.data;
};

export const getTicketById = async (id: string): Promise<Ticket> => {
  const response = await axiosInstance.get(`/tickets/${id}`);
  return response.data;
};

// Admin API
export const getAllTickets = async (
  status?: string,
  priority?: string
): Promise<TicketWithOwner[]> => {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (priority) params.append('priority', priority);
  
  const response = await axiosInstance.get(`/admin/tickets?${params.toString()}`);
  return response.data;
};

export const updateTicketStatus = async (
  ticketId: string,
  status: 'open' | 'in-progress' | 'resolved' | 'closed'
) => {
  const response = await axiosInstance.patch(`/tickets/${ticketId}/status`, { status });
  return response.data;
};

export const getDashboardStats = async (): Promise<TicketStatistics> => {
  const response = await axiosInstance.get('/admin/dashboard/stats');
  return response.data;
};
