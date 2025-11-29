# Test Setup Guide

## Running Tests

The test suite includes both unit tests and property-based tests. Some tests require a PostgreSQL database connection.

### Quick Start (Without Database)

You can run the tests without a database connection. Database-dependent tests will be automatically skipped:

```bash
npm test
```

### Full Test Suite (With Database)

To run all tests including database integration tests:

1. **Install PostgreSQL** (if not already installed)
   - Windows: Download from https://www.postgresql.org/download/windows/
   - Mac: `brew install postgresql`
   - Linux: `sudo apt-get install postgresql`

2. **Start PostgreSQL service**
   - Windows: PostgreSQL should start automatically, or use Services app
   - Mac: `brew services start postgresql`
   - Linux: `sudo service postgresql start`

3. **Create the database**
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE customer_support;
   
   # Exit psql
   \q
   ```

4. **Configure environment**
   - Ensure your `.env` file has the correct `DATABASE_URL`:
   ```
   DATABASE_URL=postgresql://postgres:password@localhost:5432/customer_support
   ```
   - Replace `password` with your PostgreSQL password

5. **Initialize the database schema**
   ```bash
   npm run db:init
   ```

6. **Run tests**
   ```bash
   npm test
   ```

## Test Structure

### Unit Tests
- Test individual functions in isolation
- Do not require database connection
- Fast execution

### Property-Based Tests
- Test properties that should hold across many random inputs
- Use fast-check library
- Run 100 iterations by default (20 for slow operations like bcrypt)

### Database Integration Tests
- Test full workflows including database operations
- Automatically skipped if database is not available
- Clean up data between test runs

## Current Test Coverage

### AuthService Tests (`authService.test.ts`)

1. **Password Hashing** (Unit Test)
   - Verifies bcrypt hashing works correctly
   - No database required

2. **Password Comparison** (Unit Test)
   - Verifies password validation works correctly
   - No database required

3. **Property 1: Valid registration creates user with hashed password** (PBT)
   - Validates Requirements 1.1
   - Requires database connection

4. **Property 2: Duplicate email registration is rejected** (PBT)
   - Validates Requirements 1.2
   - Requires database connection

## Troubleshooting

### "Database not available" warning
- This means tests are running without database connection
- Database-dependent tests will be skipped
- Follow the "Full Test Suite" instructions above to enable all tests

### Connection refused errors
- Ensure PostgreSQL is running
- Check your DATABASE_URL in `.env`
- Verify PostgreSQL is listening on port 5432

### Test timeouts
- Bcrypt operations are intentionally slow for security
- Tests have extended timeouts (30 seconds) for property-based tests
- This is normal behavior
