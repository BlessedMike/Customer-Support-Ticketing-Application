# Implementation Plan

- [x] 1. Set up project structure and dependencies








  - Initialize Node.js/TypeScript backend project with Express
  - Initialize React/TypeScript frontend project
  - Set up PostgreSQL database and create initial schema
  - Install core dependencies: express, pg, bcrypt, jsonwebtoken, jest, fast-check
  - Configure TypeScript for both frontend and backend
  - Set up test framework configuration
  - _Requirements: All_

- [x] 2. Implement database schema and connection






  - Create database migration scripts for users, tickets, and status_history tables
  - Implement database connection pooling utility
  - Create database initialization script for development/testing
  - _Requirements: 1.1, 3.1, 7.1_

- [x] 3. Implement User model and validation






  - Create User TypeScript interface and types
  - Implement email validation function
  - Implement password validation function (8+ chars, mixed case, numbers)
  - Create user repository with CRUD operations
  - _Requirements: 1.1, 1.3, 1.4, 1.5_

- [x] 3.1 Write property test for email validation




  - **Property 4: Invalid email formats are rejected**
  - **Validates: Requirements 1.4**

- [x] 3.2 Write property test for password validation



  - **Property 5: Weak passwords are rejected**
  - **Validates: Requirements 1.5**

- [x] 4. Implement Authentication Service






  - Create password hashing function using bcrypt
  - Create password comparison function
  - Implement JWT token generation
  - Implement JWT token verification
  - Create register function with duplicate email checking
  - Create login function with credential verification
  - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.4_

- [x] 4.1 Write property test for password hashing




  - **Property 1: Valid registration creates user with hashed password**
  - **Validates: Requirements 1.1**

- [x] 4.2 Write property test for duplicate email rejection




  - **Property 2: Duplicate email registration is rejected**
  - **Validates: Requirements 1.2**

- [ ]* 4.3 Write property test for invalid registration data
  - **Property 3: Invalid registration data is rejected**
  - **Validates: Requirements 1.3**

- [ ]* 4.4 Write property test for valid login
  - **Property 6: Valid login creates session**
  - **Validates: Requirements 2.1**

- [ ]* 4.5 Write property test for invalid credentials
  - **Property 7: Invalid credentials are rejected**
  - **Validates: Requirements 2.2**

- [ ]* 4.6 Write property test for session validity
  - **Property 8: Valid tokens authenticate requests**
  - **Validates: Requirements 2.4**

- [ ]* 4.7 Write property test for logout
  - **Property 9: Logout invalidates session**
  - **Validates: Requirements 2.5**

- [x] 5. Implement authentication middleware





  - Create requireAuth middleware to verify JWT tokens
  - Create requireAdmin middleware to check user role
  - Create extractUser middleware to attach user to request
  - Implement error handling for authentication failures
  - _Requirements: 2.1, 2.4, 9.1, 9.3, 9.4_

- [ ]* 5.1 Write property test for admin access control
  - **Property 33: Non-admins cannot access admin endpoints**
  - **Validates: Requirements 9.1, 9.4, 9.5**

- [x] 6. Implement authentication API endpoints



























  - Create POST /api/auth/register endpoint
  - Create POST /api/auth/login endpoint
  - Create POST /api/auth/logout endpoint
  - Add input validation and error handling
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.5_

- [ ]* 6.1 Write property test for role assignment
  - **Property 34: Users are assigned roles on registration**
  - **Validates: Requirements 9.2**

- [ ]* 6.2 Write property test for session role information
  - **Property 35: Session includes role information**
  - **Validates: Requirements 9.3**

- [x] 7. Checkpoint - Ensure authentication system works




  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement Ticket model and repository





  - Create Ticket TypeScript interface and enums (TicketStatus, Priority)
  - Create StatusChange interface for history tracking
  - Implement ticket repository with CRUD operations
  - Implement getTicketsByUser query
  - Implement getAllTickets query for admin
  - Implement ticket filtering by status and priority
  - _Requirements: 3.1, 3.2, 4.1, 6.1, 6.3, 6.4_
-

- [x] 9. Implement Ticket Service




  - Create createTicket function with validation
  - Create getTicketById function
  - Create getTicketsByUser function with sorting
  - Create getAllTickets function for admin
  - Create updateTicketStatus function with history tracking
  - Create filterTickets function
  - Create getTicketStatistics function
  - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.3, 5.1, 6.1, 7.1, 7.3, 8.1_

- [ ]* 9.1 Write property test for ticket creation
  - **Property 10: Valid ticket creation succeeds**
  - **Validates: Requirements 3.1**

- [ ]* 9.2 Write property test for ticket defaults
  - **Property 11: New tickets have correct defaults**
  - **Validates: Requirements 3.2**

- [ ]* 9.3 Write property test for invalid ticket data
  - **Property 12: Invalid ticket data is rejected**
  - **Validates: Requirements 3.3**

- [ ]* 9.4 Write property test for ticket ownership
  - **Property 13: Tickets are associated with creator**
  - **Validates: Requirements 3.4**

- [ ]* 9.5 Write property test for priority handling
  - **Property 14: Priority is optional and stored correctly**
  - **Validates: Requirements 3.5**

- [x] 10. Implement ticket API endpoints for users





  - Create POST /api/tickets endpoint with authentication
  - Create GET /api/tickets endpoint to list user's tickets
  - Create GET /api/tickets/:id endpoint with ownership verification
  - Add input validation and error handling
  - _Requirements: 3.1, 3.3, 4.1, 4.2, 5.1, 5.2_

- [ ]* 10.1 Write property test for user ticket filtering
  - **Property 15: Users see only their own tickets**
  - **Validates: Requirements 4.1**

- [ ]* 10.2 Write property test for ticket list fields
  - **Property 16: Ticket list includes required fields**
  - **Validates: Requirements 4.2**

- [ ]* 10.3 Write property test for ticket sorting
  - **Property 17: Tickets are sorted by creation date descending**
  - **Validates: Requirements 4.3**

- [ ]* 10.4 Write property test for ticket details
  - **Property 18: Ticket details include complete information**
  - **Validates: Requirements 5.1**

- [ ]* 10.5 Write property test for access control
  - **Property 19: Users cannot access other users' tickets**
  - **Validates: Requirements 5.2**

- [ ]* 10.6 Write property test for owner information
  - **Property 20: Ticket details include owner information**
  - **Validates: Requirements 5.3**

- [ ]* 10.7 Write property test for status history
  - **Property 21: Ticket details include status history**
  - **Validates: Requirements 5.4**

- [x] 11. Implement admin ticket API endpoints





  - Create GET /api/admin/tickets endpoint with admin authentication
  - Add query parameters for status and priority filtering
  - Create PATCH /api/tickets/:id/status endpoint for status updates
  - Create GET /api/admin/dashboard/stats endpoint for statistics
  - Add authorization checks for admin-only operations
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 7.1, 7.2, 7.5, 8.1, 8.2_

- [ ]* 11.1 Write property test for admin ticket access
  - **Property 22: Admins see all tickets**
  - **Validates: Requirements 6.1**

- [ ]* 11.2 Write property test for admin ticket list fields
  - **Property 23: Admin ticket list includes owner information**
  - **Validates: Requirements 6.2**

- [ ]* 11.3 Write property test for status filtering
  - **Property 24: Status filter returns matching tickets**
  - **Validates: Requirements 6.3**

- [ ]* 11.4 Write property test for priority filtering
  - **Property 25: Priority filter returns matching tickets**
  - **Validates: Requirements 6.4**

- [ ]* 11.5 Write property test for status updates
  - **Property 26: Status updates are persisted**
  - **Validates: Requirements 7.1**

- [ ]* 11.6 Write property test for valid status values
  - **Property 27: Only valid statuses are accepted**
  - **Validates: Requirements 7.2**

- [ ]* 11.7 Write property test for status history tracking
  - **Property 28: Status changes are recorded in history**
  - **Validates: Requirements 7.3**

- [ ]* 11.8 Write property test for ownership preservation
  - **Property 29: Status updates preserve ticket ownership**
  - **Validates: Requirements 7.4**

- [ ]* 11.9 Write property test for admin-only status updates
  - **Property 30: Only admins can update status**
  - **Validates: Requirements 7.5**

- [ ]* 11.10 Write property test for statistics accuracy
  - **Property 31: Statistics reflect current ticket counts**
  - **Validates: Requirements 8.1, 8.3, 8.4, 8.5**

- [ ]* 11.11 Write property test for statistics updates
  - **Property 32: Statistics update with ticket changes**
  - **Validates: Requirements 8.2**

- [x] 12. Checkpoint - Ensure backend API is complete





  - Ensure all tests pass, ask the user if questions arise.

- [x] 13. Set up React frontend structure





  - Create component directory structure
  - Set up React Router for navigation
  - Create authentication context for managing user state
  - Set up Axios for API calls with interceptors
  - Create utility functions for API requests
  - _Requirements: 2.1, 2.5_

- [x] 14. Implement authentication components





  - Create LoginForm component with form validation
  - Create RegisterForm component with validation
  - Create ProtectedRoute component for route guarding
  - Implement authentication context provider
  - Add error display for authentication failures
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.5_

- [-] 15. Implement user ticket components



  - Create TicketList component to display user's tickets
  - Create TicketDetail component for viewing ticket details
  - Create CreateTicket component with form validation
  - Add loading states and error handling
  - Implement navigation between ticket views
  - _Requirements: 3.1, 3.3, 4.1, 4.2, 4.3, 5.1_

- [ ] 16. Implement admin components
  - Create AdminDashboard component with statistics display
  - Create AdminTicketList component with filtering controls
  - Create TicketStatusEditor component for status updates
  - Add filter controls for status and priority
  - Implement admin route protection
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 7.1, 7.2, 8.1_

- [ ] 17. Implement routing and navigation
  - Set up React Router with authentication routes
  - Create routes for login, register, ticket list, ticket detail
  - Create admin routes for dashboard and ticket management
  - Add navigation menu with role-based visibility
  - Implement logout functionality
  - _Requirements: 2.5, 9.1_

- [ ] 18. Add styling and UI polish
  - Apply consistent styling across components
  - Add responsive design for mobile devices
  - Implement loading spinners and error messages
  - Add form validation feedback
  - Create empty states for ticket lists
  - _Requirements: 4.4_

- [ ] 19. Final checkpoint - End-to-end testing
  - Ensure all tests pass, ask the user if questions arise.
