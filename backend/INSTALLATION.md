# Pinglo Backend Installation & Setup Guide

This guide walks you through setting up the Pinglo backend API server.

## Prerequisites

- **Node.js**: v16.0.0 or higher
- **npm**: v8.0.0 or higher  
- **MySQL**: v5.7 or higher
- **Twilio Account**: With WhatsApp Business API enabled

## Step 1: Install Dependencies

```bash
cd backend
npm install
```

This will install all required packages including Express, MySQL, Twilio, Winston, and utilities.

## Step 2: Create Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=pinglo_db

# Server Configuration
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5174

# Twilio WhatsApp Business
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_WHATSAPP_SENDER=+1234567890
```

## Step 3: Create MySQL Database

```bash
# Connect to MySQL
mysql -u root -p

# Create database
CREATE DATABASE pinglo_db;
EXIT;
```

## Step 4: Run Database Migrations

This creates all required tables and views:

```bash
npm run migrate
```

You'll see output like:
```
✓ Database migrations completed. Executed XX statements
✓ Database has XX tables:
  - users
  - leads
  - vendors
  - lead_assignments
  - vendor_ratings
  - service_types
  - audit_logs
```

## Step 5: Start the Server

### Development Mode (with auto-reload):

```bash
npm run dev
```

### Production Mode:

```bash
npm start
```

Server will run on: `http://localhost:5000`

You should see:
```
✅ Pinglo Backend Server running on port 5000
Environment: development
```

## Verify Installation

Test the health check endpoint:

```bash
curl http://localhost:5000/api/health
```

Response:
```json
{
  "status": "OK",
  "message": "Pinglo Backend is Running"
}
```

## API Endpoints

### Users
- `POST /api/users/register` - Register new user
- `GET /api/users/:id` - Get user profile
- `GET /api/users/phone/:phone` - Get user by phone
- `PUT /api/users/:id` - Update user
- `POST /api/users/:id/verify` - Verify phone

### Leads
- `POST /api/leads/create` - Create new lead
- `GET /api/leads/:id` - Get lead details
- `GET /api/leads/user/:userId` - Get user's leads
- `GET /api/leads/status/pending` - Get pending leads
- `PUT /api/leads/:id/status` - Update lead status
- `POST /api/leads/:id/assign` - Assign to vendor

### Vendors
- `POST /api/vendors/register` - Register vendor
- `GET /api/vendors/search` - Search vendors
- `GET /api/vendors/:id` - Get vendor profile
- `GET /api/vendors/:id/metrics` - Get performance metrics
- `PUT /api/vendors/:id/availability` - Update availability
- `PUT /api/vendors/:id/stats` - Update stats

## Creating a Test Request

### Register a User

```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+1234567890",
    "name": "John Doe",
    "city": "New York",
    "area": "Manhattan"
  }'
```

### Create a Lead

```bash
curl -X POST http://localhost:5000/api/leads/create \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+1234567890",
    "name": "John Doe",
    "city": "New York",
    "area": "Manhattan",
    "serviceType": "Plumbing",
    "urgency": "TODAY",
    "description": "Leaky toilet needs repair",
    "budgetMin": 50,
    "budgetMax": 150
  }'
```

### Register a Vendor

```bash
curl -X POST http://localhost:5000/api/vendors/register \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+0987654321",
    "businessName": "John Plumbing Co",
    "serviceType": "Plumbing",
    "serviceAreas": ["New York", "New Jersey"],
    "gpsLat": 40.7128,
    "gpsLng": -74.0060
  }'
```

## Logging

Logs are output to both console and files:

- **Console**: Development logs with colors
- **`logs/combined.log`**: All messages (info, warn, error, debug)
- **`logs/error.log`**: Errors only

## Troubleshooting

### Database Connection Failed

Check MySQL is running:
```bash
# macOS/Linux
mysql.server status

# Windows
mysql -u root -p
> status;
```

Verify `.env` database credentials match your MySQL setup.

### Port Already in Use

Change PORT in `.env` or kill process using port 5000:
```bash
# Linux/Mac
lsof -i :5000
kill -9 <PID>

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Module Import Errors

Clear node_modules and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Twilio Not Working

- Verify account SID and auth token in `.env`
- Enable WhatsApp Business in Twilio console
- Register WhatsApp Business number
- Test at https://www.twilio.com/console/sms/try-it

## Next Steps

1. **Connect Frontend**: Update frontend API client to call these endpoints
2. **Add Authentication**: Implement JWT tokens for security
3. **Set Up Webhooks**: Configure WhatsApp message webhooks
4. **Add Caching**: Implement Redis for vendor/lead caching
5. **Deploy**: Choose hosting (AWS, DigitalOcean, Heroku)

## Additional Commands

```bash
# Run tests (when tests are added)
npm run test

# Run migrations again
npm run migrate

# Check Node version
node --version

# Check npm version
npm --version
```

## Support

For issues or questions:
1. Check logs: `tail -f logs/combined.log`
2. Review database: `mysql pinglo_db`
3. Test endpoints with Postman or curl
4. Check .env configuration

## Security Notes

- Never commit `.env` file to git
- Use strong database passwords in production
- Enable HTTPS for production API
- Use environment variables for all secrets
- Implement rate limiting for production
- Add CORS restrictions for production

## Performance Tuning

For production deployments:

1. **Database Indexing**: Already configured in schema
2. **Connection Pooling**: Set to 10 connections (adjustable)
3. **Caching**: Add Redis for frequently accessed data
4. **Load Balancing**: Run multiple instances behind nginx/load balancer
5. **Monitoring**: Set up error tracking (Sentry, Datadog)
