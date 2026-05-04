# Pinglo Backend API Documentation

Comprehensive reference for all Pinglo Backend API endpoints.

## Base URL

```
http://localhost:5000/api
```

## Response Format

All responses are JSON with consistent format:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed",
  "data": { }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Error details"
}
```

## HTTP Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request (missing/invalid fields)
- `401` - Unauthorized
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

---

## Users API

### POST /users/register
Register a new user

**Request Body:**
```json
{
  "phoneNumber": "+1-555-123-4567",
  "name": "John Doe",
  "city": "New York",
  "area": "Manhattan",
  "gpsLat": 40.7128,
  "gpsLng": -74.0060
}
```

**Required Fields:**
- `phoneNumber` - E.164 format (+country-area-number)

**Optional Fields:**
- `name` - User's full name
- `city` - City name
- `area` - Area/neighborhood
- `gpsLat` - GPS latitude
- `gpsLng` - GPS longitude

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "phone_number": "+1-555-123-4567",
    "name": "John Doe",
    "city": "New York",
    "verified": false,
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

**Error Responses:**
- `400` - Phone number missing
- `409` - User already exists

---

### GET /users/:id
Get user profile

**Parameters:**
- `id` (path) - User ID (UUID)

**Response (200):**
```json
{
  "success": true,
  "user": { /* user object */ }
}
```

**Error Responses:**
- `404` - User not found

---

### GET /users/phone/:phone
Get user by phone number

**Parameters:**
- `phone` (path) - Phone number in E.164 format

**Response (200):**
```json
{
  "success": true,
  "user": { /* user object */ }
}
```

---

### PUT /users/:id
Update user profile

**Request Body:**
```json
{
  "name": "Jane Doe",
  "city": "Boston",
  "area": "Downtown",
  "gpsLat": 42.3601,
  "gpsLng": -71.0589,
  "verified": true
}
```

**All fields optional**

**Response (200):**
```json
{
  "success": true,
  "message": "User updated successfully",
  "user": { /* updated user object */ }
}
```

---

### POST /users/:id/verify
Verify user phone number

**Request Body:**
```json
{
  "verificationCode": "123456"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User verified successfully",
  "user": { /* updated user object with verified: true */ }
}
```

---

## Leads API

### POST /leads/create
Create a new lead

**Request Body:**
```json
{
  "phoneNumber": "+1-555-123-4567",
  "name": "John Doe",
  "city": "New York",
  "area": "Manhattan",
  "serviceType": "Plumbing",
  "urgency": "TODAY",
  "description": "Leaky faucet in kitchen sink",
  "budgetMin": 50,
  "budgetMax": 150,
  "gpsLat": 40.7128,
  "gpsLng": -74.0060
}
```

**Required Fields:**
- `phoneNumber`
- `serviceType` - Must be one of: Plumbing, Electrical, HVAC, Carpentry, Painting, Cleaning, Landscaping, Appliance Repair
- `city`

**Optional Fields:**
- `name`
- `area`
- `urgency` - EMERGENCY, TODAY, THIS_WEEK, FLEXIBLE (default: FLEXIBLE)
- `description`
- `budgetMin`, `budgetMax`
- `gpsLat`, `gpsLng`

**Response (201):**
```json
{
  "success": true,
  "message": "Lead created successfully",
  "lead": {
    "leadId": "550e8400-e29b-41d4-a716-446655440001",
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "serviceType": "Plumbing",
    "city": "New York",
    "area": "Manhattan",
    "status": "QUALIFIED",
    "qualificationScore": 85,
    "priority": 1
  },
  "qualifying": true,
  "vendorCount": 3
}
```

**Status Values:**
- `PENDING` - Initial state, under review
- `QUALIFIED` - Meets quality criteria (score >= 70)
- `ASSIGNED` - Assigned to vendor
- `ACCEPTED` - Vendor accepted lead
- `COMPLETED` - Service completed
- `REJECTED` - Lead rejected
- `NO_RESPONSE` - Vendor didn't respond

---

### GET /leads/:id
Get lead details

**Parameters:**
- `id` (path) - Lead ID (UUID)

**Response (200):**
```json
{
  "success": true,
  "lead": {
    "lead_id": "550e8400-e29b-41d4-a716-446655440001",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "service_type": "Plumbing",
    "city": "New York",
    "status": "ASSIGNED",
    "qualification_score": 85,
    "priority": 1
  }
}
```

---

### GET /leads/user/:userId
Get all leads for a user

**Parameters:**
- `userId` (path) - User ID
- `status` (query) - Filter by status (optional)
- `limit` (query) - Max results (default: 10)
- `offset` (query) - Pagination offset (default: 0)

**Query Examples:**
```
/leads/user/550e8400-e29b-41d4-a716-446655440000?status=QUALIFIED&limit=20
```

**Response (200):**
```json
{
  "success": true,
  "leads": [ /* array of lead objects */ ],
  "count": 5
}
```

---

### GET /leads/status/pending
Get all pending leads

**Query Parameters:**
- `limit` (query) - Max results (default: 20)
- `offset` (query) - Pagination offset (default: 0)

**Response (200):**
```json
{
  "success": true,
  "leads": [ /* array of pending leads */ ],
  "count": 12
}
```

---

### PUT /leads/:id/status
Update lead status

**Parameters:**
- `id` (path) - Lead ID

**Request Body:**
```json
{
  "status": "COMPLETED"
}
```

**Valid Status Values:**
- PENDING, QUALIFIED, ASSIGNED, ACCEPTED, COMPLETED, REJECTED, NO_RESPONSE

**Response (200):**
```json
{
  "success": true,
  "message": "Lead status updated",
  "lead": { /* updated lead object */ }
}
```

---

### POST /leads/:id/assign
Assign lead to vendor

**Parameters:**
- `id` (path) - Lead ID

**Request Body:**
```json
{
  "vendorId": "550e8400-e29b-41d4-a716-446655440002"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Lead assigned to vendor",
  "lead": { /* updated lead with assigned_vendor_id */ }
}
```

---

### GET /leads/:id/assignments
Get lead assignment history

**Parameters:**
- `id` (path) - Lead ID

**Response (200):**
```json
{
  "success": true,
  "message": "Feature coming soon",
  "assignments": []
}
```

---

### GET /leads/stats/overview
Get lead statistics

**Response (200):**
```json
{
  "success": true,
  "stats": {
    "totalLeads": 156,
    "qualifiedLeads": 142,
    "assignedLeads": 128,
    "completedLeads": 98,
    "rejectedLeads": 12,
    "averageResponseTime": 8,
    "conversionRate": 76.5
  }
}
```

---

## Vendors API

### POST /vendors/register
Register new vendor

**Request Body:**
```json
{
  "phoneNumber": "+1-555-987-6543",
  "businessName": "John's Plumbing Co",
  "serviceType": "Plumbing",
  "serviceAreas": ["New York", "New Jersey"],
  "gpsLat": 40.7128,
  "gpsLng": -74.0060,
  "activeHoursStart": "09:00",
  "activeHoursEnd": "18:00"
}
```

**Required Fields:**
- `phoneNumber`
- `businessName`
- `serviceType` - Must be valid service type

**Optional Fields:**
- `serviceAreas` - Array of service areas
- `gpsLat`, `gpsLng` - GPS coordinates
- `activeHoursStart`, `activeHoursEnd` - Operating hours

**Valid Service Types:**
- Plumbing, Electrical, HVAC, Carpentry, Painting, Cleaning, Landscaping, Appliance Repair

**Response (201):**
```json
{
  "success": true,
  "message": "Vendor registered successfully",
  "vendor": {
    "vendor_id": "550e8400-e29b-41d4-a716-446655440002",
    "phone_number": "+1-555-987-6543",
    "business_name": "John's Plumbing Co",
    "service_type": "Plumbing",
    "verified": false,
    "active": true
  }
}
```

---

### GET /vendors/search
Search vendors by service and area

**Query Parameters:**
- `serviceType` (required) - Service type
- `city` (optional) - City name
- `area` (optional) - Area/neighborhood
- `gpsLat` (optional) - GPS latitude (requires gpsLng)
- `gpsLng` (optional) - GPS longitude (requires gpsLat)
- `verified` (optional) - Filter verified only (default: true)
- `limit` (optional) - Max results (default: 10)
- `offset` (optional) - Pagination (default: 0)

**Query Examples:**
```
/vendors/search?serviceType=Plumbing&city=New%20York&limit=20
/vendors/search?serviceType=Electrical&gpsLat=40.7128&gpsLng=-74.0060
```

**Response (200):**
```json
{
  "success": true,
  "vendors": [
    {
      "vendor_id": "550e8400-e29b-41d4-a716-446655440002",
      "business_name": "John's Plumbing Co",
      "service_type": "Plumbing",
      "average_rating": 4.8,
      "total_leads_received": 45,
      "successful_conversions": 38,
      "distance_km": 2.3
    }
  ],
  "count": 5
}
```

---

### GET /vendors/:id
Get vendor details

**Parameters:**
- `id` (path) - Vendor ID

**Response (200):**
```json
{
  "success": true,
  "vendor": {
    "vendor_id": "550e8400-e29b-41d4-a716-446655440002",
    "business_name": "John's Plumbing Co",
    "service_type": "Plumbing",
    "phone_number": "+1-555-987-6543",
    "average_rating": 4.8,
    "total_leads_received": 45,
    "successful_conversions": 38,
    "conversionRatePercent": "84.44"
  }
}
```

---

### GET /vendors/:id/metrics
Get vendor performance metrics

**Parameters:**
- `id` (path) - Vendor ID

**Response (200):**
```json
{
  "success": true,
  "metrics": {
    "vendorId": "550e8400-e29b-41d4-a716-446655440002",
    "averageRating": 4.8,
    "totalRatings": 38,
    "totalLeadsReceived": 45,
    "successfulConversions": 38,
    "conversionRatePercent": "84.44",
    "acceptedLeads": 42,
    "rejectedLeads": 3,
    "acceptanceRatePercent": "93.33",
    "averageResponseTimeMinutes": 8
  }
}
```

---

### PUT /vendors/:id/availability
Update vendor availability

**Parameters:**
- `id` (path) - Vendor ID

**Request Body:**
```json
{
  "active": true,
  "activeHoursStart": "09:00",
  "activeHoursEnd": "18:00"
}
```

**At least one field required**

**Response (200):**
```json
{
  "success": true,
  "message": "Vendor availability updated",
  "vendor": { /* updated vendor object */ }
}
```

---

### PUT /vendors/:id/stats
Update vendor statistics

**Parameters:**
- `id` (path) - Vendor ID

**Request Body:**
```json
{
  "rating": 4.5,
  "leadAccepted": true,
  "leadCompleted": true,
  "leadRejected": false
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Vendor stats updated",
  "vendor": { /* updated vendor object */ }
}
```

---

### POST /vendors/match
Get matching vendors for lead

**Request Body:**
```json
{
  "serviceType": "Plumbing",
  "city": "New York",
  "area": "Manhattan",
  "gpsLat": 40.7128,
  "gpsLng": -74.0060,
  "urgency": "TODAY",
  "budgetMin": 50,
  "budgetMax": 150
}
```

**Required Fields:**
- `serviceType`
- `city`

**Response (200):**
```json
{
  "success": true,
  "vendors": [
    {
      "vendor_id": "550e8400-e29b-41d4-a716-446655440002",
      "business_name": "John's Plumbing Co",
      "final_score": 87.5,
      "proximity_score": 90,
      "performance_score": 85
    }
  ],
  "count": 3
}
```

---

### PUT /vendors/:id/verify
Verify vendor (admin operation)

**Parameters:**
- `id` (path) - Vendor ID

**Request Body:**
```json
{
  "verified": true
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Vendor verification status updated"
}
```

---

## Scoring Algorithm

### Lead Qualification Score (0-100)

- Service type valid: +20 points
- Location provided: +20 points
- Urgency selected: +15 points
- Description (10+ chars): +20 points
- Budget mentioned: +10 points
- Contact verified: +15 points
- **Minimum for QUALIFIED: 70 points**

### Vendor Matching Score (0-100)

**Proximity Score (35% weight):**
- < 2 KM: 100 points
- 2-5 KM: 80 points
- 5-10 KM: 60 points
- 10-15 KM: 40 points
- > 15 KM: 0 points

**Performance Score (65% weight):**
- Rating: 0-20 points
- Response Time: 0-15 points
- Conversion Rate: 0-15 points
- Capacity: 0-5 points
- Active Hours Match: 0-15 points

**Final Score = (Proximity × 0.35) + (Performance × 0.65)**

---

## Error Codes

| Code | Message | Solution |
|------|---------|----------|
| 400 | Missing required fields | Check request body |
| 401 | Unauthorized | Add auth token |
| 404 | Resource not found | Verify ID |
| 409 | Resource already exists | Check for duplicates |
| 500 | Internal server error | Check server logs |

---

## Rate Limiting

- 100 requests per minute per IP
- 1000 requests per hour per authenticated user

---

## Authentication (Future)

JWT tokens will be required:
```
Authorization: Bearer <token>
```

---

## Pagination

Use `limit` and `offset` query parameters:

```
GET /api/leads/user/user-id?limit=20&offset=40
```

- `limit`: Number of results (1-100, default: 10)
- `offset`: Number of results to skip (default: 0)

---

## Webhooks

### WhatsApp Message Webhook
```
POST /webhook/whatsapp
```

Receives incoming WhatsApp messages and creates leads.

---

## Testing with cURL

### Create User
```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+1555123456","name":"Test"}'
```

### Create Lead
```bash
curl -X POST http://localhost:5000/api/leads/create \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber":"+1555123456",
    "serviceType":"Plumbing",
    "city":"New York"
  }'
```

### Search Vendors
```bash
curl "http://localhost:5000/api/vendors/search?serviceType=Plumbing&city=New%20York"
```

---

## Support

For API issues:
1. Check request format matches documentation
2. Verify all required fields are present
3. Review status codes and error messages
4. Check server logs: `tail -f logs/combined.log`
5. Test with Postman or cURL before integrating
