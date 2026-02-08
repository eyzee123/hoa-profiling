# Quick Reference & Setup Checklist

## 🚀 5-Minute Quick Start

### Prerequisites Check
- [ ] Node.js v18+ installed (`node --version`)
- [ ] PostgreSQL running (or Docker)
- [ ] Git installed

### Backend Setup (3 minutes)
```bash
cd backend
npm install
cp .env.example .env
# Edit .env: DATABASE_URL = your-postgres-connection
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```
✅ Backend ready at `http://localhost:5000/health`

### Frontend Setup (2 minutes)
```bash
cd ../frontend
npm install
cp .env.example .env
npm run dev
```
✅ Frontend ready at `http://localhost:3000`

### First Login
- Email: `demo@hoa.ph`
- Password: `demo123`

---

## 📋 Folder Quick Navigation

```
backend/
├── src/modules/
│   └── homeowners/homeowner.service.ts    ← Main business logic
│   └── properties/property.service.ts     ← Property CRUD
│   └── auth/auth.service.ts               ← JWT logic
├── middleware/auth.ts                      ← Permission checks
└── utils/errors.ts                         ← Error types

frontend/
├── app/homeowners/page.tsx                 ← Homeowner list page
├── components/forms/HomeownerForm.tsx      ← Form component
├── store/authStore.ts                      ← Auth state
└── lib/validationSchemas.ts                ← Zod schemas
```

---

## 🔧 Common Commands

### Backend
```bash
# Development
npm run dev         # Start with hot reload

# Database
npm run db:migrate  # Run migrations
npm run db:seed     # Load sample data
npm run db:generate # Regenerate Prisma client

# Code Quality
npm run lint        # Check code
npm run format      # Auto-format code

# Production
npm run build       # Compile TypeScript
npm start           # Start compiled server
```

### Frontend
```bash
# Development
npm run dev         # Start dev server

# Production
npm run build       # Build for production
npm start           # Start production server

# Code Quality
npm run lint        # Check code
npm run format      # Auto-format code
```

---

## 🗄️ Database Quick Reference

### Connection String
```env
# PostgreSQL
DATABASE_URL="postgresql://user:password@localhost:5432/hoa_profiling_db"

# Railway (production)
DATABASE_URL="postgresql://user:pass@railway-host:5432/db"
```

### Common Queries (Prisma)
```typescript
// Get all homeowners in subdivision
const homeowners = await prisma.homeowner.findMany({
  where: { subdivisionId }
});

// Get homeowner with all relations
const homeowner = await prisma.homeowner.findUnique({
  where: { id },
  include: {
    properties: true,
    households: { include: { members: true } },
    hoaMember: true
  }
});

// Get property statistics
const stats = await prisma.property.groupBy({
  by: ['houseStatus'],
  where: { subdivisionId },
  _count: true
});
```

### Prisma Studio (Visual DB Browser)
```bash
npx prisma studio
# Opens http://localhost:5555
```

---

## 🔐 Environment Variables Reference

### Backend (.env)
```env
# Server
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/hoa_profiling_db

# JWT
JWT_SECRET=change-this-to-a-long-random-string
JWT_EXPIRY=7d

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:3001

# Logging
LOG_LEVEL=debug
```

### Frontend (.env)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=HOA Profiling System
```

---

## 🧪 Testing API Endpoints

### Login & Get Token
```bash
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@hoa.ph",
    "password": "demo123"
  }' | jq -r '.data.token')

echo $TOKEN
```

### Create Homeowner
```bash
curl -X POST http://localhost:5000/api/homeowners \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "phoneNumber": "09123456789",
    "residencyType": "OWNER"
  }'
```

### List Homeowners
```bash
curl http://localhost:5000/api/homeowners \
  -H "Authorization: Bearer $TOKEN"
```

### Get Property Stats
```bash
curl http://localhost:5000/api/properties/stats/overview \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🐛 Troubleshooting Guide

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432

Solution:
1. Ensure PostgreSQL is running
2. Check DATABASE_URL in .env
3. Try: sudo service postgresql start (Linux)
4. Or use Docker: docker run -d -p 5432:5432 ... postgres
```

### Port Already in Use
```
Error: listen EADDRINUSE :::5000

Solution:
1. Kill process: lsof -ti:5000 | xargs kill -9
2. Or change PORT in .env
```

### JWT Token Invalid
```
Error: Invalid token

Solution:
1. Login again: POST /auth/login
2. Clear browser cookies
3. Check token not expired
4. Verify JWT_SECRET matches in backend
```

### CORS Error
```
Error: Access denied by CORS policy

Solution:
1. Check CORS_ORIGIN in backend .env
2. Add http://localhost:3000 if missing
3. Restart backend after change
```

---

## 📁 File Creation Checklist

### Required Files to Create
- [ ] backend/.env (from .env.example)
- [ ] frontend/.env (from .env.example)
- [ ] Backend database migrations (auto with Prisma)

### Important Files NOT to Commit
- [ ] backend/.env (add to .gitignore ✅)
- [ ] frontend/.env (add to .gitignore ✅)
- [ ] node_modules/ (✅ already ignored)
- [ ] .next/ directory (✅ already ignored)
- [ ] dist/ build outputs (✅ already ignored)

---

## 🎨 Customization Points

### Branding
```typescript
// frontend/src/themes/colors.ts
export const colors = {
  primary: '#3B82F6',      // Change in Settings
  accent: '#10B981',       // Change in Settings
  logo: '/logo.png'        // Upload in Settings
};
```

### User Roles
```typescript
// backend/src/modules/auth/roles.ts
export const PERMISSIONS = {
  HOA_PRESIDENT: ['create', 'read', 'update', 'delete'],
  HOA_SECRETARY: ['create', 'read', 'update'],
  // ... add more as needed
};
```

### Validation Rules
```typescript
// frontend/src/lib/validationSchemas.ts
export const homeownerSchema = z.object({
  phoneNumber: z.string().regex(PH_PHONE_REGEX),
  // Customize validators here
});
```

---

## 📊 Project Statistics

| Metric | Count |
|--------|-------|
| Backend Source Files | 15+ |
| Frontend Pages | 6 |
| UI Components | 8 |
| API Endpoints | 20+ |
| Database Tables | 10 |
| TypeScript Files | 40+ |
| Lines of Code | 5,000+ |
| Error Types | 7 |
| User Roles | 5 |
| Documentation Pages | 5 |

---

## 🔄 Deployment Checklist

### Pre-Deployment
- [ ] All tests passing (`npm test`)
- [ ] No linting errors (`npm run lint`)
- [ ] Database migrations tested
- [ ] Environment variables configured
- [ ] SSL certificates ready
- [ ] Database backups configured

### Backend Deployment
- [ ] Build: `npm run build`
- [ ] Test build: `npm start`
- [ ] Set environment variables
- [ ] Run migrations: `npm run db:migrate` (if needed)
- [ ] Monitor: Check logs for errors

### Frontend Deployment
- [ ] Build: `npm run build`
- [ ] Test build: `npm start`
- [ ] Verify API_URL points to production

### Post-Deployment
- [ ] Test login flow
- [ ] Test create homeowner flow
- [ ] Verify database connectivity
- [ ] Check error logging
- [ ] Monitor performance

---

## 🆘 Support Contacts

For issues, see:

1. **README.md** - Setup & features
2. **ARCHITECTURE.md** - System design
3. **API_DOCUMENTATION.md** - Endpoint specs
4. **BEST_PRACTICES.md** - Code standards

---

## 📱 Example: Creating Homeowner Flow

```
USER INPUT (Frontend)
    ↓
Zod Validation (client-side)
    ↓
POST /homeowners (with JWT token)
    ↓
Express receives request
    ↓
Auth middleware validates token
    ↓
HomeownerController.create()
    ↓
HomeownerService.createHomeowner()
    ↓
Validate PH phone format
    ↓
Check for duplicate ID
    ↓
Prisma creates database record
    ↓
Log to AuditTable
    ↓
Return 201 response
    ↓
Frontend updates state
    ↓
UI shows success message
```

---

## 💾 Backup & Recovery

### Database Backup
```bash
# Backup
pg_dump hoa_profiling_db > backup.sql

# Restore
psql hoa_profiling_db < backup.sql
```

### Git Strategy
```bash
# Always commit working code
git commit -m "feat: add homeowner validation"

# Tag releases
git tag -a v1.0.0 -m "First release"

# Never commit .env files
echo ".env" >> .gitignore
```

---

**Last Updated**: February 2024
**Maintained by**: HOA Profiling Team
**Version**: 1.0.0
