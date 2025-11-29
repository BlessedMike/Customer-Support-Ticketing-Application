# Design Document

## Overview

The customer support ticketing system is a web application that enables users to submit and track support requests while providing administrators with comprehensive ticket management capabilities. The system follows a three-tier architecture with a React frontend, Node.js/Express backend, and PostgreSQL database. Authentication is handled via JWT tokens, and role-based access control ensures proper separation between user and admin capabilities.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    Client[React Frontend]
    API[Express API Server]
    Auth[Authentication Service]
    TicketService[Ticket Service]
    UserService[User Service]
    DB[(PostgreSQL Database)]
    
    Client -->|HTTP/REST| API
    API --> Auth
    API --> TicketService
    API --> UserService
    Auth --> DB
    TicketService --> DB
    UserService --> DB
```

### Technology Stack

- **Frontend**: React with TypeScript, React Router for navigation, Axios for API calls
- **Backend**: Node.js with Express, TypeScript
- **Database**: PostgreSQL with connection pooling
- **Authentication**: JWT (JSON Web Tokens) with bcrypt for password hashing
- **Testing**: Jest for unit tests, fast-check for property-based testing

### Design Principles

1. **Separation of Concerns**: Clear boundaries between presentation, business logic, and data layers
2. **Role-Based Access Control**: Enforce permissions at both API and service layers
3. **Stateless Authentication**: JWT tokens enable scalable session management
4. **Data Validation**: Input validation at both client and server sides
5. **Error Handling**: Consistent error responses with appropriate HTTP status codes

## Components and Interfaces

### Frontend Components

#### Authentication Components
- **LoginForm**: Handles user login with email/password
- **RegisterForm**: Manages new user registration
- **ProtectedRoute**: HOC that enforces authentication requirements

#### User Components
- **TicketList**: Displays user's tickets with filtering
- **TicketDetail**: Shows complete ticket information
- **CreateTicket**: Form for submitting new tickets

#### Admin Components
- **AdminDashboard**: Statistics overview and ticket management
- **AdminTicketList**: All tickets with filtering by status/priority
- **TicketStatusEditor**: Interface for updating ticket status

### Backend Services

#### AuthenticationService
```typescript
interface AuthenticationService {
  register(email: string, password: string, role: UserRole): Promise<User>
  login(email: string, password: string): Promise<{ token: string, user: User }>
  verifyToken(token: string): Promise<User>
  hashPassword(password: string): Promise<string>
  comparePassword(password: string, hash: string): Promise<boolean>
}
```

#### UserService
```typescript
interface UserService {
  createUser(email: string, hashedPassword: string, role: UserRole): Promise<User>
  getUserById(id: string): Promise<User | null>
  getUserByEmail(email: string): Promise<User | null>
  validateEmail(email: string): boolean
  validatePassword(password: string): boolean
}
```

#### TicketService
```typescript
interface TicketService {
  createTicket(userId: string, title: string, description: string, priority?: Priority): Promise<Ticket>
  getTicketById(id: string): Promise<Ticket | null>
  getTicketsByUser(userId: string): Promise<Ticket[]>
  getAllTickets(): Promise<Ticket[]>
  updateTicketStatus(ticketId: string, status: TicketStatus, adminId: string): Promise<Ticket>
  filterTickets(filters: TicketFilters): Promise<Ticket[]>
  getTicketStatistics(): Promise<TicketStatistics>
}
```

### API Endpoints

#### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Authenticate user
- `POST /api/auth/logout` - Terminate session

#### Ticket Endpoints
- `POST /api/tickets` - Create new ticket (authenticated users)
- `GET /api/tickets` - Get user's tickets (authenticated users)
- `GET /api/tickets/:id` - Get ticket details (owner or admin)
- `PATCH /api/tickets/:id/status` - Update ticket status (admin only)

#### Admin Endpoints
- `GET /api/admin/tickets` - Get all tickets (admin only)
- `GET /api/admin/dashboard/stats` - Get ticket statistics (admin only)

### Middleware

#### Authentication Middleware
```typescript
interface AuthMiddleware {
  requireAuth(req, res, next): void
  requireAdmin(req, res, next): void
  extractUser(req, res, next): void
}
```

## Data Models

### User Model
```typescript
interface User {
  id: string              // UUID
  email: string           // Unique, validated email
  passwordHash: string    // Bcrypt hashed password
  role: UserRole          // 'user' | 'admin'
  createdAt: Date
  updatedAt: Date
}

enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}
```

### Ticket Model
```typescript
interface Ticket {
  id: string              // UUID
  userId: string          // Foreign key to User
  title: string           // Required, non-empty
  description: string     // Required, non-empty
  status: TicketStatus    // Current ticket status
  priority: Priority      // Ticket priority level
  createdAt: Date
  updatedAt: Date
  statusHistory: StatusChange[]
}

enum TicketStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in-progress',
  RESOLVED = 'resolved',
  CLOSED = 'closed'
}

enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

interface StatusChange {
  status: TicketStatus
  changedBy: string       // User ID of admin
  changedAt: Date
}
```

### Database Schema

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'open',
  priority VARCHAR(20) NOT NULL DEFAULT 'medium',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES tickets(id),
  status VARCHAR(20) NOT NULL,
  changed_by UUID NOT NULL REFERENCES users(id),
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tickets_user_id ON tickets(user_id);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_status_history_ticket_id ON status_history(ticket_id);
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Authentication and User Management Properties

**Property 1: Valid registration creates user with hashed password**
*For any* valid email and password combination, registering a new user should create a user record where the stored password is hashed (not plaintext) and differs from the original password.
**Validates: Requirements 1.1**

**Property 2: Duplicate email registration is rejected**
*For any* email address, after successfully registering a user with that email, attempting to register another user with the same email should be rejected with an error.
**Validates: Requirements 1.2**

**Property 3: Invalid registration data is rejected**
*For any* registration data missing required fields or containing invalid values, the registration attempt should be rejected with validation errors.
**Validates: Requirements 1.3**

**Property 4: Invalid email formats are rejected**
*For any* string that does not conform to standard email format (missing @, invalid domain, etc.), registration should reject it as an invalid email.
**Validates: Requirements 1.4**

**Property 5: Weak passwords are rejected**
*For any* password that is shorter than 8 characters or lacks mixed case letters and numbers, registration should reject it as an invalid password.
**Validates: Requirements 1.5**

**Property 6: Valid login creates session**
*For any* registered user, logging in with correct credentials should return a valid session token that can be used for authenticated requests.
**Validates: Requirements 2.1**

**Property 7: Invalid credentials are rejected**
*For any* login attempt with incorrect email or password, the authentication service should reject the attempt and return an error.
**Validates: Requirements 2.2**

**Property 8: Valid tokens authenticate requests**
*For any* authenticated user with a valid session token, making requests with that token should successfully authenticate and grant access to protected resources.
**Validates: Requirements 2.4**

**Property 9: Logout invalidates session**
*For any* authenticated user, after logging out, attempting to use the previous session token should be rejected as unauthorized.
**Validates: Requirements 2.5**

### Ticket Creation and Management Properties

**Property 10: Valid ticket creation succeeds**
*For any* authenticated user and valid title/description, creating a ticket should succeed and return a ticket with a unique identifier.
**Validates: Requirements 3.1**

**Property 11: New tickets have correct defaults**
*For any* newly created ticket, the initial status should be "open" and the ticket should have a creation timestamp.
**Validates: Requirements 3.2**

**Property 12: Invalid ticket data is rejected**
*For any* ticket creation request missing required fields (title or description), the system should reject the request with validation errors.
**Validates: Requirements 3.3**

**Property 13: Tickets are associated with creator**
*For any* ticket created by a user, the ticket's userId field should match the authenticated user who created it.
**Validates: Requirements 3.4**

**Property 14: Priority is optional and stored correctly**
*For any* ticket creation request, if priority is provided it should be stored, and if omitted a default priority should be assigned.
**Validates: Requirements 3.5**

### Ticket Listing and Access Control Properties

**Property 15: Users see only their own tickets**
*For any* user, retrieving their ticket list should return only tickets where the userId matches their user ID, and should not include tickets created by other users.
**Validates: Requirements 4.1**

**Property 16: Ticket list includes required fields**
*For any* ticket in a user's ticket list, the response should include title, status, priority, and creation date.
**Validates: Requirements 4.2**

**Property 17: Tickets are sorted by creation date descending**
*For any* user with multiple tickets, the ticket list should be ordered with the most recently created ticket first.
**Validates: Requirements 4.3**

**Property 18: Ticket details include complete information**
*For any* ticket, retrieving its details should return all fields including title, description, status, priority, and timestamps.
**Validates: Requirements 5.1**

**Property 19: Users cannot access other users' tickets**
*For any* ticket created by user A, when user B (who is not an admin) attempts to access that ticket, the request should be denied with an authorization error.
**Validates: Requirements 5.2**

**Property 20: Ticket details include owner information**
*For any* ticket detail response, the owner's user information should be included.
**Validates: Requirements 5.3**

**Property 21: Ticket details include status history**
*For any* ticket that has had status changes, retrieving its details should include the complete status history with timestamps and admin IDs.
**Validates: Requirements 5.4**

### Admin Access and Management Properties

**Property 22: Admins see all tickets**
*For any* admin user, retrieving the admin ticket list should return tickets from all users, not just the admin's own tickets.
**Validates: Requirements 6.1**

**Property 23: Admin ticket list includes owner information**
*For any* ticket in the admin ticket list, the response should include title, status, priority, creation date, and owner information.
**Validates: Requirements 6.2**

**Property 24: Status filter returns matching tickets**
*For any* status value, filtering tickets by that status should return only tickets with that exact status value.
**Validates: Requirements 6.3**

**Property 25: Priority filter returns matching tickets**
*For any* priority value, filtering tickets by that priority should return only tickets with that exact priority value.
**Validates: Requirements 6.4**

**Property 26: Status updates are persisted**
*For any* ticket, when an admin updates its status, retrieving the ticket should show the new status and an updated timestamp.
**Validates: Requirements 7.1**

**Property 27: Only valid statuses are accepted**
*For any* status update request, the system should accept only the values: open, in-progress, resolved, closed, and should reject any other status values.
**Validates: Requirements 7.2**

**Property 28: Status changes are recorded in history**
*For any* ticket status update, the change should be recorded in the ticket's status history with the new status, admin ID, and timestamp.
**Validates: Requirements 7.3**

**Property 29: Status updates preserve ticket ownership**
*For any* ticket, updating its status should not change the original userId, title, description, or creation timestamp.
**Validates: Requirements 7.4**

**Property 30: Only admins can update status**
*For any* non-admin user, attempting to update a ticket's status should be rejected with an authorization error.
**Validates: Requirements 7.5**

### Dashboard and Statistics Properties

**Property 31: Statistics reflect current ticket counts**
*For any* set of tickets in the system, the dashboard statistics should show counts grouped by status that match the actual number of tickets in each status.
**Validates: Requirements 8.1, 8.3, 8.4, 8.5**

**Property 32: Statistics update with ticket changes**
*For any* ticket status change, retrieving dashboard statistics immediately after should reflect the updated counts.
**Validates: Requirements 8.2**

### Role-Based Access Control Properties

**Property 33: Non-admins cannot access admin endpoints**
*For any* user with role "user" (not admin), attempting to access admin-only endpoints should be rejected with an authorization error.
**Validates: Requirements 9.1, 9.4, 9.5**

**Property 34: Users are assigned roles on registration**
*For any* newly registered user, the user record should include a role attribute (defaulting to "user" if not specified).
**Validates: Requirements 9.2**

**Property 35: Session includes role information**
*For any* successful login, the returned session token should encode or be associated with the user's role information.
**Validates: Requirements 9.3**

## Error Handling

### Error Response Format

All API errors will follow a consistent format:

```typescript
interface ErrorResponse {
  error: {
    code: string          // Machine-readable error code
    message: string       // Human-readable error message
    details?: any         // Optional additional context
  }
}
```

### Error Categories

#### Authentication Errors (401)
- Invalid credentials
- Expired or invalid token
- Missing authentication token

#### Authorization Errors (403)
- Insufficient permissions (non-admin accessing admin routes)
- Accessing another user's resources

#### Validation Errors (400)
- Missing required fields
- Invalid email format
- Weak password
- Invalid enum values (status, priority)

#### Not Found Errors (404)
- Ticket not found
- User not found

#### Conflict Errors (409)
- Duplicate email registration

#### Server Errors (500)
- Database connection failures
- Unexpected errors

### Error Handling Strategy

1. **Input Validation**: Validate all inputs at the API layer before processing
2. **Database Errors**: Catch and transform database errors into appropriate HTTP responses
3. **Authentication Failures**: Return generic error messages to prevent user enumeration
4. **Logging**: Log all errors with appropriate context for debugging
5. **Client Communication**: Return clear, actionable error messages to the frontend

## Testing Strategy

### Unit Testing

Unit tests will verify specific behaviors and edge cases:

- **Authentication Service**: Test password hashing, token generation, validation logic
- **User Service**: Test email validation, password validation, user creation
- **Ticket Service**: Test ticket creation, filtering, status updates
- **Middleware**: Test authentication and authorization middleware
- **API Endpoints**: Test request handling, error responses, status codes

Key edge cases to cover:
- Empty input fields
- Boundary values (minimum password length, maximum field lengths)
- Null and undefined values
- Database connection failures

### Property-Based Testing

Property-based testing will verify universal properties across many randomly generated inputs using the **fast-check** library for JavaScript/TypeScript.

**Configuration**:
- Each property test should run a minimum of 100 iterations
- Each property test must include a comment tag referencing the design document property
- Tag format: `// Feature: customer-support-ticketing, Property X: [property description]`

**Property Test Coverage**:
- Each correctness property listed above must be implemented as a single property-based test
- Tests should generate random valid and invalid inputs to verify properties hold across the input space
- Generators should be smart and constrain inputs appropriately (e.g., valid emails, valid UUIDs)

**Example Property Test Structure**:
```typescript
// Feature: customer-support-ticketing, Property 1: Valid registration creates user with hashed password
test('valid registration creates user with hashed password', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.emailAddress(),
      fc.string({ minLength: 8 }).filter(hasValidPasswordFormat),
      async (email, password) => {
        const user = await authService.register(email, password, 'user');
        expect(user.passwordHash).not.toBe(password);
        expect(user.passwordHash.length).toBeGreaterThan(0);
        const isHashed = await bcrypt.compare(password, user.passwordHash);
        expect(isHashed).toBe(true);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Integration Testing

Integration tests will verify that components work together correctly:
- API endpoint tests with real database connections
- Authentication flow from login to authenticated requests
- Complete ticket lifecycle (create, list, update, view)
- Admin operations across multiple users

### Test Database

- Use a separate test database to avoid affecting development data
- Reset database state between test runs
- Use transactions or database cleanup utilities

## Security Considerations

1. **Password Storage**: Use bcrypt with appropriate salt rounds (minimum 10)
2. **JWT Security**: Use strong secret keys, set appropriate expiration times
3. **SQL Injection Prevention**: Use parameterized queries for all database operations
4. **Input Sanitization**: Validate and sanitize all user inputs
5. **Rate Limiting**: Implement rate limiting on authentication endpoints
6. **HTTPS**: Enforce HTTPS in production
7. **CORS**: Configure CORS appropriately for the frontend domain

## Performance Considerations

1. **Database Indexing**: Index foreign keys and frequently queried fields (user_id, status)
2. **Connection Pooling**: Use connection pooling for database connections
3. **Pagination**: Implement pagination for ticket lists when dealing with large datasets
4. **Caching**: Consider caching dashboard statistics for high-traffic scenarios
5. **Query Optimization**: Use efficient queries with appropriate joins

## Deployment Architecture

### Development Environment
- Local PostgreSQL instance
- Node.js development server with hot reload
- React development server

### Production Environment
- PostgreSQL database with automated backups
- Node.js application server (containerized)
- Static file serving for React frontend
- Reverse proxy (nginx) for routing and SSL termination
- Environment-based configuration management

## Future Enhancements

Potential features for future iterations:
- Email notifications for ticket updates
- File attachments for tickets
- Comments/replies on tickets
- Ticket assignment to specific admins
- Advanced search and filtering
- Ticket categories/tags
- SLA tracking and reporting
- Multi-language support
