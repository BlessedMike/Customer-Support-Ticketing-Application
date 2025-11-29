# Customer Support Ticketing System

A full-stack customer support ticketing application with user authentication, ticket management, and administrative oversight.

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL
- **Authentication**: JWT with bcrypt
- **Testing**: Jest (backend), Vitest (frontend), fast-check (property-based testing)

## Project Structure

```
.
├── backend/          # Express API server
│   ├── src/
│   │   ├── db/      # Database schema and connection
│   │   └── index.ts # Server entry point
│   └── package.json
├── frontend/         # React application
│   ├── src/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
└── .kiro/specs/     # Feature specifications
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

### Database Setup

1. Create a PostgreSQL database:
```bash
createdb customer_support
```

2. Copy the environment file and update with your database credentials:
```bash
cd backend
cp .env.example .env
# Edit .env with your database URL
```

3. Initialize the database schema:
```bash
cd backend
npm run db:init
```

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

The API server will run on http://localhost:3000

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on http://localhost:5173

## Available Scripts

### Backend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run db:init` - Initialize database schema
- `npm run db:reset` - Drop and recreate all tables

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests

## Testing

The project uses:
- **Jest** for backend unit and integration tests
- **Vitest** for frontend tests
- **fast-check** for property-based testing

Run tests:
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## API Documentation

API endpoints will be available at `http://localhost:3000/api`

- Authentication: `/api/auth/*`
- Tickets: `/api/tickets/*`
- Admin: `/api/admin/*`

## Development

This project follows a spec-driven development approach. See `.kiro/specs/customer-support-ticketing/` for:
- Requirements document
- Design document
- Implementation tasks

## License

ISC
