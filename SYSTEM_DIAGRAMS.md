# System Integration & Workflow Diagrams

## 🔄 Complete User Flow: Login to Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│                      USER LOGIN FLOW                            │
└─────────────────────────────────────────────────────────────────┘

    Frontend                           Backend                 Database
    ════════                           ═══════                ════════

┌──────────────┐
│ Login Page   │
└──────┬───────┘
       │ Enter credentials
       ▼
┌──────────────────────────────┐
│ LoginForm Component          │
│ - Zod validation (client)    │
│ - Check email format         │
│ - Check password length      │
└──────┬───────────────────────┘
       │ Valid? 
       ├─ No ──► Show error
       │
       └─ Yes
           │
           ├─────────────────────────────────────────────┐
           │ POST /api/auth/login                        │
           │ Body: { email, password }                   │
           │                                              │
           │                    ┌──────────────────────┐  │
           │                    │ AuthController       │  │
           │                    │ .login()             │  │
           │                    └──────┬───────────────┘  │
           │                           │                   │
           │                    ┌──────▼───────────────┐  │
           │                    │ AuthService          │  │
           │                    │ .login(credentials)  │  │
           │                    ├──────────────────────┤  │
           │                    │ 1. Find user by      │  │
           │                    │    email             │  │
           │                    └──────┬───────────────┘  │
           │                           │                   │
           │                           ├─── Query ────────────┐
           │                           │ SELECT * FROM        │
           │                           │ "User" WHERE         │
           │                           │ email = $1           │
           │                           │                      │
           │                           │ ◄──── Return User ─┐
           │                    ┌──────▼────────┐          │
           │                    │ 2. Verify     │          │
           │                    │    password   │          │
           │                    │ bcrypt.       │          │
           │                    │ compare()     │          │
           │                    └──────┬────────┘          │
           │                           │                   │
           │                    ┌──────▼────────┐          │
           │                    │ 3. Generate   │          │
           │                    │    JWT token  │          │
           │                    │ sign(payload, │          │
           │                    │ secret)       │          │
           │                    └──────┬────────┘          │
           │                           │                   │
           │    ◄────────────────────────────────────────── │
           │    Response: 200 OK                            │
           │    {                                            │
           │      token: "eyJhbGc...",                       │
           │      user: { id, email, role,... }             │
           │    }                                            │
           │                                              │
           └─────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────┐
│ Zustand AuthStore    │
│ setToken(token)      │
│ setUser(user)        │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Save to localStorage │
│ auth_token           │
│ auth_user            │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Navigate to          │
│ /dashboard           │
└──────────────────────┘
```

---

## 📊 Data Hierarchy: Homeowner to HOA Statistics

```
┌─────────────────────────────────────────────────────┐
│ SUBDIVISION                                         │
│ "Pag-Asa Homes" (Las Piñas)                        │
└────────────────┬────────────────────────────────────┘
                 │
      ┌──────────┼──────────┐
      │          │          │
      ▼          ▼          ▼
   HOMEOWNER  HOMEOWNER  HOMEOWNER
   "Juan"     "Maria"    "Pedro"
      │          │          │
      ├──────────┤          │
      │          │          │
      ▼          ▼          ▼
   PROPERTY  PROPERTY   PROPERTY
   Block1    Block1     Block2
   Lot15     Lot16      Lot5
      │          │          │
      └──────────┼──────────┘
                 │
        ┌────────▼────────┐
        │ HOA STATISTICS  │
        ├─────────────────┤
        │ Total: 3        │
        │ Occupied: 3     │
        │ Vacant: 0       │
        │ Rate: 100%      │
        └─────────────────┘
```

---

## 🔐 Role-Based Access Control Decision Tree

```
┌─────────────────────────────┐
│ User Makes Request          │
│ POST /api/homeowners        │
└────────────┬────────────────┘
             │
    ┌────────▼────────┐
    │ Extract Token   │
    │ from header     │
    └────────┬────────┘
             │
    ┌────────▼─────────────────┐
    │ Verify Token             │
    │ jwt.verify(token, secret)│
    └────────┬──────────────────┘
             │
         ┌───┴────┐
         │         │
      Valid?   Invalid?
         │         │
         │         ▼
         │    ┌────────────┐
         │    │ 401 Error  │
         │    │"Unauthorized│
         │    └────────────┘
         │
         ▼
    ┌─────────────────┐
    │ Get User Role   │
    │ from JWT payload│
    └────────┬────────┘
             │
    ┌────────▼──────────────────┐
    │ Check Against Required    │
    │ Roles for Endpoint        │
    │ ['HOA_PRESIDENT',         │
    │  'HOA_SECRETARY',         │
    │  'SUBDIVISION_ADMIN']     │
    └────────┬──────────────────┘
             │
         ┌───┴──────┐
         │           │
      Role OK?    Role Not OK?
         │           │
         │           ▼
         │      ┌───────────────┐
         │      │ 403 Error     │
         │      │ "Forbidden"   │
         │      └───────────────┘
         │
         ▼
    ┌──────────────┐
    │ Allowed!     │
    │ Continue to  │
    │ Controller   │
    └──────────────┘
```

---

## 💾 Database Query Pattern: List with Pagination

```
Frontend Request
         │
         │ GET /api/homeowners?skip=0&take=20
         │
         ▼
HomeownerController.list()
         │
         ├─ Extract `skip` & `take` from query
         │
         ▼
HomeownerService.listHomeowners(subdivision, skip, take)
         │
         ├─ Prepare WHERE clause
         │  {
         │    subdivisionId: subdivision.id,
         │    isActive: true
         │  }
         │
         ├─ Run parallel queries
         │  ├─ findMany (with pagination)
         │  │  SELECT * FROM "Homeowner"
         │  │  WHERE subdivisionId = $1 AND isActive = true
         │  │  ORDER BY fullName ASC
         │  │  LIMIT 20 OFFSET 0
         │  │
         │  └─ count (total)
         │     SELECT COUNT(*) FROM "Homeowner"
         │     WHERE subdivisionId = $1 AND isActive = true
         │
         ▼
Return { data: [], total: 156 }
         │
         ├─ Format response
         │  {
         │    success: true,
         │    data: [/* 20 homeowners */],
         │    pagination: {
         │      total: 156,
         │      skip: 0,
         │      take: 20
         │    }
         │  }
         │
         ▼
Frontend receives response
         │
         ├─ Store in component state
         │
         ├─ Render table
         │
         └─ Show pagination controls
            (Page 1 of 8)
```

---

## 🔄 Payment Recording Workflow

```
┌─────────────────────────────────────────────────────────┐
│              PAYMENT RECORDING SYSTEM                   │
└─────────────────────────────────────────────────────────┘

HOA Treasurer Interface
         │
         ├─ Select homeowner
         │
         ├─ Enter payment details
         │  ├─ Amount
         │  ├─ Payment date
         │  ├─ Payment method (GCash/Maya/Bank/Cash)
         │  └─ Reference number
         │
         ▼
Submit: POST /api/payments
         │
         ▼
PaymentService.recordPayment()
         │
         ├─ Validate amount > 0
         │
         ├─ Check homeowner exists
         │
         ├─ Determine payment status
         │  ├─ If amount == dues → PAID
         │  ├─ If amount < dues → PARTIAL
         │  └─ If amount > dues → OVERPAID
         │
         ├─ Create payment record
         │  INSERT INTO "Payment" (
         │    subdivision_id,
         │    hoa_member_id,
         │    amount,
         │    payment_date,
         │    due_date,
         │    status,
         │    payment_method,
         │    reference_number
         │  )
         │
         ├─ Log to AuditLog
         │  INSERT INTO "AuditLog" (
         │    action: 'CREATE',
         │    entity_type: 'Payment',
         │    entity_id: payment.id,
         │    user_id: treasurer.id,
         │    changes: {...}
         │  )
         │
         ├─ Update HOAMember status (if fully paid)
         │  UPDATE "HOAMember"
         │  SET membership_status = 'ACTIVE'
         │  WHERE id = hoaMemberId
         │
         ▼
Return success response
         │
         ├─ Frontend updates UI
         │
         └─ Show confirmation:
            "Payment of ₱1,500 recorded for Juan Dela Cruz"
```

---

## 📈 Statistics Aggregation Pipeline

```
┌─────────────────────────────────────────────────┐
│ GET /api/properties/stats/overview               │
└────────┬────────────────────────────────────────┘
         │
         ▼
PropertyService.getStatistics(subdivisionId)
         │
         ├─ Run 7 parallel COUNT queries
         │
         ├─ COUNT total properties
         │  SELECT COUNT(*) FROM "Property"
         │  WHERE subdivision_id = $1
         │  Result: 200
         │
         ├─ COUNT occupied
         │  WHERE house_status = 'OCCUPIED'
         │  Result: 182
         │
         ├─ COUNT vacant
         │  WHERE house_status = 'VACANT'
         │  Result: 12
         │
         ├─ COUNT under construction
         │  WHERE house_status = 'UNDER_CONSTRUCTION'
         │  Result: 6
         │
         ├─ COUNT fully paid
         │  WHERE ownership_status = 'FULLY_PAID'
         │  Result: 150
         │
         ├─ COUNT mortgage
         │  WHERE ownership_status = 'MORTGAGE'
         │  Result: 30
         │
         └─ COUNT rented
            WHERE ownership_status = 'RENTED'
            Result: 2
         │
         ▼
Calculate percentages
         │
         ├─ Occupancy rate = (182 / 200) * 100 = 91%
         │
         ├─ Owner ratio = (150 + 30) / 200 = 90%
         │
         └─ Tenant ratio = 2 / 200 = 1%
         │
         ▼
Return aggregated response
{
  "total": 200,
  "occupied": 182,
  "vacant": 12,
  "underConstruction": 6,
  "occupancyRate": "91.00",
  "fullyPaid": 150,
  "mortgage": 30,
  "rented": 2
}
         │
         ▼
Frontend Dashboard
         │
         ├─ Render KPI cards
         │  ├─ Total Lots: 200
         │  ├─ Occupied: 182 (91%)
         │  ├─ Vacant: 12
         │  └─ Under Construction: 6
         │
         └─ Update charts
            (Visual representation)
```

---

## 🔐 Token Refresh & Expiry Flow

```
User has valid JWT token
         │
         ├─ Token sent in every request:
         │  Authorization: Bearer eyJhbGc...
         │
         ▼
Time passes
         │
         ├─ Token is valid for 7 days (jwt_expiry)
         │
         ▼
Day 6 (Token still valid)
         │
         ├─ User can still make requests
         │
         ▼
Day 7 (Token expires)
         │
         ├─ User makes request with expired token
         │
         ▼
Backend: jwt.verify() fails
         │
         ├─ throws TokenExpiredError
         │
         ├─ Error caught by middleware
         │
         ├─ Response: 401 Unauthorized
         │
         ▼
Frontend receives 401
         │
         ├─ Axios intercepts response
         │
         ├─ Clears auth store (token, user)
         │
         ├─ Redirects to /login
         │
         ▼
User must login again
         │
         ├─ New token issued
         │
         └─ Valid for another 7 days
```

---

## 📊 PH Phone Validation Logic

```
Input: "09123456789"
         │
         ▼
Check format with regex: /^(\+63|0)9\d{9}$/
         │
         ├─ Remove spaces/hyphens
         │  "09 123 456 789" → "09123456789"
         │
         ├─ Check first part
         │  ├─ Starts with 09? ✓
         │  │  OR
         │  └─ Starts with +639? ✓
         │
         ├─ Check second part
         │  └─ Followed by exactly 9 digits? ✓
         │
         ▼
Result: Valid!
         │
         ├─ Can proceed with validation
         │
         └─ Store in database

---

Invalid Inputs:
- "081234567890" (not mobile prefix)
- "639123456789" (missing + or 0)
- "09123456789012" (too long)
- "+63-9-123-456-789" (contains invalid chars after normalization)
```

---

## 🎯 Request-Response Cycle Example

```
Frontend Component
    │
    ├─ User clicks "Save Homeowner"
    │
    ├─ Form data submitted
    │
    ├─ Validate with Zod schema
    │
    ├─ Extract: firstName, lastName, phone, etc.
    │
    ├─ Get auth token from Zustand store
    │
    ├─ Call apiClient.post('/homeowners', data)
    │
    ▼
Axios Interceptor
    │
    ├─ Adds Authorization header
    │  "Authorization: Bearer token123"
    │
    ├─ Sets Content-Type: application/json
    │
    ├─ Sends HTTP POST request
    │
    ▼
Express Server
    │
    ├─ Receives request
    │
    ├─ Middleware chain executes
    │  ├─ requestLogger logs request
    │  ├─ express.json() parses body
    │  └─ authenticateToken validates JWT
    │
    ├─ Routes to homeowner.routes.ts
    │
    ├─ HomeownerController.create() executed
    │
    ├─ Calls HomeownerService.createHomeowner()
    │
    ├─ Service validates (phone format, duplicate check)
    │
    ├─ Prisma ORM creates database record
    │
    ├─ Returns created homeowner object
    │
    ├─ Logs audit record
    │
    ▼
Response Sent
    │
    ├─ HTTP 201 Created
    │
    ├─ Body:
    │  {
    │    "success": true,
    │    "message": "Homeowner created",
    │    "data": { id, fullName, ... }
    │  }
    │
    ▼
Frontend Receives Response
    │
    ├─ Check status code
    │
    ├─ Extract success boolean
    │
    ├─ Update component state
    │
    ├─ Close form modal
    │
    ├─ Refresh list
    │
    └─ Show success toast message
```

---

**These diagrams illustrate the complete system architecture and data flow patterns used throughout the HOA Profiling System.**
