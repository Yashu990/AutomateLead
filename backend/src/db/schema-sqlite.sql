-- Pinglo Database Schema for SQLite

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  user_id TEXT PRIMARY KEY,
  phone_number TEXT NOT NULL UNIQUE,
  whatsapp_id TEXT,
  name TEXT,
  city TEXT,
  area TEXT,
  gps_latitude REAL,
  gps_longitude REAL,
  verified INTEGER DEFAULT 0,
  last_interaction TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone_number);
CREATE INDEX IF NOT EXISTS idx_users_city_area ON users(city, area);

-- Leads Table
CREATE TABLE IF NOT EXISTS leads (
  lead_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  service_type TEXT NOT NULL,
  city TEXT NOT NULL,
  area TEXT,
  urgency TEXT DEFAULT 'FLEXIBLE',
  description TEXT,
  budget_min REAL,
  budget_max REAL,
  gps_latitude REAL,
  gps_longitude REAL,
  qualification_score INTEGER DEFAULT 0,
  priority INTEGER DEFAULT 0,

  status TEXT DEFAULT 'PENDING',
  assigned_vendor_id TEXT,
  assignment_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  assigned_at TIMESTAMP,
  completed_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_vendor_id) REFERENCES vendors(vendor_id)
);

CREATE INDEX IF NOT EXISTS idx_leads_user ON leads(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);

-- Vendors Table
CREATE TABLE IF NOT EXISTS vendors (
  vendor_id TEXT PRIMARY KEY,
  phone_number TEXT NOT NULL UNIQUE,
  whatsapp_id TEXT,
  business_name TEXT NOT NULL,
  owner_name TEXT,
  service_type TEXT NOT NULL,
  service_areas TEXT,
  gps_latitude REAL,
  gps_longitude REAL,
  average_rating REAL DEFAULT 0,
  total_rating_count INTEGER DEFAULT 0,
  is_verified INTEGER DEFAULT 0,
  active INTEGER DEFAULT 1,
  total_leads_received INTEGER DEFAULT 0,
  successful_conversions INTEGER DEFAULT 0,
  accepted_leads INTEGER DEFAULT 0,
  rejected_leads INTEGER DEFAULT 0,
  average_response_time_minutes INTEGER DEFAULT 30,
  active_hours_start TEXT,
  active_hours_end TEXT,
  subscription_plan TEXT DEFAULT 'BASIC',
  subscription_active INTEGER DEFAULT 1,
  subscription_expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_active TIMESTAMP
);

-- Lead Assignments Table
CREATE TABLE IF NOT EXISTS lead_assignments (
  assignment_id TEXT PRIMARY KEY,
  lead_id TEXT NOT NULL,
  vendor_id TEXT NOT NULL,
  assignment_order INTEGER NOT NULL,
  proximity_score REAL,
  performance_score REAL,
  final_score REAL,
  vendor_response TEXT DEFAULT 'PENDING',
  response_time_minutes INTEGER,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responded_at TIMESTAMP,
  notes TEXT,
  FOREIGN KEY (lead_id) REFERENCES leads(lead_id) ON DELETE CASCADE,
  FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id) ON DELETE CASCADE
);

-- Service Types
CREATE TABLE IF NOT EXISTS service_types (
  service_type_id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  active INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default service types
INSERT OR IGNORE INTO service_types (name, description) VALUES
  ('Plumbing', 'Plumbing repairs, installations, and maintenance'),
  ('Electrical', 'Electrical repairs, installations, and maintenance'),
  ('HVAC', 'Heating, ventilation, and air conditioning services'),
  ('Carpentry', 'Carpentry and woodwork services'),
  ('Painting', 'Interior and exterior painting services'),
  ('Cleaning', 'House and commercial cleaning services'),
  ('Landscaping', 'Landscaping and garden maintenance'),
  ('Appliance Repair', 'Home appliance repair and maintenance');

-- Views (SQLite doesn't support CREATE OR REPLACE)
DROP VIEW IF EXISTS active_users;
CREATE VIEW active_users AS
SELECT 
  u.*,
  COUNT(l.lead_id) as total_leads,
  COUNT(CASE WHEN l.status = 'COMPLETED' THEN 1 END) as completed_leads
FROM users u
LEFT JOIN leads l ON u.user_id = l.user_id
WHERE u.verified = 1
GROUP BY u.user_id;

DROP VIEW IF EXISTS active_vendors;
CREATE VIEW active_vendors AS
SELECT 
  v.*,
  (successful_conversions * 100.0 / NULLIF(total_leads_received, 0)) as conversion_rate_percent,
  CASE 
    WHEN average_rating >= 4.5 THEN 'EXCELLENT'
    WHEN average_rating >= 4.0 THEN 'VERY_GOOD'
    WHEN average_rating >= 3.5 THEN 'GOOD'
    WHEN average_rating >= 3.0 THEN 'AVERAGE'
    ELSE 'POOR'
  END as rating_category
FROM vendors v
WHERE verified = 1 AND active = 1;

DROP VIEW IF EXISTS pending_leads;
CREATE VIEW pending_leads AS
SELECT 
  l.*,
  u.phone_number as user_phone,
  u.name as user_name,
  u.city as user_city,
  COUNT(la.assignment_id) as assignment_attempts
FROM leads l
JOIN users u ON l.user_id = u.user_id
LEFT JOIN lead_assignments la ON l.lead_id = la.lead_id
WHERE l.status IN ('PENDING', 'QUALIFIED', 'ASSIGNED')
GROUP BY l.lead_id;
