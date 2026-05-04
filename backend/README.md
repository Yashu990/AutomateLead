# Pinglo Backend API

Backend server for Pinglo AI Lead Routing System.

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # Database connection configuration
│   ├── controllers/              # API route controllers (to be created)
│   ├── middleware/
│   │   └── errorHandler.js      # Global error handler
│   ├── models/
│   │   ├── User.js              # User database model
│   │   ├── Lead.js              # Lead database model
│   │   └── Vendor.js            # Vendor database model
│   ├── routes/                   # API routes (to be created)
│   ├── services/
│   │   ├── QualificationService.js    # Lead qualification logic
│   │   ├── VendorMatchingService.js   # Vendor matching & ranking
│   │   └── LeadRoutingService.js      # Lead assignment logic
│   ├── utils/
│   │   └── logger.js            # Logging utility
│   ├── db/
│   │   └── schema.sql           # Database schema (to be created)
│   └── server.js                # Main Express server
├── .env.example                  # Environment variables template
├── package.json                  # Dependencies
└── README.md                      # This file
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Update `.env` with your configuration:
- Database credentials
- WhatsApp/Twilio API keys
- Port number
- JWT secret

### 3. Database Setup

Create MySQL database:

```bash
mysql -u root -p
> CREATE DATABASE pinglo_db;
> EXIT;
```

Run migrations:

```bash
npm run migrate
```

### 4. Start Development Server

```bash
npm run dev
```

Server will run on `http://localhost:5000`

## API Endpoints (To Be Created)

### Users
- `POST /api/users/register` - Register new user
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile

### Leads
- `POST /api/leads/create` - Create new lead
- `GET /api/leads/:id` - Get lead details
- `GET /api/leads/user/:userId` - Get user's leads
- `PUT /api/leads/:id/status` - Update lead status

### Vendors
- `POST /api/vendors/register` - Register new vendor
- `GET /api/vendors/search` - Search vendors
- `GET /api/vendors/:id` - Get vendor profile
- `PUT /api/vendors/:id/availability` - Update availability

### Webhooks
- `POST /webhook/whatsapp` - WhatsApp message webhook
- `POST /webhook/vendor-response` - Vendor response webhook

## Core Services

### QualificationService
Handles lead qualification with scoring algorithm:
- Service type validation
- Location verification
- Urgency classification
- Description analysis
- Budget validation
- Lead prioritization

**Score Calculation:**
- Service Type Valid: +20
- Location Provided: +20
- Urgency Selected: +15
- Description: +20
- Budget Mentioned: +10
- Contact Verified: +15
- **Minimum Qualifying Score: 70/100**

### VendorMatchingService
Intelligent vendor matching based on:
- **Proximity Score (35% weight):**
  - < 2 KM: 100 points
  - 2-5 KM: 80 points
  - 5-10 KM: 60 points
  - 10-15 KM: 40 points

- **Performance Score (65% weight):**
  - Average Rating: 0-20 points
  - Response Time: 0-15 points
  - Conversion Rate: 0-15 points
  - Capacity: 0-5 points
  - Active Hours Match: 0-15 points

### LeadRoutingService
Manages lead assignment and vendor communication:
- Assign leads to matched vendors
- Handle vendor responses
- Track assignment history
- Manage fallback scenarios

## Data Models

### Users Table
```sql
users (
  user_id, phone_number, whatsapp_id, name, city,
  gps_latitude, gps_longitude, verified, created_at
)
```

### Leads Table
```sql
leads (
  lead_id, user_id, service_type, city, area, urgency,
  description, budget_min, budget_max, status,
  assigned_vendor_id, created_at, assigned_at
)
```

### Vendors Table
```sql
vendors (
  vendor_id, phone_number, business_name, service_type,
  service_areas (JSON), average_rating, verified, active,
  total_leads_received, successful_conversions, created_at
)
```

## WhatsApp Integration

Uses Twilio WhatsApp Business API for:
- Receiving customer messages
- Sending bot responses
- Routing leads to vendors
- Sending vendor notifications
- Providing status updates to users

### Message Flow
1. Customer → WhatsApp Message
2. Webhook Receives Message
3. Qualification Service Processes Lead
4. Vendor Matching Finds Best Vendors
5. LeadRouting Assigns Lead
6. Vendor Notified on WhatsApp
7. User Gets Confirmation

## Testing

```bash
npm run test
```

## Deployment

### Production Build
```bash
npm run start
```

### Environment
- Node.js >= 16.0.0
- MySQL >= 5.7
- Twilio Account with WhatsApp Business enabled

## Logging

Logs are generated in:
- Console (development)
- `logs/combined.log` (all logs)
- `logs/error.log` (errors only)

Log levels: `error`, `warn`, `info`, `debug`

## Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit PR

## License

MIT
