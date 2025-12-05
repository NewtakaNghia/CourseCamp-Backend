# DATH-CNPM: AI Coding Instructions

## Project Overview
DATH-CNPM is an **Express.js + Prisma ORM** backend for an online course platform with role-based access control (Admin, Instructor, Student). Courses are published through an instructor → admin approval → published workflow.

### Tech Stack
- **Runtime**: Node.js (type: module, ES6 imports)
- **Framework**: Express.js 5.x
- **Database**: PostgreSQL via Prisma ORM 6.x
- **Auth**: JWT (1h expiry) + Bcrypt hashing + Passport.js for Google OAuth
- **Utilities**: Morgan logging, CORS, dotenv for configuration

## Architecture Patterns

### Layered Structure: Controller → Service → Prisma
All business logic must follow this strict separation:

1. **Controllers** (`src/controllers/*`): Handle request/response only
   - Extract req.body/params, call service, pass errors to `next()`
   - Example: `auth.controller.js` wraps service calls in try/catch
   - Always use `next(error)` for error propagation

2. **Services** (`src/service/*`): Implement business rules & database queries
   - Directly use Prisma client for queries
   - Throw custom errors (BadRequestError, ForbiddenError, etc.)
   - Return response objects via `handleSuccessResponse()` or raw data
   - Example: `auth.service.js` handles validation, hashing, JWT generation

3. **Prisma**: Database access layer
   - Initialized in `src/config/prisma/prisma.init.js` (singleton)
   - Import as: `import prisma from "../config/prisma/prisma.init.js"`
   - Use transactions with `prisma.$transaction()` for multi-step operations

### Error Handling: Custom Error Classes
Throw from services; middleware catches and formats:

```javascript
// From helpers/handleError.js
throw new BadRequestError("Email đã tồn tại");      // → 400
throw new UnAuthorizedError("Token không hợp lệ");  // → 401
throw new ForbiddenError("Không đủ quyền hạn");     // → 403
throw new NotFoundError("Course không tồn tại");    // → 404
// Generic Error → 500 via errorHandler middleware
```

### Authentication & Authorization
- **Auth**: Token in `Authorization: Bearer <JWT>` header
  - Extracted in `checkAuth` middleware, user attached to `req.user`
  - Verify via: `jwt.verify(token, process.env.JWT_SECRET)`
- **Authorization**: Role-based via `checkRole(['admin', 'instructor'])`
  - Checks `req.user.role` (set by checkAuth)
  - Use in routes: `authRouter.get("/path", checkAuth, checkRole(['role']), controller)`

### Response Format
All responses follow this structure:

```javascript
// Success: via handleSuccessResponse(code, message, data)
{ status: "OK", code: 200, message: "Lấy khóa học thành công", meta: [...] }

// Error: via handleErrorResponse(code, message)
{ status: "Error", code: 400, message: "Email đã tồn tại" }
```

## Data Model Context
Key entities in `prisma/schema.prisma`:

- **users**: email, password (hashed), role (admin/instructor/student), created_at
- **students**: user_id (FK), profile data, enrollments
- **instructors**: user_id (FK), courses created
- **courses**: instructor_id, title, status (pending/published/rejected), price, rating, categories (many-to-many)
- **enrollments**: student_id + course_id (links students to courses)
- **payments**: payment tracking for enrolled courses

## Development Workflow

### Setup
```bash
npm install
npm run db:pull          # Schema from DB
npm run db:generate      # Regenerate Prisma client
npm run dev              # Nodemon auto-reload on port 3000
```

### Database Operations
- Pull schema from running database: `npm run db:pull`
- After schema changes: `npm run db:generate` (must regenerate Prisma client)
- Schema migrations: Use `prisma migrate` if DB versioning implemented (currently manual sync via db:pull)

### Important Constants
- **JWT_SECRET**: Must be in `.env` (configured during auth.service.generateJWT)
- **DATABASE_URL**: PostgreSQL connection string in `.env`
- **PORT**: Default 3000 (from server.js, ENV override possible)

## Common Patterns & Conventions

### Prisma Query Pattern
Always use `select` for partial responses (never return hashed passwords):
```javascript
const user = await prisma.users.findUnique({
  where: { user_id: decoded.user_id },
  select: { user_id: true, email: true, role: true }
});
```

### Relation Traversal
Access related data via Prisma relations (defined in schema):
```javascript
// course.service.js: Map course_categories → flatten to single category_name
course_categories: {
  select: { categories: { select: { category_name: true } } }
}
```

### Transaction Pattern (Multi-Step Operations)
From `auth.service.register`:
```javascript
const result = await prisma.$transaction(async (ts) => {
  const newUser = await ts.users.create({ data: {...} });
  if (role === "student") {
    await ts.students.create({ data: { user_id: newUser.user_id } });
  }
  return newUser;
});
```

### Route Organization
- Root router: `src/routes/index.js` (aggregates all sub-routers)
- Per-domain routers: `auth.routes.js`, `course.routes.js`, `student.routes.js`, etc.
- All mounted under `/api` prefix in server.js
- Pattern: `POST /api/auth/register`, `GET /api/courses/:courseId`

## Key Files to Understand
- `prisma/schema.prisma` - Data model & relationships
- `src/service/*.service.js` - Business logic exemplars
- `src/middleware/{checkAuth,checkRole}.js` - Authentication flow
- `src/helper/{handleError,handleResponse}.js` - Response/error contracts
- `src/routes/index.js` - Route structure

## Language & Localization
- Codebase uses **Vietnamese** error/success messages
- When adding endpoints, maintain bilingual or Vietnamese-primary messaging
- Example: "Thiếu thông tin đăng ký" (Missing registration info)
