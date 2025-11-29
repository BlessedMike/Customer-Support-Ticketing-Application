import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserTickets, getTicketById, createTicket, Ticket } from '../utils/api';
import TicketList from '../components/TicketList';
import TicketDetail from '../components/TicketDetail';
import CreateTicket from '../components/CreateTicket';

type View = 'list' | 'detail' | 'create';

const TicketListPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [currentView, setCurrentView] = useState<View>('list');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUserTickets();
      setTickets(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load tickets');
      console.error('Error loading tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleTicketClick = async (ticketId: string) => {
    try {
      setLoading(true);
      setError(null);
      const ticket = await getTicketById(ticketId);
      setSelectedTicket(ticket);
      setCurrentView('detail');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load ticket details');
      console.error('Error loading ticket:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (title: string, description: string, priority: string) => {
    try {
      await createTicket(title, description, priority as 'low' | 'medium' | 'high' | 'urgent');
      setCurrentView('list');
      await loadTickets();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to create ticket');
      throw err;
    }
  };

  const handleBackToList = () => {
    setSelectedTicket(null);
    setCurrentView('list');
    setError(null);
  };

  const handleShowCreateForm = () => {
    setCurrentView('create');
    setError(null);
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="ticket-list-page">
      <header className="page-header">
        <div>
          <h1>My Support Tickets</h1>
          <p className="user-info">Logged in as: {user?.email}</p>
        </div>
        <div className="header-actions">
          {currentView === 'list' && (
            <button onClick={handleShowCreateForm} className="btn-primary">
              Create New Ticket
            </button>
          )}
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          {error}
          <button onClick={() => setError(null)} className="close-button">×</button>
        </div>
      )}

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      ) : (
        <>
          {currentView === 'list' && (
            <TicketList tickets={tickets} onTicketClick={handleTicketClick} />
          )}

          {currentView === 'detail' && selectedTicket && (
            <TicketDetail ticket={selectedTicket} onBack={handleBackToList} />
          )}

          {currentView === 'create' && (
            <CreateTicket onSubmit={handleCreateTicket} onCancel={handleBackToList} />
          )}
        </>
      )}
    </div>
  );
};

export default TicketListPage;
