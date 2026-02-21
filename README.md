# User Service

Dandan Loyalty Platform — User Management Service.

Handles user registration, authentication, profile management, and activity logging.

**Port:** `3001`  
**Database:** PostgreSQL (`dandan_user_db`)

## Getting Started

```bash
cp .env.example .env
npm install
npm run dev
```

## Docker

```bash
# Build and run with local Postgres
docker-compose up --build

# Run in background
docker-compose up -d --build
```

## Running Tests

```bash
npm test
```

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/users/register` | Register new user |
| POST | `/api/users/login` | Authenticate user |
| GET | `/api/users/:id` | Get user profile |
| PUT | `/api/users/:id` | Update user profile |
| DELETE | `/api/users/:id` | Delete user |
