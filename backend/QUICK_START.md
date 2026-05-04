# Pinglo Backend - Quick Start Guide

Get the backend running in 5 minutes!

## Prerequisites Check

```bash
# Check Node.js is installed
node --version     # Should be v16+

# Check npm is installed
npm --version      # Should be v8+

# Check MySQL is running
mysql --version    # Should be installed
# Start MySQL if not running
```

## Quick Setup (5 Steps)

### Step 1: Install Dependencies
```bash
cd backend
npm install
```
⏱️ Takes ~1-2 minutes

### Step 2: Configure Database
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE pinglo_db;
EXIT;
```

### Step 3: Setup Environment
```bash
# Copy and edit environment file
cp .env.example .env

# Edit .env with your credentials
# At minimum, set:
# DB_USER=root
# DB_PASSWORD=your_password
```

### Step 4: Run Migrations
```bash
npm run migrate
```
✅ Tables created successfully

### Step 5: Start Server
```bash
npm run dev
```
🚀 Server running on http://localhost:5000

## Verify Installation

Test the health endpoint:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{"status":"OK","message":"Pinglo Backend is Running"}
```

## Test Your First API Call

### Create a User
```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+1234567890","name":"John","city":"NY"}'
```

### Create a Lead
```bash
curl -X POST http://localhost:5000/api/leads/create \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber":"+1234567890",
    "serviceType":"Plumbing",
    "city":"New York",
    "description":"Leaky tap",
    "urgency":"TODAY"
  }'
```

### Search Vendors
```bash
curl "http://localhost:5000/api/vendors/search?serviceType=Plumbing&city=New%20York"
```

## Common Commands

```bash
# Start development (with auto-reload)
npm run dev

# Start production
npm start

# Run migrations again
npm run migrate

# Run tests
npm test

# Stop server
Ctrl + C
```

## Project Structure

```
backend/
├── src/server.js              # Main app
├── src/routes/                # API endpoints
├── src/controllers/           # Business logic
├── src/models/                # Database models
├── src/services/              # Core services
├── API_DOCUMENTATION.md       # Full API reference
├── INSTALLATION.md            # Detailed setup
├── PROJECT_SUMMARY.md         # Architecture overview
└── README.md                  # General info
```

## Next Steps

1. **Connect Frontend**: Update React app to call these APIs
2. **Add Vendors**: Register vendors via `/api/vendors/register`
3. **Test Flows**: Create users → leads → vendors
4. **Enable Twilio**: Set up WhatsApp integration
5. **Deploy**: Move to production hosting

## Documentation Reference

- **API Endpoints**: See API_DOCUMENTATION.md
- **Setup Help**: See INSTALLATION.md
- **Architecture**: See PROJECT_SUMMARY.md
- **Database**: See backend/src/db/schema.sql

## Troubleshooting

### "port 5000 already in use"
```bash
# Change port in .env
PORT=3000 npm run dev

# Or kill process using port 5000
lsof -i :5000          # Find process
kill -9 <PID>          # Kill it
```

### "MySQL connection error"
```bash
# Check MySQL is running
mysql -u root -p
# If fails, start MySQL

# Verify .env credentials match your setup
# DB_USER and DB_PASSWORD must be correct
```

### "Module not found errors"
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### "Can't run npm run migrate"
```bash
# Make sure database exists first
mysql -u root -p
CREATE DATABASE pinglo_db;

# Then run migrate
npm run migrate
```

## Useful Tools

### Postman (API Testing)
- Import endpoints into Postman
- Test requests without coding
- Save request collections
- Download: https://www.postman.com/

### MySQL Workbench (Database GUI)
- Visual database management
- Execute SQL queries
- View table data
- Download: https://dev.mysql.com/downloads/workbench/

### VS Code REST Client
- Install extension in VS Code
- Test endpoints directly in editor
- Add .rest or .http files
- Search: "REST Client"

## Environment Variables Explained

```env
# Database connection
DB_HOST=localhost           # MySQL server address
DB_PORT=3306               # MySQL port
DB_USER=root               # MySQL username
DB_PASSWORD=password        # MySQL password
DB_NAME=pinglo_db          # Database name

# Server
NODE_ENV=development        # dev or production
PORT=5000                  # API server port
FRONTEND_URL=http://...    # Frontend domain (CORS)

# Twilio (optional for now, later for WhatsApp)
TWILIO_ACCOUNT_SID=ACxxx   # Twilio account ID
TWILIO_AUTH_TOKEN=xxx      # Twilio auth token
TWILIO_PHONE_NUMBER=+1xxx  # Whatsapp number
```

## File Purposes

| File | Purpose |
|------|---------|
| `server.js` | Express app setup |
| `routes/` | API endpoint definitions |
| `controllers/` | Request handlers |
| `models/` | Database operations |
| `services/` | Business logic |
| `config/database.js` | DB connection |
| `utils/logger.js` | Logging utility |
| `middleware/errorHandler.js` | Error handling |
| `db/schema.sql` | Database structure |
| `db/migrate.js` | Setup script |

## Service Descriptions

| Service | Purpose |
|---------|---------|
| QualificationService | Scores leads (0-100) |
| VendorMatchingService | Ranks vendors by distance+performance |
| LeadRoutingService | Assigns leads to vendors |

## HTTP Methods Reference

| Method | Purpose | Example |
|--------|---------|---------|
| GET | Fetch data | Get user, list leads |
| POST | Create data | Register user, create lead |
| PUT | Update data | Update status, availability |
| DELETE | Remove data | (Future) |

## Status Codes Reference

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Successful request |
| 201 | Created | New resource created |
| 400 | Bad Request | Missing fields |
| 404 | Not Found | User doesn't exist |
| 500 | Server Error | Database connection failed |

## Response Format

All responses follow this pattern:

```json
{
  "success": true/false,
  "message": "Descriptive message",
  "data": { /* response data */ }
}
```

## Checking Server Status

```bash
# Is server running?
curl http://localhost:5000/api/health

# Check logs in real-time
tail -f logs/combined.log

# Check just errors
tail -f logs/error.log
```

## Backing Up Database

```bash
# Export database
mysqldump -u root -p pinglo_db > backup.sql

# Import database
mysql -u root -p pinglo_db < backup.sql
```

## Getting Help

1. **Check logs**: Look at logs/error.log
2. **Read docs**: API_DOCUMENTATION.md has all endpoints
3. **Search issues**: Common issues in INSTALLATION.md
4. **Test manually**: Use curl to test endpoints
5. **Verify config**: Check .env file is correct

## Key Endpoints

```
POST   /api/users/register           Create user
POST   /api/leads/create             Create lead
POST   /api/vendors/register         Register vendor
GET    /api/vendors/search           Find vendors
PUT    /api/leads/:id/status         Update lead status
```

## Performance Tips

- Use indexes (created by migration)
- Limit results with `limit` parameter
- Cache frequently accessed data
- Monitor response times

## Security Reminders

- Never commit .env to git
- Use strong passwords in production
- Enable HTTPS in production
- Validate all inputs
- Update dependencies: `npm audit`

## Next Level

When ready to:
- **Deploy**: Use Docker/AWS/Heroku
- **Scale**: Add Redis caching
- **Maintain**: Set up monitoring/logging
- **Enhance**: Add authentication/webhooks

## Still Having Issues?

1. **Stop server**: Ctrl+C
2. **Check logs**: `tail -f logs/error.log`
3. **Review config**: Check .env matches MySQL
4. **Restart**: `npm run dev`
5. **Verify DB**: `mysql -u root -p -e "USE pinglo_db; SHOW TABLES;"`

---

**You're now ready to use Pinglo Backend! 🚀**

For detailed information, refer to:
- API_DOCUMENTATION.md
- INSTALLATION.md
- PROJECT_SUMMARY.md
