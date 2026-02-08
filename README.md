# 🏘️ Philippine HOA Profiling System

A modern, production-ready web application for Subdivision & Homeowners Association (HOA) Profiling in the Philippines. Built for HOA administrators, barangay officials, and LGU coordination.

## ✨ Features

- **Homeowner & Household Management** - Complete profile tracking with PH-specific fields
- **Property & Lot Management** - Block/lot information, occupancy status, ownership tracking
- **HOA Membership & Governance** - Dues tracking, membership status, violation records
- **Payment Management** - Multiple payment methods (GCash, Maya, Bank), compliance tracking
- **Reports & Analytics** - Occupancy rates, payment compliance, barangay submissions
- **Role-Based Access Control** - 5 user roles with granular permissions
- **Disaster Preparedness Tagging** - Elderly, PWD, high-risk household tracking
- **Multi-Subdivision Support** - Single system supports multiple HOAs
- **Audit Logging** - Complete action trail for compliance
- **Responsive Design** - Works on desktop, tablet, mobile
- **Easy Branding** - Customize colors, logos per subdivision

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **React 18** with TypeScript
- **Tailwind CSS** - Responsive styling
- **Zustand** - State management
- **React Hook Form + Zod** - Form validation
- **Axios** - HTTP client

### Backend
- **Node.js + Express** - REST API
- **TypeScript** - Type safety
- **PostgreSQL** - RDBMS
- **Prisma** - ORM & migrations
- **JWT** - Authentication
- **Winston** - Logging

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Local development
- **PostgreSQL** - Database

## 📋 Prerequisites

- **Node.js** v18+ and npm/yarn
- **PostgreSQL** v14+ (or Docker)
- **Git**

## 🚀 Quick Start

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/hoa-profiling.git
cd hoa-profiling
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Configure DATABASE_URL in .env
# DATABASE_URL="postgresql://user:password@localhost:5432/hoa_profiling_db"

# Run database migrations
npm run db:migrate

# Seed sample data
npm run db:seed

# Start development server
npm run dev
```

Server runs on `http://localhost:5000`

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Configure API URL (should match backend)
# NEXT_PUBLIC_API_URL="http://localhost:5000/api"

# Start development server
npm run dev
```

Frontend runs on `http://localhost:3000`

### 4. Access Application

- **URL**: http://localhost:3000
- **Demo Email**: demo@hoa.ph
- **Demo Password**: demo123

## 🐳 Docker Setup (Optional)

### Start All Services
```bash
docker-compose up -d
```

This starts:
- PostgreSQL on port 5432
- Backend API on port 5000
- Frontend on port 3000

### Stop Services
```bash
docker-compose down
```

## 📚 Project Structure

```
hoa-profiling/
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/          # JWT & authentication
│   │   │   ├── homeowners/    # Homeowner CRUD
│   │   │   ├── properties/    # Property/lot management
│   │   │   ├── hoa/           # HOA membership
│   │   │   ├── households/    # Family units
│   │   │   └── reports/       # Report generation
│   │   ├── middleware/         # Auth, logging, errors
│   │   ├── config/             # Configuration
│   │   └── utils/              # JWT, password, errors
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.ts             # Sample data
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/                # Next.js pages
│   │   ├── components/
│   │   │   ├── ui/             # Reusable components
│   │   │   ├── forms/          # Form components
│   │   │   └── tables/         # Data table
│   │   ├── store/              # Zustand store
│   │   ├── hooks/              # Custom hooks
│   │   ├── lib/                # Utilities
│   │   └── styles/             # Tailwind styles
│   └── package.json
│
├── ARCHITECTURE.md             # System design
├── API_DOCUMENTATION.md        # API specs
├── BEST_PRACTICES.md           # Code standards
├── docker-compose.yml          # Docker setup
└── README.md                   # This file
```

## 🔑 User Roles

### HOA President
- Full system access
- Approve payments
- Review violations
- Generate reports
- Manage users

### HOA Secretary
- Create/edit homeowners
- Record violations
- View reports
- Cannot delete users

### HOA Treasurer
- Record payments
- View payment reports
- Generate compliance reports
- View homeowner/property data

### Subdivision Admin
- Manage all users
- Configure settings
- Full system access

### Barangay/LGU Viewer
- Read-only access
- View population reports
- Export to barangay systems

## 📊 Database Schema Highlights

### Core Entities
- **Subdivision** - Multi-tenant support
- **User** - Role-based access
- **Homeowner** - PH-specific profiles
- **Property** - Lot tracking
- **Household** - Family units with disaster tags
- **HOAMember** - Membership & dues
- **Payment** - Dues transactions
- **Vehicle** - Parking management
- **Violation** - Compliance tracking
- **AuditLog** - Compliance audit

### Key PH Features
- Phone number validation (09XXXXXXXXX, +639XXXXXXXXX)
- ID types (TIN, SSS, GSIS, Driver's License)
- Residency types (Owner, Tenant, Caretaker)
- Disaster preparedness tags (Elderly, PWD, High-risk)
- Payment methods (GCash, Maya, Bank, Cash)

## 🔐 Authentication

### JWT Flow
1. User submits email/password
2. Backend validates credentials
3. JWT token issued (7-day expiry)
4. Token stored in Zustand store
5. Token included in API requests
6. Automatic logout on token expiry

### Password Security
- bcryptjs hashing (10 rounds)
- No plaintext storage
- Secure comparison

## 🧪 API Examples

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@hoa.ph",
    "password": "password123"
  }'
```

### Create Homeowner
```bash
curl -X POST http://localhost:5000/api/homeowners \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "phoneNumber": "09123456789",
    "residencyType": "OWNER"
  }'
```

See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for full API reference.

## 📈 Development Workflow

### Running Tests
```bash
cd backend
npm test

cd ../frontend
npm test
```

### Linting & Formatting
```bash
# Backend
cd backend
npm run lint
npm run format

# Frontend
cd frontend
npm run lint
npm run format
```

### Database Migrations
```bash
cd backend

# Create new migration
npm run db:migrate -- --name add_new_field

# View current schema
npx prisma studio

# Generate Prisma client
npm run db:generate
```

## 🚀 Deployment

### Environment Variables Required
```env
# Backend
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://...
JWT_SECRET=your-long-random-secret
CORS_ORIGIN=https://yourdomain.com

# Frontend
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Recommended Hosting
- **Frontend**: Vercel, Netlify, AWS Amplify
- **Backend**: Heroku, Railway, DigitalOcean, AWS
- **Database**: AWS RDS, Railway, Vercel Postgres

### Deploy to Vercel (Frontend)
```bash
npm i -g vercel
vercel --prod
```

### Deploy to Railway (Backend)
```bash
railway up
```

## 📖 Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) - System design & data flow
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - Complete API reference
- [BEST_PRACTICES.md](BEST_PRACTICES.md) - Code standards & patterns

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Ensure PostgreSQL is running
# Check DATABASE_URL in .env
# Run migrations: npm run db:migrate
```

### API Not Responding
```bash
# Check backend server: http://localhost:5000/health
# Verify CORS_ORIGIN in backend .env
# Check network tab in browser DevTools
```

### Login Not Working
```bash
# Verify default user exists
npm run db:seed
# Check JWT_SECRET value
# Verify token in browser storage
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

MIT License - see LICENSE file

## 🙏 Support

For issues, feature requests, or questions:
- GitHub Issues: https://github.com/yourusername/hoa-profiling/issues
- Email: support@hoaprofiling.ph

## 🎯 Roadmap

- [ ] GIS/Map integration (PostGIS)
- [ ] Online payment gateway (GCash, Maya API)
- [ ] Barangay emergency reporting
- [ ] SMS notifications
- [ ] Mobile app (React Native)
- [ ] AI-assisted population analytics
- [ ] Multi-language support (PH English, Tagalog)

## 📞 Contact

**Email**: admin@hoaprofiling.ph  
**Website**: www.hoaprofiling.ph  
**Facebook**: /hoaprofilingph

---

**Built with ❤️ for Philippine Communities**

*Last Updated: February 2024*
