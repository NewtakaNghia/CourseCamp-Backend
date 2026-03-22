# DATH-CNPM: Online Course Platform Backend

A robust, scalable backend for an online course platform built with **Express.js 5.x**, **Prisma ORM**, and **PostgreSQL**. The system implements role-based access control (RBAC) for Admin, Instructor, and Student roles, with a comprehensive course management workflow and payment integration.

## 📋 Table of Contents
- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Data Model](#data-model)
- [Setup & Installation](#setup--installation)
- [Database Management](#database-management)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Documentation](#api-documentation)
- [Key Architecture Patterns](#key-architecture-patterns)
- [Development Workflow](#development-workflow)
- [Contributing](#contributing)

---

## 🎯 Overview

DATH-CNPM is an end-to-end course platform backend that supports:
- **Multi-role system**: Admin, Instructor, Student
- **Course workflow**: Instructor creates → Admin approves → Course published
- **Student enrollment**: Registration, payment processing, course progress tracking
- **Learning content**: Modular curriculum with lessons and progress tracking
- **Payments**: Integration with VNPay payment gateway
- **Reviews & ratings**: Students can review and rate completed courses

---

## 🛠️ Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| **Runtime** | Node.js | ES6 (module type) |
| **Framework** | Express.js | 5.x |
| **ORM** | Prisma | 6.x |
| **Database** | PostgreSQL | Latest |
| **Authentication** | JWT + Bcrypt | 9.0.2, 6.0.0 |
| **OAuth** | Passport.js + Google OAuth 2.0 | 0.7.0, 2.0.0 |
| **Utilities** | Morgan, CORS, dotenv | Latest |
| **Dev Tools** | Nodemon, TypeScript | 3.1.10, 5.9.3 |

---

## ✨ Features

### Authentication & Authorization
- ✅ JWT-based authentication (1-hour expiry)
- ✅ Bcrypt password hashing
- ✅ Google OAuth 2.0 integration via Passport.js
- ✅ Role-based access control (RBAC)

### Course Management
- ✅ Instructors can create and manage courses
- ✅ Admin approval workflow before publishing
- ✅ Course categorization
- ✅ Structured content with modules and lessons
- ✅ Course metadata (duration, level, language, ratings)

### Student Features
- ✅ Course enrollment
- ✅ Progress tracking (lesson completion)
- ✅ Course reviews and ratings
- ✅ Payment history

### Payment Processing
- ✅ VNPay payment gateway integration
- ✅ Payment status tracking (pending, completed, failed, refunded)
- ✅ Multiple currency support (USD, VND)
- ✅ Transaction logging

---

## 🏗️ Architecture

The project follows a **strict layered architecture** for maintainability and separation of concerns:

```
Request → Controller → Service → Prisma → Database
                ↓
         Error Handling
         (Custom Errors)
                ↓
          Response Formatter
```

### Layer Responsibilities

**Controllers** (`src/controllers/`)
- Handle HTTP request/response cycle only
- Extract `req.body`, `req.params`, `req.query`
- Call appropriate service methods
- Propagate errors via `next(error)` middleware

**Services** (`src/service/`)
- Implement core business logic
- Execute Prisma database queries
- Throw custom error types
- Return structured response objects

**Prisma** (`src/config/prisma/`)
- Database access layer
- Singleton pattern for connection management
- Used directly in services via `prisma.$transaction()` for multi-step operations

### Error Handling
Custom error classes ensure consistent HTTP status codes:
```javascript
throw new BadRequestError("Email đã tồn tại");        // 400
throw new UnAuthorizedError("Token không hợp lệ");   // 401
throw new ForbiddenError("Không đủ quyền hạn");      // 403
throw new NotFoundError("Khóa học không tồn tại");   // 404
// Uncaught Error → 500 (via errorHandler middleware)
```

### Response Format
All API responses follow a unified structure:

**Success Response:**
```json
{
  "status": "OK",
  "code": 200,
  "message": "Lấy khóa học thành công",
  "meta": [...]
}
```

**Error Response:**
```json
{
  "status": "Error",
  "code": 400,
  "message": "Email đã tồn tại"
}
```

---

## 📁 Project Structure

```
DATH-CNPM/
├── prisma/
│   └── schema.prisma              # Data model definitions
├── src/
│   ├── config/
│   │   ├── passport/              # OAuth configuration
│   │   ├── prisma/
│   │   │   └── prisma.init.js    # Prisma singleton
│   │   └── vnpay/                 # Payment gateway config
│   ├── controllers/               # Request handlers
│   │   ├── auth.controller.js
│   │   ├── course.controller.js
│   │   ├── student.controller.js
│   │   ├── instructor.controller.js
│   │   ├── admin.controller.js
│   │   ├── payment.controller.js
│   │   └── user.controller.js
│   ├── service/                   # Business logic
│   │   ├── auth.service.js
│   │   ├── course.service.js
│   │   ├── student.service.js
│   │   ├── instructor.service.js
│   │   ├── admin.service.js
│   │   └── payment.service.js
│   ├── routes/                    # API route definitions
│   │   ├── index.js              # Main router aggregator
│   │   ├── auth.routes.js
│   │   ├── course.routes.js
│   │   └── ...
│   ├── middleware/                # Express middleware
│   │   ├── checkAuth.js          # JWT verification
│   │   └── checkRole.js          # RBAC enforcement
│   ├── helper/                    # Utility functions
│   │   ├── handleError.js        # Error formatter
│   │   └── handleResponse.js     # Response formatter
│   └── models/                    # TypeScript interfaces (if used)
├── server.js                      # Express app entry point
├── package.json                   # Dependencies
├── Dockerfile                     # Container configuration
├── .env.example                   # Environment template
├── create.sql                     # Database initialization
└── README.md                      # This file
```

---

## 🗄️ Data Model

### Core Entities

**users** (Base User Table)
- `user_id` (PK)
- `full_name`, `email` (unique), `password` (hashed)
- `role` (enum: student, instructor, admin)
- `avatar_url`, `date_of_birth`
- `created_at` (timestamp)

**students** (Student Profile)
- `user_id` (PK, FK → users)
- `ranking`, `bio`, `skills[]`, `interests[]`
- Relations: enrollments, payments, reviews

**instructors** (Instructor Profile)
- `user_id` (PK, FK → users)
- `bio`, `ranking`, `avg_rating`, `exp_years`
- `expertise_areas[]` (array of specializations)
- Relations: courses created

**courses** (Course Information)
- `course_id` (PK)
- `instructor_id` (FK → instructors)
- `title`, `description`, `price`, `is_free`
- `level` (enum: beginner, intermediate, advanced)
- `language`, `thumbnail_url`
- `estimated_duration_hours`, `rating`, `review_count`
- `status` (enum: pending, draft, published)
- Relations: modules, enrollments, payments, reviews, categories

**enrollments** (Student-Course Mapping)
- `enrollment_id` (PK)
- `student_id` (FK → students), `course_id` (FK → courses)
- `enrolled_at` (timestamp)
- `lesson_progress` (JSON - tracks completion)
- Uniqueness: One per (student_id, course_id) pair

**modules** (Course Content Structure)
- `module_id` (PK)
- `course_id` (FK → courses)
- `title`, `content_type`, `content_url`
- `duration_minutes`, `order_index`

**lessons** (Individual Lesson Items)
- `lesson_id` (PK)
- `module_id` (FK → modules)
- `title`, `description`, `order_index`
- `estimated_duration_hours`

**payments** (Payment Transactions)
- `payment_id` (PK)
- `student_id`, `course_id` (FKs)
- `amount`, `currency` (enum: USD, VND)
- `status` (enum: pending, completed, failed, refunded)
- `payment_gateway`, `transaction_code`
- `created_at`, `completed_at` (timestamps)

**reviews** (Course Reviews)
- `review_id` (PK)
- `student_id`, `course_id` (FKs)
- `rating` (float), `comment`
- `created_at` (timestamp)

**categories** (Course Tags)
- `category_id` (PK)
- `category_name` (unique)
- Relations: Many-to-many with courses via `course_categories`

---

## 🚀 Setup & Installation

### Prerequisites
- **Node.js**: v20 LTS or higher
- **PostgreSQL**: v14 or higher
- **npm**: v10 or higher
- **Git**: For version control

### Step 1: Clone Repository
```bash
git clone https://github.com/HK251-DATH-CPNM/DATH-CNPM.git
cd DATH-CNPM
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Create a `.env` file in the root directory:
```bash
cp .env.example .env  # If available, or create manually
```

See [Environment Variables](#environment-variables) section for all required variables.

### Step 4: Setup Database
```bash
# Pull schema from existing PostgreSQL database
npm run db:pull

# Generate Prisma Client
npm run db:generate
```

### Step 5: Start Development Server
```bash
npm run dev
```

The server will start on `http://localhost:3000/`

### Docker Setup (Optional)
```bash
# Build Docker image
docker build -t dath-cnpm:latest .

# Run container
docker run -p 3000:3000 --env-file .env dath-cnpm:latest
```

---

## 🗃️ Database Management

### Commands

**Pull Schema from Database**
```bash
npm run db:pull
```
Syncs your local Prisma schema with the running PostgreSQL database. Use after database schema changes.

**Generate Prisma Client**
```bash
npm run db:generate
```
Regenerates the Prisma Client library after schema modifications. **Required after any schema changes.**

**Test Database Connection**
```bash
npm run testDB
```
Runs database connection tests via script defined in `package.json`.

### Important Notes
- Database schema is managed manually (no migrations tracked yet)
- Always run `npm run db:generate` after any `db:pull` changes
- Use PostgreSQL's `create.sql` for initial database setup
- Prisma transactions are used for multi-step operations where atomicity is critical

### Example: Prisma Transaction
```javascript
const result = await prisma.$transaction(async (ts) => {
  const newUser = await ts.users.create({ data: {...} });
  if (role === "student") {
    await ts.students.create({ data: { user_id: newUser.user_id } });
  }
  return newUser;
});
```

---

## Environment Variables

Create a `.env` file with the following variables:

```ini
# Database Connection
DATABASE_URL="postgresql://user:password@localhost:5432/dath_cnpm"

# JWT Authentication
JWT_SECRET="your_super_secure_jwt_secret_key_here"

# Server Configuration
PORT=3000
NODE_ENV=development

# Google OAuth (Passport.js)
GOOGLE_CLIENT_ID="your_google_client_id"
GOOGLE_CLIENT_SECRET="your_google_client_secret"
GOOGLE_CALLBACK_URL="http://localhost:3000/api/auth/google/callback"

# VNPay Payment Gateway
VNPAY_TMN_CODE="your_vnpay_terminal_code"
VNPAY_SECRET_KEY="your_vnpay_secret_key"
VNPAY_API_URL="https://sandbox.vnpayment.vn"  # Use sandbox for testing

# Frontend Configuration (if applicable)
FRONTEND_URL="http://localhost:3001"

# Logging
LOG_LEVEL=debug
```

**Required Variables** (must be set):
- `DATABASE_URL`
- `JWT_SECRET`

**Optional but Recommended**:
- `PORT` (defaults to 3000)
- `NODE_ENV` (development, staging, production)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (for OAuth)
- `VNPAY_*` (for payment processing)

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with Nodemon auto-reload (port 3000) |
| `npm start` | Start production server |
| `npm run db:pull` | Sync Prisma schema with PostgreSQL database |
| `npm run db:generate` | Regenerate Prisma Client after schema changes |
| `npm run testDB` | Execute database connection tests |

---

## 📖 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Complete API Documentation
Detailed endpoint specifications, request/response examples, and authentication details are available in:

📑 **[API Documentation Spreadsheet](https://docs.google.com/spreadsheets/d/1ytcB9j4mqbcyqtkanP4SRyqqltRt5_RoaJOnrZx5eHc/edit?usp=sharing)**

### Quick Reference: Main Endpoints

**Authentication**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login (returns JWT)
- `GET /api/auth/google` - Google OAuth 2.0 initiation
- `GET /api/auth/google/callback` - Google OAuth 2.0 callback

**Courses**
- `GET /api/courses` - List all published courses
- `GET /api/courses/:courseId` - Get course details
- `POST /api/courses` - Create course (instructor only)
- `PUT /api/courses/:courseId` - Update course (instructor only)

**Students**
- `GET /api/student/enrollments` - Get student's enrolled courses
- `POST /api/student/enroll` - Enroll in a course

**Payments**
- `POST /api/payments/create-payment` - Initiate payment via VNPay
- `GET /api/payments/status` - Check payment status

**Admin**
- `GET /api/admin/courses/pending` - List pending courses for approval
- `PUT /api/admin/courses/:courseId/approve` - Approve course
- `PUT /api/admin/courses/:courseId/reject` - Reject course

---

## 🏛️ Key Architecture Patterns

### 1. Controller-Service Separation

**Controller** (Request handler)
```javascript
// auth.controller.js
export const register = async (req, res, next) => {
  try {
    const { email, password, full_name, role } = req.body;
    const result = await registerService(email, password, full_name, role);
    return handleSuccessResponse(res, 201, "Đăng ký thành công", result);
  } catch (error) {
    next(error);
  }
};
```

**Service** (Business logic)
```javascript
// auth.service.js
export const registerService = async (email, password, full_name, role) => {
  const existingUser = await prisma.users.findUnique({ where: { email } });
  if (existingUser) {
    throw new BadRequestError("Email đã tồn tại");
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = await prisma.users.create({
    data: { email, password: hashedPassword, full_name, role }
  });
  
  return handleSuccessResponse(201, "Đăng ký thành công", newUser);
};
```

### 2. Authentication Middleware

```javascript
// middleware/checkAuth.js
export const checkAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) throw new UnAuthorizedError("Token không tồn tại");
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    next(error);
  }
};
```

**Usage in routes:**
```javascript
router.get("/profile", checkAuth, getUserProfile);
```

### 3. Role-Based Access Control (RBAC)

```javascript
// middleware/checkRole.js
export const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError("Không đủ quyền hạn");
    }
    next();
  };
};
```

**Usage in routes:**
```javascript
router.post("/courses", checkAuth, checkRole(["instructor"]), createCourse);
```

### 4. Prisma Query Patterns

**Always use `select` to exclude sensitive data:**
```javascript
const user = await prisma.users.findUnique({
  where: { user_id: decoded.user_id },
  select: { 
    user_id: true, 
    email: true, 
    role: true
    // password NEVER included
  }
});
```

**Relation traversal:**
```javascript
const courseWithData = await prisma.courses.findUnique({
  where: { course_id: courseId },
  include: {
    instructors: true,
    course_categories: {
      select: { categories: { select: { category_name: true } } }
    },
    modules: true
  }
});
```

---

## Development Workflow

### 1. Feature Branch Workflow
```bash
# Create feature branch
git checkout -b feature/course-approval-workflow

# Make commits
git add .
git commit -m "feat: add course approval endpoint"

# Push to remote
git push origin feature/course-approval-workflow
```

### 2. Making Schema Changes
```bash
# After modifying prisma/schema.prisma:
npm run db:generate
npm run dev
```

### 3. Testing Endpoints
Use Postman, Insomnia, or cURL:
```bash
# Example: Get courses
curl -X GET http://localhost:3000/api/courses

# Example: Create course (with JWT token)
curl -X POST http://localhost:3000/api/courses \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"New Course","description":"..."}'
```

### 4. Database Reset (Development Only)
```bash
# Drop and recreate database
npm run db:pull    # This will sync with current DB state
# Or manually drop in PostgreSQL and re-run create.sql
```

---

## 🤝 Contributing

### Guidelines
1. Follow the controller → service → prisma layered architecture
2. Always throw custom error types from services
3. Use Vietnamese error messages for consistency
4. Never expose sensitive data (passwords, tokens) in responses
5. Add proper error handling with `next(error)` in controllers
6. Use Prisma `select` to filter response data
7. Commit messages follow conventional commits:
   - `feat:` - New feature
   - `fix:` - Bug fix
   - `docs:` - Documentation
   - `refactor:` - Code refactoring
   - `test:` - Testing

### Workflow
1. Create feature branch from `main`
2. Implement changes following architecture patterns
3. Test endpoints thoroughly
4. Create pull request with clear description
5. Address review comments
6. Merge after approval

---

## License

ISC License - See LICENSE file for details

---

## Support

For issues, questions, or suggestions, please open an issue on [GitHub](https://github.com/HK251-DATH-CPNM/DATH-CNPM/issues).

---

## Resources

- [Express.js Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [JWT.io](https://jwt.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [API Documentation](https://docs.google.com/spreadsheets/d/1ytcB9j4mqbcyqtkanP4SRyqqltRt5_RoaJOnrZx5eHc/edit?usp=sharing)

---

**Last Updated**: March 2026  
**Maintained by**: DATH Team  
**Repository**: https://github.com/HK251-DATH-CPNM/DATH-CNPM
