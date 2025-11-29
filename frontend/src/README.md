# Frontend Structure

## Directory Structure

```
src/
├── components/          # Reusable UI components
│   └── ProtectedRoute.tsx
├── contexts/           # React contexts for global state
│   └── AuthContext.tsx
├── pages/              # Page components for routing
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── TicketListPage.tsx
│   └── AdminDashboardPage.tsx
├── utils/              # Utility functions and configurations
│   ├── axios.ts        # Axios instance with interceptors
│   └── api.ts          # API request functions
├── App.tsx             # Main app component with routing
├── main.tsx            # Application entry point
└── index.css           # Global styles
```

## Key Features

### Authentication Context
- Manages user authentication state globally
- Provides login, register, and logout functions
- Persists authentication to localStorage
- Exposes `isAuthenticated` and `isAdmin` flags

### Axios Configuration
- Pre-configured axios instance with base URL `/api`
- Request interceptor: Automatically adds JWT token to requests
- Response interceptor: Handles 401 errors and redirects to login

### API Utilities
- Centralized API functions for all backend endpoints
- Type-safe interfaces for requests and responses
- Includes authentication, ticket, and admin APIs

### Protected Routes
- `ProtectedRoute` component guards authenticated routes
- Supports admin-only routes with `requireAdmin` prop
- Redirects unauthenticated users to login

## Usage

### Using Authentication
```tsx
import { useAuth } from './contexts/AuthContext';

function MyComponent() {
  const { user, login, logout, isAuthenticated, isAdmin } = useAuth();
  
  // Use authentication state and methods
}
```

### Making API Calls
```tsx
import { getUserTickets, createTicket } from './utils/api';

// Fetch tickets
const tickets = await getUserTickets();

// Create ticket
const newTicket = await createTicket('Title', 'Description', 'high');
```

### Creating Protected Routes
```tsx
<Route
  path="/tickets"
  element={
    <ProtectedRoute>
      <TicketListPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin"
  element={
    <ProtectedRoute requireAdmin>
      <AdminDashboardPage />
    </ProtectedRoute>
  }
/>
```
