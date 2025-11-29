import React from 'react';
import { Ticket } from '../utils/api';

interface TicketDetailProps {
  ticket: Ticket;
  onBack: () => void;
}

const TicketDetail: React.FC<TicketDetailProps> = ({ ticket, onBack }) => {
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
    <div className="ticket-detail">
      <button onClick={onBack} className="back-button">
        ← Back to Tickets
      </button>
      
      <div className="ticket-detail-header">
        <h2>{ticket.title}</h2>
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

      <div className="ticket-detail-section">
        <h3>Description</h3>
        <p className="ticket-description">{ticket.description}</p>
      </div>

      <div className="ticket-detail-section">
        <h3>Details</h3>
        <div className="ticket-info">
          <div className="info-row">
            <span className="info-label">Ticket ID:</span>
            <span className="info-value">{ticket.id}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Created:</span>
            <span className="info-value">{formatDate(ticket.createdAt)}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Last Updated:</span>
            <span className="info-value">{formatDate(ticket.updatedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
