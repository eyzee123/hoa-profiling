# Implementation Guide & Best Practices

## 🏆 Core Principles

### 1. Clean Architecture
- **Separation of Concerns**: Controllers → Services → Repositories
- **Single Responsibility**: Each module handles one aspect
- **Dependency Injection**: Explicit dependencies, testable code

### 2. Security First
```typescript
// ✅ DO: Hash passwords
const hash = await hashPassword(plainPassword);

// ❌ DON'T: Store plain passwords
const hash = plainPassword;

// ✅ DO: Validate all inputs
const schema = z.object({ email: z.string().email() });

// ❌ DON'T: Trust user input blindly
const email = req.body.email;
```

### 3. Error Handling
```typescript
// ✅ DO: Use typed errors
throw new ValidationError('Invalid phone format', { field: 'phoneNumber' });

// ❌ DON'T: Generic errors
throw new Error('Something went wrong');
```

### 4. Database Design
```typescript
// ✅ DO: Use UUID primary keys (federation-ready)
id: String @id @default(uuid())

// ❌ DON'T: Use auto-incrementing integers
id: Int @id @default(autoincrement())

// ✅ DO: Include soft delete tracking
isActive: Boolean @default(true)

// ❌ DON'T: Hard delete data
// (Delete records permanently - risky for compliance)
```

## 🎯 Philippine-Specific Implementation

### Phone Number Validation
```typescript
// PH Format: +63XXXXXXXXXX or 09XXXXXXXXX
const PH_PHONE_REGEX = /^(\+63|0)9\d{9}$/;

export const validatePhoneNumber = (phone: string): boolean => {
  return PH_PHONE_REGEX.test(phone.replace(/[-\s]/g, ''));
};

// Valid: 09123456789, +639123456789
// Invalid: 081234567890, 639123456789
```

### Residency Type Mapping
```typescript
enum ResidencyType {
  OWNER        // Full owner (may have mortgage)
  TENANT       // Renting from owner
  CARETAKER    // Caretaker of property
}

// Impacts:
// - OWNER: Can vote in HOA elections
// - TENANT: HOA dues still required (owner responsibility)
// - CARETAKER: Limited HOA participation
```

### Disaster Preparedness Tagging
```typescript
enum DisasterTag {
  ELDERLY      // 60+ years old
  PWD          // Person with disability
  HIGH_RISK    // Medical/health conditions
  NONE
}

// Use Case: Emergency evacuation planning
// LGU Reports: Population vulnerability assessment
```

## 📊 Common Query Patterns

### Paginated Listing with Filtering
```typescript
// Backend Service
async listHomeowners(
  subdivisionId: string,
  filters?: { residencyType?: string },
  skip: number = 0,
  take: number = 20
) {
  const [data, total] = await Promise.all([
    prisma.homeowner.findMany({
      where: {
        subdivisionId,
        isActive: true,
        ...(filters?.residencyType && { residencyType: filters.residencyType })
      },
      skip,
      take,
      orderBy: { fullName: 'asc' }
    }),
    prisma.homeowner.count({
      where: { subdivisionId, isActive: true }
    })
  ]);
  
  return { data, total };
}

// Frontend Hook
async function fetchHomeowners(page = 1) {
  const skip = (page - 1) * 20;
  const response = await apiClient.get(
    `/homeowners?skip=${skip}&take=20&residencyType=OWNER`
  );
  return response.data.data;
}
```

### Statistics with Aggregations
```typescript
// Get property occupancy rate
async getPropertyStatistics(subdivisionId: string) {
  const [total, occupied, vacant] = await Promise.all([
    prisma.property.count({ where: { subdivisionId } }),
    prisma.property.count({ where: { subdivisionId, houseStatus: 'OCCUPIED' } }),
    prisma.property.count({ where: { subdivisionId, houseStatus: 'VACANT' } })
  ]);
  
  return {
    total,
    occupied,
    vacant,
    occupancyRate: ((occupied / total) * 100).toFixed(2)
  };
}
```

### Audit Logging
```typescript
// Log all user actions
async logAudit(
  subdivisionId: string,
  userId: string,
  action: string,
  entityType: string,
  entityId: string,
  changes?: any
) {
  await prisma.auditLog.create({
    data: {
      subdivisionId,
      userId,
      action,
      entityType,
      entityId,
      changes: changes ? JSON.stringify(changes) : null,
      ipAddress: req.ip
    }
  });
}
```

## 🧪 Testing Strategy

### Unit Testing Example
```typescript
// homeowner.service.test.ts
describe('HomeownerService', () => {
  it('should validate PH phone numbers', () => {
    expect(validatePhoneNumber('09123456789')).toBe(true);
    expect(validatePhoneNumber('+639123456789')).toBe(true);
    expect(validatePhoneNumber('081234567890')).toBe(false);
  });

  it('should reject duplicate ID numbers', async () => {
    await expect(
      service.createHomeowner({
        idNumber: 'existing-id',
        subdivisionId: 'sub-1',
        // ...rest of data
      })
    ).rejects.toThrow(ConflictError);
  });
});
```

### Integration Testing Example
```typescript
// homeowner.integration.test.ts
describe('POST /homeowners', () => {
  it('should create homeowner and return with JWT', async () => {
    const response = await request(app)
      .post('/api/homeowners')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: 'Juan',
        lastName: 'Dela Cruz',
        phoneNumber: '09123456789',
        residencyType: 'OWNER'
      });

    expect(response.status).toBe(201);
    expect(response.body.data.id).toBeDefined();
  });
});
```

## 🚀 Performance Optimization

### Database Indexing
```prisma
// Add indexes for frequently queried columns
model Homeowner {
  // ...fields...
  
  @@index([subdivisionId, fullName])  // For search queries
  @@index([subdivisionId, isActive])  // For filtering
  @@unique([subdivisionId, idNumber]) // For duplicate prevention
}

model Payment {
  // ...fields...
  
  @@index([subdivisionId, status, paymentDate])  // For reporting
}
```

### N+1 Query Prevention
```typescript
// ✅ DO: Use include/select to fetch relations
const homeowners = await prisma.homeowner.findMany({
  include: {
    properties: true,
    hoaMember: true,
    households: { include: { members: true } }
  }
});

// ❌ DON'T: Load relations in loops
const homeowners = await prisma.homeowner.findMany();
for (const owner of homeowners) {
  const properties = await prisma.property.findMany({
    where: { homeownerId: owner.id }
  });
  // N queries instead of 1!
}
```

### Caching Strategy
```typescript
// Cache subdivision settings
const CACHE_TTL = 3600; // 1 hour
let subdivisionCache: Map<string, any> = new Map();

async function getSubdivision(id: string) {
  if (subdivisionCache.has(id)) {
    return subdivisionCache.get(id);
  }
  
  const sub = await prisma.subdivision.findUnique({ where: { id } });
  subdivisionCache.set(id, sub);
  
  setTimeout(() => subdivisionCache.delete(id), CACHE_TTL * 1000);
  return sub;
}
```

## 📝 Code Quality Standards

### TypeScript Strict Mode
```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true
  }
}
```

### Linting & Formatting
```bash
# ESLint configuration (.eslintrc)
{
  "parser": "@typescript-eslint/parser",
  "rules": {
    "no-console": "warn",
    "prefer-const": "error",
    "no-var": "error"
  }
}

# Run linting
npm run lint

# Auto-format code
npm run format
```

### Comment Standards
```typescript
/**
 * Create a new homeowner record (PH citizen focus)
 * 
 * @param data - Homeowner creation payload
 * @param data.phoneNumber - PH format validation required
 * @param data.idNumber - Optional but recommended for KYC
 * @returns Created homeowner entity
 * @throws ValidationError - If phone format invalid
 * @throws ConflictError - If ID already registered
 */
async createHomeowner(data: CreateHomeownerDTO): Promise<Homeowner> {
  // Implementation...
}
```

## 🚢 Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database migrations tested
- [ ] SSL certificates configured
- [ ] Rate limiting enabled
- [ ] CORS configured for production

### Environment Configuration
```env
# .env.production
NODE_ENV=production
DATABASE_URL=postgresql://...production-db...
JWT_SECRET=generate-long-random-secret-key
CORS_ORIGIN=https://yourdomain.com
LOG_LEVEL=info
```

### Monitoring & Logging
```typescript
// Set up Winston for production logging
logger.log({
  level: 'info',
  message: 'User login',
  user: userId,
  timestamp: new Date(),
  ip: req.ip
});

// Monitor errors
logger.error({
  level: 'error',
  message: err.message,
  stack: err.stack,
  context: { userId, action }
});
```

## 🔐 Security Hardening

### Input Validation
```typescript
// Always validate and sanitize
const homeownerSchema = z.object({
  firstName: z.string().min(2).max(50),
  phoneNumber: z.string().regex(PH_PHONE_REGEX),
  email: z.string().email().optional()
});

// Sanitize before database insert
const validated = homeownerSchema.parse(req.body);
```

### CORS Configuration
```typescript
app.use(cors({
  origin: process.env.CORS_ORIGIN.split(','),
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### Rate Limiting
```typescript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later.'
});

app.use('/api/', limiter);
```

---

**See ARCHITECTURE.md for system design details**
**See API_DOCUMENTATION.md for API specifications**
