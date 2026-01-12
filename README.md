# Rockefeller Platform

A Shark Tank-style startup demo platform where founders submit product demos, investors privately review and co-invest, and the platform controls post-investment operations.

## Architecture

Built with Rockefeller principles: **control, standardization, efficiency, and long-term leverage**.

### Tech Stack

- **Frontend**: React (Vite), TypeScript, Tailwind CSS
- **Backend**: NestJS, TypeScript, REST API
- **Database**: PostgreSQL with Prisma ORM
- **Infrastructure**: Docker & Docker Compose
- **Authentication**: JWT with role-based access control

## Features

### Founder Role
- Create startup profile
- Upload pitch deck (PDF)
- Upload demo video
- Submit demo application
- View application status

### Investor Role
- View approved demos (Demo Floor)
- Watch demo videos
- Privately express interest
- Join syndicates invisibly
- Manage investment interests

### Admin Role
- Approve/reject demos
- Manage users and roles
- View analytics
- Curate demo days
- Toggle operating services for funded startups

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Git

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd rockefeller-platform
```

2. Create `.env` file:
```bash
cp .env.example .env
```

Edit `.env` and set your values (especially `JWT_SECRET` for production).

3. Start all services:
```bash
docker compose up --build
```

The platform will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- PostgreSQL: localhost:5432

### First Time Setup

On first run, Prisma migrations will automatically run. You may need to create an admin user manually:

1. Register a user through the frontend
2. Update the user's role to `ADMIN` in the database:
```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your-email@example.com';
```

Or use the admin endpoint if you have admin access.

## Project Structure

```
rockefeller-platform/
├── backend/
│   ├── src/
│   │   ├── auth/          # Authentication module
│   │   ├── users/         # User management
│   │   ├── startups/      # Startup/demo management
│   │   ├── interests/     # Investor interest tracking
│   │   ├── operations/    # Operating services layer
│   │   └── common/        # Shared guards, decorators
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   └── services/      # API service layer
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login

### Startups
- `GET /startups` - List startups (filtered by role)
- `GET /startups/:id` - Get startup details
- `GET /startups/my-startup` - Get founder's startup (Founder only)
- `POST /startups` - Create startup (Founder only)
- `POST /startups/:id/pitch-deck` - Upload pitch deck (Founder only)
- `POST /startups/:id/demo-video` - Upload demo video (Founder only)
- `PUT /startups/:id/status` - Update status (Admin only)
- `GET /startups/analytics` - Get analytics (Admin only)

### Interests
- `POST /interests/startup/:startupId` - Express interest (Investor only)
- `DELETE /interests/startup/:startupId` - Remove interest (Investor only)
- `GET /interests/my-interests` - Get my interests (Investor only)
- `GET /interests/startup/:startupId` - Get startup interests (Admin only)
- `GET /interests/aggregate` - Get aggregate interests (Admin only)

### Operations
- `GET /operations/startup/:startupId` - Get operating services
- `PUT /operations/startup/:startupId/toggle` - Toggle service (Admin only)
- `GET /operations/all` - Get all operating services (Admin only)

### Users
- `GET /users` - List users (Admin only)
- `PUT /users/:id/role` - Update user role (Admin only)

## Environment Variables

See `.env.example` for all required variables:

- `POSTGRES_USER` - PostgreSQL username
- `POSTGRES_PASSWORD` - PostgreSQL password
- `POSTGRES_DB` - Database name
- `DATABASE_URL` - Full database connection string
- `JWT_SECRET` - Secret key for JWT tokens (CHANGE IN PRODUCTION)
- `JWT_EXPIRES_IN` - JWT expiration time
- `PORT` - Backend port (default: 3000)
- `VITE_API_URL` - Backend API URL for frontend

## Development

### Backend Development

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run start:dev
```

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

### Database Migrations

```bash
cd backend
npx prisma migrate dev      # Create new migration
npx prisma studio           # Open Prisma Studio
npx prisma generate         # Regenerate Prisma Client
```

## Production Deployment

1. Set secure environment variables in `.env`
2. Use a production-ready PostgreSQL instance
3. Configure proper CORS origins
4. Set up SSL/TLS certificates
5. Use a reverse proxy (nginx) for production
6. Configure proper file storage for uploads (S3, etc.)

## Operating Services Layer

The platform includes a structure-only operating services layer where admins can toggle services for funded startups:

- **Legal**: Legal services
- **Accounting**: Accounting services
- **Distribution**: Distribution services

These are placeholders for future expansion of post-investment operations.

## Security Notes

- All passwords are hashed using bcrypt
- JWT tokens are used for authentication
- Role-based access control is enforced at API level
- File uploads are validated by type and size
- CORS is configured for frontend origin only

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

# energeyinmotionlabs
