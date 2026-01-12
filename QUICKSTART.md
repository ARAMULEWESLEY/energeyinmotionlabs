# Quick Start Guide

## One-Command Setup

```bash
docker compose up --build
```

This will:
1. Start PostgreSQL database
2. Build and start the backend (runs Prisma migrations automatically)
3. Build and start the frontend

Access the platform:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

## First Steps

1. **Register an Account**
   - Go to http://localhost:5173
   - Click "Register"
   - Choose your role: Founder, Investor, or Admin

2. **Create Admin User** (if needed)
   - Register a user
   - Connect to PostgreSQL:
     ```bash
     docker exec -it rockefeller-postgres psql -U postgres -d rockefeller
     ```
   - Run:
     ```sql
     UPDATE "User" SET role = 'ADMIN' WHERE email = 'your-email@example.com';
     ```

3. **As Founder**:
   - Navigate to "My Startup"
   - Create your startup profile
   - Upload pitch deck (PDF)
   - Upload demo video

4. **As Admin**:
   - Navigate to "Admin"
   - View all submitted demos
   - Approve/reject demos

5. **As Investor**:
   - Browse the "Demo Floor"
   - Click on startups to view details
   - Express interest privately

## Troubleshooting

**Backend won't start:**
- Check if PostgreSQL is healthy: `docker ps`
- Check logs: `docker logs rockefeller-backend`
- Ensure `.env` file exists (copy from `ENV_EXAMPLE.txt`)

**Prisma migrations failing:**
- Ensure DATABASE_URL is correct in `.env`
- Try: `docker compose down -v` and restart (WARNING: deletes data)

**Frontend can't connect to backend:**
- Check `VITE_API_URL` in `.env` matches backend URL
- Check backend logs for CORS errors
- Ensure backend is running: `docker logs rockefeller-backend`

**File uploads not working:**
- Check uploads volume: `docker volume ls`
- Ensure backend has write permissions to uploads directory

## Development Commands

**View logs:**
```bash
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f postgres
```

**Restart services:**
```bash
docker compose restart backend
docker compose restart frontend
```

**Stop all services:**
```bash
docker compose down
```

**Clean restart (removes volumes):**
```bash
docker compose down -v
docker compose up --build
```

## Environment Variables

Create a `.env` file in the root directory (see `ENV_EXAMPLE.txt`):

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=rockefeller
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/rockefeller
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
PORT=3000
NODE_ENV=development
VITE_API_URL=http://localhost:3000
```

**Important**: Change `JWT_SECRET` to a secure random string in production!

