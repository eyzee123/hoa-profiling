# HOA Profiling System - System Architecture

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT LAYER (Next.js)                   │
│  ┌──────────────┐ ┌──────────┐ ┌─────────────────────────┐ │
│  │   Pages      │ │Components│ │  Store (Zustand)        │ │
│  └──────────────┘ └──────────┘ └─────────────────────────┘ │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/API
                       ▼
┌─────────────────────────────────────────────────────────────┐
│          API GATEWAY & MIDDLEWARE (Express)                 │
│  ┌──────────────┐ ┌────────┐ ┌──────────────────────────┐  │
│  │ Auth Middleware  │Error  │  Logging & Validation    │  │
│  └──────────────┘ └────────┘ └──────────────────────────┘  │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│            SERVICE LAYER (Business Logic)                   │
│  ┌──────────┐ ┌──────────┐ ┌────────┐ ┌──────────────────┐ │
│  │   Auth   │ │Homeowner │ │Property│ │ Reports Service  │ │
│  └──────────┘ └──────────┘ └────────┘ └──────────────────┘ │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│            PERSISTENCE LAYER (Prisma)                       │
│         ┌────────────────────────────────────────┐          │
│         │ ORM & Database Abstraction             │          │
│         └────────────────────────────────────────┘          │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
        ┌──────────────────────────────────────┐
        │   PostgreSQL Database               │
        │   (Schema in schema.prisma)         │
        └──────────────────────────────────────┘
```

## 📊 Database Schema (PH-Specific)

### Core Entities
1. **Subdivision** - Manages multiple subdivisions with branding
2. **User** - Role-based access control (HOA President, Secretary, Treasurer, Admin, LGU Viewer)
3. **Homeowner** - PH-specific fields (phone format, ID type, residency type)
4. **Property** - Lot information with status tracking
5. **Household** - Family units with disaster preparedness tags
6. **HOAMember** - Enrollment and dues tracking
7. **Payment** - Dues payment records with method (GCash, Maya, Bank)
8. **Vehicle** - Parking management and registration
9. **Violation** - Compliance and violation tracking
10. **AuditLog** - Complete audit trail

### Key Design Decisions
- **UUIDs** for all primary keys (security, federation-ready)
- **Soft deletes** via `isActive` fields for compliance
- **Multi-tenant** design via `subdivisionId` on all tables
- **Timezone-aware** timestamps with PostgreSQL
- **Enumerated types** for PH-specific values

## 🔐 Authentication & Authorization

### JWT-Based Architecture
```
┌──────────────┐
│   Login      │
└──────┬───────┘
       │
       ▼
┌──────────────────────────────────────────┐
│ Validate credentials                     │
│ Hash password with bcryptjs (10 rounds)  │
└──────┬───────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────┐
│ Generate JWT token (7-day expiry)        │
│ Payload: {id, email, role, subdivisionId}
└──────┬───────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────┐
│ Return token to client                   │
│ Stored in auth store (Zustand)           │
└──────────────────────────────────────────┘
```

### Role-Based Access Control
```typescript
HOA_PRESIDENT
  ├─ All CRUD operations
  ├─ Approve payments
  └─ View all reports

HOA_SECRETARY
  ├─ Create/Edit homeowners & properties
  ├─ Record violations
  └─ View own submissions

HOA_TREASURER
  ├─ Record payments
  ├─ View payment reports
  └─ Generate compliance reports

SUBDIVISION_ADMIN
  ├─ Manage users
  ├─ Full system access
  └─ Configure settings

BARANGAY_LGU_VIEWER
  ├─ Read-only access
  ├─ View reports only
  └─ No edit permissions
```

## 🚀 API Design

### RESTful Conventions
```
POST   /api/auth/login              - User login
POST   /api/auth/register           - User registration
GET    /api/auth/me                 - Current user

POST   /api/homeowners              - Create homeowner
GET    /api/homeowners              - List homeowners (paginated)
GET    /api/homeowners/:id          - Get single homeowner
PATCH  /api/homeowners/:id          - Update homeowner
DELETE /api/homeowners/:id          - Soft delete homeowner

POST   /api/properties              - Create property
GET    /api/properties              - List properties
GET    /api/properties/:id          - Get property details
GET    /api/properties/stats/overview - Property statistics
PATCH  /api/properties/:id          - Update property

GET    /api/reports/homeowner-master-list - Export homeowner list
GET    /api/reports/occupancy-report      - Occupancy statistics
GET    /api/reports/payment-compliance    - Payment status report
GET    /api/reports/disaster-preparedness - Vulnerable population
POST   /api/reports/export-pdf            - Generate PDF
```

### Response Format (Standardized)
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { },
  "pagination": {
    "total": 100,
    "skip": 0,
    "take": 20
  }
}
```

### Error Handling (Centralized)
```json
{
  "success": false,
  "message": "Validation error",
  "details": {
    "phoneNumber": "Invalid Philippine phone number format"
  }
}
```

## 🧩 Module Architecture

### Backend Module Structure
```
src/modules/
├── auth/              # Authentication & JWT
│   ├── auth.service.ts
│   ├── auth.controller.ts
│   └── auth.routes.ts
├── homeowners/        # Homeowner management (PH-specific validation)
│   ├── homeowner.service.ts
│   ├── homeowner.controller.ts
│   └── homeowner.routes.ts
├── properties/        # Property & lot management
├── hoa/              # HOA membership & governance
├── reports/          # Report generation & export
└── households/       # Family units & disaster tags
```

### Frontend Component Structure
```
src/
├── app/              # Next.js pages (App Router)
│   ├── (auth)/       # Public routes (login, register)
│   ├── dashboard/    # Main dashboard
│   ├── homeowners/   # Homeowner management
│   ├── properties/   # Property management
│   ├── reports/      # Report generation
│   └── settings/     # Configuration
├── components/
│   ├── ui/           # Reusable components (Button, Card, Input)
│   ├── forms/        # Form components (LoginForm, HomeownerForm)
│   └── tables/       # Data table component
├── store/            # Zustand stores
│   └── authStore.ts
├── hooks/            # Custom hooks
│   └── useAuth.ts
├── lib/              # Utilities
│   ├── apiClient.ts  # Axios with auth interceptor
│   └── validationSchemas.ts  # Zod schemas
└── types/            # TypeScript type definitions
```

## 🔄 Data Flow Example: Creating a Homeowner

```
┌─────────────────────────────────────────────────┐
│ Frontend: HomeownerForm                         │
│ - User fills form                               │
│ - Zod validation on client                      │
│ - POST to /api/homeowners                       │
└────────┬────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────┐
│ Backend: homeowner.controller.create()          │
│ - Extract subdivisionId from JWT                │
│ - Validate input                                │
│ - Call HomeownerService.createHomeowner()       │
└────────┬────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────┐
│ Backend: homeowner.service.ts                   │
│ - Validate PH phone format                      │
│ - Check for duplicate ID numbers                │
│ - Call Prisma to create record                  │
│ - Log audit trail                               │
└────────┬────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────┐
│ Database: INSERT homeowner row                  │
│ - UUID primary key generated                    │
│ - Timestamps auto-set                           │
│ - Constraints enforced                          │
└────────┬────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────┐
│ Frontend: Update state + UI                     │
│ - Close form modal                              │
│ - Refresh homeowner list                        │
│ - Show success notification                     │
└─────────────────────────────────────────────────┘
```

## 🚨 Error Handling Strategy

### Multi-Layer Validation
1. **Client-side**: Zod schema validation
2. **Request-level**: Express middleware validation
3. **Service-level**: Business logic validation
4. **Database-level**: PostgreSQL constraints

### Centralized Error Handler
```typescript
// All errors caught and standardized
errorHandler middleware
↓
Classify error type
↓
Return appropriate HTTP status + message
```

## 📈 Scalability Considerations

### Horizontal Scaling
- Stateless API servers (JWT tokens)
- Database pooling (Prisma)
- Load balancer for multiple backend instances

### Performance Optimization
- Pagination on all list endpoints
- Database indexes on frequently queried fields
- Caching strategy (Redis optional)
- Lazy-loading in frontend

### Multi-Tenancy
- All queries filtered by `subdivisionId`
- Subdivision context in JWT token
- Database-level isolation

## 🛠️ Development Workflow

### Local Setup
1. Clone repository
2. Install backend: `cd backend && npm install`
3. Install frontend: `cd frontend && npm install`
4. Create `.env` files from `.env.example`
5. Setup PostgreSQL database
6. Run migrations: `npm run db:migrate`
7. Start backend: `npm run dev`
8. Start frontend: `npm run dev`

### Deployment
1. Backend: Node.js server (Heroku, AWS, DigitalOcean)
2. Frontend: Vercel, Netlify, or self-hosted
3. Database: PostgreSQL (managed services recommended)

---

**Next Steps**: See API_DOCUMENTATION.md for detailed endpoint specs
