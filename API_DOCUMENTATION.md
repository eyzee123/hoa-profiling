# API Documentation - HOA Profiling System

## Base URL
```
http://localhost:5000/api
```

## Authentication
All endpoints (except `/auth` routes) require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### POST `/auth/register`
Register a new user (admin only in production)

**Request:**
```json
{
  "email": "user@hoa.ph",
  "password": "securePassword123",
  "firstName": "Juan",
  "lastName": "Dela Cruz",
  "phoneNumber": "09123456789",
  "subdivisionId": "uuid-here",
  "role": "HOA_SECRETARY"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@hoa.ph",
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "role": "HOA_SECRETARY",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### POST `/auth/login`
Authenticate user and receive JWT token

**Request:**
```json
{
  "email": "user@hoa.ph",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@hoa.ph",
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "role": "HOA_SECRETARY",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### GET `/auth/me`
Get current authenticated user

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@hoa.ph",
    "role": "HOA_SECRETARY",
    "subdivisionId": "uuid-here"
  }
}
```

---

## 👥 Homeowner Endpoints

### POST `/homeowners`
Create a new homeowner (PH-specific)

**Authorization:** `HOA_PRESIDENT`, `HOA_SECRETARY`, `SUBDIVISION_ADMIN`

**Request:**
```json
{
  "firstName": "Juan",
  "lastName": "Dela Cruz",
  "middleName": "Maria",
  "phoneNumber": "09123456789",
  "email": "juan@example.com",
  "idType": "TIN",
  "idNumber": "123-456-789-000",
  "residencyType": "OWNER",
  "gender": "M",
  "dateOfBirth": "1980-01-15"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Homeowner created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "fullName": "Juan Maria Dela Cruz",
    "phoneNumber": "09123456789",
    "residencyType": "OWNER",
    "isActive": true,
    "createdAt": "2024-02-07T10:30:00Z"
  }
}
```

### GET `/homeowners`
List all homeowners in subdivision (paginated)

**Query Parameters:**
- `skip` (default: 0) - Number of records to skip
- `take` (default: 20) - Number of records to take

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "fullName": "Juan Maria Dela Cruz",
      "phoneNumber": "09123456789",
      "email": "juan@example.com",
      "residencyType": "OWNER",
      "isActive": true
    }
  ],
  "pagination": {
    "total": 156,
    "skip": 0,
    "take": 20
  }
}
```

### GET `/homeowners/:id`
Get detailed homeowner information

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "fullName": "Juan Maria Dela Cruz",
    "phoneNumber": "09123456789",
    "email": "juan@example.com",
    "idType": "TIN",
    "idNumber": "123-456-789-000",
    "residencyType": "OWNER",
    "properties": [
      {
        "id": "uuid",
        "blockNumber": "1",
        "lotNumber": "15",
        "houseStatus": "OCCUPIED"
      }
    ],
    "households": [
      {
        "id": "uuid",
        "headOfHousehold": "Juan Dela Cruz",
        "totalMembers": 4,
        "members": [
          {
            "firstName": "Maria",
            "lastName": "Dela Cruz",
            "relation": "Spouse",
            "dateOfBirth": "1982-05-20"
          }
        ]
      }
    ],
    "hoaMember": {
      "membershipStatus": "ACTIVE",
      "monthlyDuesAmount": 1500
    }
  }
}
```

### PATCH `/homeowners/:id`
Update homeowner information

**Authorization:** `HOA_PRESIDENT`, `HOA_SECRETARY`, `SUBDIVISION_ADMIN`

**Request:**
```json
{
  "phoneNumber": "09987654321",
  "email": "newemail@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Homeowner updated successfully",
  "data": { /* updated homeowner */ }
}
```

### DELETE `/homeowners/:id`
Soft delete homeowner (mark as inactive)

**Authorization:** `HOA_PRESIDENT`, `SUBDIVISION_ADMIN`

**Response (200):**
```json
{
  "success": true,
  "message": "Homeowner deleted successfully"
}
```

---

## 🏠 Property Endpoints

### POST `/properties`
Create a new property (lot)

**Authorization:** `HOA_PRESIDENT`, `HOA_SECRETARY`, `SUBDIVISION_ADMIN`

**Request:**
```json
{
  "blockNumber": "1",
  "lotNumber": "15",
  "streetName": "Maharlika Avenue",
  "lotAreaSqm": 120.5,
  "houseAreaSqm": 85.0,
  "houseStatus": "OCCUPIED",
  "ownershipStatus": "FULLY_PAID",
  "homeownerId": "uuid-optional",
  "description": "Corner lot with main road access"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Property created successfully",
  "data": {
    "id": "uuid",
    "blockNumber": "1",
    "lotNumber": "15",
    "houseStatus": "OCCUPIED",
    "ownershipStatus": "FULLY_PAID"
  }
}
```

### GET `/properties`
List all properties with optional filters

**Query Parameters:**
- `skip` (default: 0)
- `take` (default: 20)
- `houseStatus` - Filter by OCCUPIED, VACANT, UNDER_CONSTRUCTION
- `ownershipStatus` - Filter by FULLY_PAID, MORTGAGE, RENTED

**Response (200):**
```json
{
  "success": true,
  "data": [ /* properties array */ ],
  "pagination": { /* pagination info */ }
}
```

### GET `/properties/stats/overview`
Get property statistics

**Response (200):**
```json
{
  "success": true,
  "data": {
    "total": 200,
    "occupied": 182,
    "vacant": 12,
    "underConstruction": 6,
    "occupancyRate": "91.00",
    "fullyPaid": 150,
    "mortgage": 30,
    "rented": 2,
    "ownerVsTenantRatio": {
      "fully_paid": 150,
      "mortgage": 30,
      "rented": 2
    }
  }
}
```

---

## 📋 Report Endpoints

### GET `/reports/homeowner-master-list`
Export complete homeowner list (PDF-ready format)

**Response (200):**
```json
{
  "success": true,
  "message": "Homeowner master list report",
  "data": [
    {
      "blockLot": "1-15",
      "fullName": "Juan Dela Cruz",
      "phoneNumber": "09123456789",
      "residencyType": "OWNER",
      "membershipStatus": "ACTIVE",
      "duesAmount": 1500
    }
  ]
}
```

### GET `/reports/occupancy-report`
Generate occupancy statistics

**Response (200):**
```json
{
  "success": true,
  "message": "Occupancy report",
  "data": {
    "totalLots": 200,
    "occupiedLots": 182,
    "vacantLots": 12,
    "underConstructionLots": 6,
    "occupancyPercentage": 91.0,
    "byBlockSummary": [
      {
        "block": "1",
        "total": 50,
        "occupied": 48,
        "vacant": 2
      }
    ]
  }
}
```

### GET `/reports/payment-compliance`
Payment and compliance report

**Response (200):**
```json
{
  "success": true,
  "message": "Payment compliance report",
  "data": {
    "totalMembers": 156,
    "paidOnTime": 135,
    "partiallyPaid": 15,
    "overdue": 6,
    "complianceRate": 86.5,
    "totalCollected": 234000,
    "totalDue": 270000
  }
}
```

### POST `/reports/export-pdf`
Generate and export report as PDF

**Request:**
```json
{
  "reportType": "homeowner-master-list",
  "filters": {
    "residencyType": "OWNER",
    "membershipStatus": "ACTIVE"
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "PDF export generated",
  "data": {
    "url": "/reports/exports/homeowner-list-20240207.pdf",
    "filename": "homeowner-list-20240207.pdf"
  }
}
```

---

## ⚠️ Error Responses

### 400 - Validation Error
```json
{
  "success": false,
  "message": "Validation error",
  "details": {
    "phoneNumber": "Invalid Philippine phone number format",
    "firstName": "First name is required"
  }
}
```

### 401 - Unauthorized
```json
{
  "success": false,
  "message": "Access token required"
}
```

### 403 - Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions for this action"
}
```

### 404 - Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 409 - Conflict
```json
{
  "success": false,
  "message": "Homeowner with this ID already exists"
}
```

### 500 - Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## 🧪 Testing with cURL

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

### List Homeowners
```bash
curl -X GET "http://localhost:5000/api/homeowners?skip=0&take=20" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

**For more information, see the main README.md**
