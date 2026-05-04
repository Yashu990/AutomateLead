# Backend Project Structure

```
d:\Automate lead\backend\
│
├── 📋 Documentation Files
│   ├── README.md                      # Project overview & features
│   ├── QUICK_START.md                 # 5-minute setup guide
│   ├── INSTALLATION.md                # Detailed installation steps
│   ├── API_DOCUMENTATION.md           # Complete API reference
│   ├── PROJECT_SUMMARY.md             # Architecture & design
│   └── BACKEND_COMPLETION_REPORT.md   # Completion status
│
├── ⚙️ Configuration Files
│   ├── package.json                   # Dependencies & scripts
│   └── .env.example                   # Environment template
│
└── 💻 Source Code (src/)
    │
    ├── server.js                      # Express app initialization
    │
    ├── 🔧 Configuration
    │   └── config/
    │       └── database.js            # MySQL connection pool
    │
    ├── 🛣️ Routes
    │   └── routes/
    │       ├── users.js               # User endpoints
    │       ├── leads.js               # Lead endpoints
    │       └── vendors.js             # Vendor endpoints
    │
    ├── 👨‍💼 Controllers
    │   └── controllers/
    │       ├── LeadController.js      # Lead business logic
    │       └── VendorController.js    # Vendor business logic
    │
    ├── 📦 Data Models
    │   └── models/
    │       ├── User.js                # User database model
    │       ├── Lead.js                # Lead database model
    │       └── Vendor.js              # Vendor database model
    │
    ├── ⚡ Services
    │   └── services/
    │       ├── QualificationService.js     # Lead scoring (0-100)
    │       ├── VendorMatchingService.js    # Vendor ranking
    │       └── LeadRoutingService.js       # Lead assignment
    │
    ├── 🔨 Middleware
    │   └── middleware/
    │       └── errorHandler.js        # Global error handling
    │
    ├── 📊 Database
    │   └── db/
    │       ├── schema.sql             # Database schema (7 tables, 3 views)
    │       └── migrate.js             # Migration runner
    │
    └── 🔧 Utilities
        └── utils/
            └── logger.js              # Winston logging

```

## Directory Statistics

| Type | Count | Files |
|------|-------|-------|
| Documentation | 6 | .md files |
| Configuration | 2 | package.json, .env.example |
| Routes | 3 | users.js, leads.js, vendors.js |
| Controllers | 2 | LeadController.js, VendorController.js |
| Models | 3 | User.js, Lead.js, Vendor.js |
| Services | 3 | Qualification, VendorMatching, LeadRouting |
| Middleware | 1 | errorHandler.js |
| Config | 1 | database.js |
| Utils | 1 | logger.js |
| Database | 2 | schema.sql, migrate.js |
| **Total** | **24** | **files** |

## What Each Folder Does

### 📋 Documentation
- **README.md** → Project overview, features, setup
- **QUICK_START.md** → Fast 5-minute setup guide
- **INSTALLATION.md** → Detailed step-by-step setup
- **API_DOCUMENTATION.md** → All 22 endpoints documented
- **PROJECT_SUMMARY.md** → Architecture and design patterns
- **BACKEND_COMPLETION_REPORT.md** → What was built and why

### ⚙️ Configuration
- **package.json** → Dependencies and npm scripts
- **.env.example** → Template for environment variables

### 💻 Source Code

#### server.js
Main Express application with:
- Middleware setup (Helmet, CORS)
- Route registration
- Error handling
- Server startup

#### config/database.js
- MySQL connection pooling (10 connections)
- Connection testing
- Error logging

#### routes/
Define API endpoints:
- **users.js** → 5 user endpoints
- **leads.js** → 8 lead endpoints
- **vendors.js** → 9 vendor endpoints

#### controllers/
Handle request logic:
- **LeadController.js** → Lead creation, retrieval, status updates
- **VendorController.js** → Vendor registration, search, metrics

#### models/
Database interactions:
- **User.js** → CRUD operations for users
- **Lead.js** → CRUD operations for leads
- **Vendor.js** → CRUD operations for vendors

#### services/
Core business logic:
- **QualificationService.js** → Score leads 0-100
- **VendorMatchingService.js** → Match vendors by distance + performance
- **LeadRoutingService.js** → Assign leads to vendors

#### middleware/
- **errorHandler.js** → Catch all errors globally

#### db/
Database management:
- **schema.sql** → Table definitions, indexes, views
- **migrate.js** → Run migrations on startup

#### utils/
- **logger.js** → Winston logging (console + file)

## Scripts Available

```bash
npm start                 # Start production server
npm run dev              # Start with auto-reload
npm run migrate          # Run database migrations
npm run test             # Run tests
```

## Environment Configuration

Create `.env` from `.env.example`:
```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=pinglo_db

# Server
PORT=5000
NODE_ENV=development

# Twilio (optional)
TWILIO_ACCOUNT_SID=xxx
TWILIO_AUTH_TOKEN=xxx
```

## Database Schema

### Tables (7)
1. users - Customer profiles
2. leads - Service requests
3. vendors - Service providers
4. lead_assignments - Assignment history
5. vendor_ratings - Customer reviews
6. service_types - Available services
7. audit_logs - Activity tracking

### Views (3)
1. active_users - Users with lead counts
2. active_vendors - Vendors with metrics
3. pending_leads - Pending leads by priority

## API Endpoints (22 total)

### Users (5)
- POST /api/users/register
- GET /api/users/:id
- GET /api/users/phone/:phone
- PUT /api/users/:id
- POST /api/users/:id/verify

### Leads (8)
- POST /api/leads/create
- GET /api/leads/:id
- GET /api/leads/user/:userId
- GET /api/leads/status/pending
- PUT /api/leads/:id/status
- POST /api/leads/:id/assign
- GET /api/leads/:id/assignments
- GET /api/leads/stats/overview

### Vendors (9)
- POST /api/vendors/register
- GET /api/vendors/search
- POST /api/vendors/match
- GET /api/vendors/:id
- GET /api/vendors/:id/metrics
- PUT /api/vendors/:id/availability
- PUT /api/vendors/:id/stats
- PUT /api/vendors/:id/verify
- GET /api/vendors/top/rated

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Setup database
mysql -u root -p
CREATE DATABASE pinglo_db;

# 3. Configure environment
cp .env.example .env
# Edit .env with your settings

# 4. Run migrations
npm run migrate

# 5. Start server
npm run dev

# Server running at http://localhost:5000
```

## Technology Stack

| Component | Technology |
|-----------|-----------|
| Runtime | Node.js 16+ |
| Framework | Express 4.18.2 |
| Database | MySQL 5.7+ |
| Driver | mysql2/promise |
| Logging | Winston 3.11.0 |
| Location | Geolib 3.3.4 |
| Validation | Joi 17.10.2 |
| Messaging | Twilio 3.93.1 |
| Security | Helmet 7.0.0 |

## File Sizes (Approximate)

| File | Lines | Purpose |
|------|-------|---------|
| server.js | 80 | App setup |
| LeadController.js | 250 | Lead handlers |
| VendorController.js | 300 | Vendor handlers |
| QualificationService.js | 120 | Lead scoring |
| VendorMatchingService.js | 100 | Vendor ranking |
| LeadRoutingService.js | 70 | Lead assignment |
| schema.sql | 200 | Database |
| Documentation | 1500+ | Guides & reference |

## Features Included

✅ User registration & management
✅ Lead creation & tracking
✅ Vendor registration & search
✅ Intelligent matching algorithm
✅ Lead routing & assignment
✅ Performance tracking
✅ Rating system
✅ MySQL database
✅ Connection pooling
✅ Error handling
✅ Request logging
✅ ES6 modules
✅ Environment configuration
✅ Production ready

## Documentation in Each File

### README.md
- Feature list
- Quick setup
- Project structure
- Database overview

### QUICK_START.md
- 5-step setup
- Common commands
- Test requests
- Troubleshooting

### INSTALLATION.md
- Prerequisites
- Detailed steps
- Configuration guide
- Verification steps

### API_DOCUMENTATION.md
- All 22 endpoints
- Request/response examples
- Query parameters
- Error codes

### PROJECT_SUMMARY.md
- Architecture overview
- Data models
- Services explanation
- Scaling strategy

### BACKEND_COMPLETION_REPORT.md
- What was built
- Completion status
- File manifest
- Future roadmap

## Quick Commands

```bash
# Development
npm run dev                    # Start with hot reload

# Production
npm start                      # Start server

# Database
npm run migrate               # Run migrations

# Testing
npm run test                  # Run tests

# Logs
tail -f logs/combined.log     # View all logs
tail -f logs/error.log        # View error logs
```

## Next Steps

1. **Read**: Start with QUICK_START.md
2. **Setup**: Follow INSTALLATION.md steps
3. **Test**: Use API_DOCUMENTATION.md examples
4. **Deploy**: Use PROJECT_SUMMARY.md deployment guide
5. **Maintain**: Monitor logs and update as needed

## Support Resources

- **Questions**: See INSTALLATION.md Troubleshooting
- **API Help**: See API_DOCUMENTATION.md
- **Architecture**: See PROJECT_SUMMARY.md
- **Setup Issues**: See QUICK_START.md
- **Detailed Info**: See BACKEND_COMPLETION_REPORT.md

---

**Backend is fully implemented and ready for deployment!** 🚀
