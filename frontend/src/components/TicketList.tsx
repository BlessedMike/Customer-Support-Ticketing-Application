import React from 'react';
import { Ticket } from '../utils/api';

interface TicketListProps {
  tickets: Ticket[];
  onTicketClick: (ticketId: string) => void;
}

const TicketList: React.FC<TicketListProps> = ({ tickets, onTicketClick }) => {
  if (tickets.length === 0) {
    return (
      <div className="empty-state">
        <p>No tickets found. Create your first ticket to get started!</p>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return '#3b82f6';
      case 'in-progress':
        return '#f59e0b';
      case 'resolved':
        return '#10b981';
      case 'closed':
        return '#6b7280';
      default:
        return '#6b7280';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return '#ef4444';
      case 'high':
        return '#f97316';
      case 'medium':
        return '#eab308';
      case 'low':
        return '#84cc16';
      default:
        return '#6b7280';
    }
  };

  return (
    <div className="ticket-list">
      {tickets.map((ticket) => (
        <div
          key={ticket.id}
          className="ticket-item"
          onClick={() => onTicketClick(ticket.id)}
          style={{ cursor: 'pointer' }}
        >
          <div className="ticket-header">
            <h3>{ticket.title}</h3>
            <div className="ticket-badges">
              <span
                className="badge"
                style={{ backgroundColor: getStatusColor(ticket.status) }}
              >
                {ticket.status}
              </span>
              <span
                className="badge"
                style={{ backgroundColor: getPriorityColor(ticket.priority) }}
              >
                {ticket.priority}
              </span>
            </div>
          </div>
          <div className="ticket-meta">
            <span>Created: {formatDate(ticket.createdAt)}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TicketList;
