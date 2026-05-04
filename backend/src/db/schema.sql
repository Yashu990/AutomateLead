-- Pinglo Database Schema
-- Initialize database with required tables

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  user_id CHAR(36) PRIMARY KEY,
  phone_number VARCHAR(20) NOT NULL UNIQUE,
  whatsapp_id VARCHAR(50),
  name VARCHAR(100),
  city VARCHAR(100),
  area VARCHAR(100),
  gps_latitude DECIMAL(10, 8),
  gps_longitude DECIMAL(11, 8),
  verified BOOLEAN DEFAULT FALSE,
  last_interaction TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone (phone_number),
  INDEX idx_city_area (city, area),
  INDEX idx_verified (verified),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Leads Table
CREATE TABLE IF NOT EXISTS leads (
  lead_id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  service_type VARCHAR(50) NOT NULL,
  city VARCHAR(100) NOT NULL,
  area VARCHAR(100),
  urgency ENUM('EMERGENCY', 'TODAY', 'THIS_WEEK', 'FLEXIBLE') DEFAULT 'FLEXIBLE',
  description TEXT,
  budget_min DECIMAL(10, 2),
  budget_max DECIMAL(10, 2),
  qualification_score INT DEFAULT 0,
  priority INT DEFAULT 0,
  status ENUM('PENDING', 'QUALIFIED', 'ASSIGNED', 'ACCEPTED', 'COMPLETED', 'REJECTED', 'NO_RESPONSE') DEFAULT 'PENDING',
  assigned_vendor_id CHAR(36),
  assignment_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  assigned_at TIMESTAMP NULL,
  completed_at TIMESTAMP NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_vendor_id) REFERENCES vendors(vendor_id),
  INDEX idx_user (user_id),
  INDEX idx_service (service_type),
  INDEX idx_city (city),
  INDEX idx_status (status),
  INDEX idx_priority (priority),
  INDEX idx_created (created_at),
  INDEX idx_assigned_vendor (assigned_vendor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Vendors Table
CREATE TABLE IF NOT EXISTS vendors (
  vendor_id CHAR(36) PRIMARY KEY,
  phone_number VARCHAR(20) NOT NULL UNIQUE,
  whatsapp_id VARCHAR(50),
  business_name VARCHAR(150) NOT NULL,
  service_type VARCHAR(50) NOT NULL,
  service_areas JSON,
  gps_latitude DECIMAL(10, 8),
  gps_longitude DECIMAL(11, 8),
  average_rating DECIMAL(3, 2) DEFAULT 0,
  total_rating_count INT DEFAULT 0,
  verified BOOLEAN DEFAULT FALSE,
  active BOOLEAN DEFAULT TRUE,
  total_leads_received INT DEFAULT 0,
  successful_conversions INT DEFAULT 0,
  accepted_leads INT DEFAULT 0,
  rejected_leads INT DEFAULT 0,
  average_response_time_minutes INT DEFAULT 30,
  active_hours_start TIME,
  active_hours_end TIME,
  subscription_plan VARCHAR(20) DEFAULT 'FREE',
  subscription_active BOOLEAN DEFAULT FALSE,
  subscription_expires_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_active TIMESTAMP,
  INDEX idx_service (service_type),
  INDEX idx_active (active),
  INDEX idx_subscription (subscription_active),
  INDEX idx_verified (verified),
  INDEX idx_rating (average_rating),
  INDEX idx_created (created_at),
  FULLTEXT idx_business_name (business_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lead Assignments Table (Track all assignment history)
CREATE TABLE IF NOT EXISTS lead_assignments (
  assignment_id CHAR(36) PRIMARY KEY,
  lead_id CHAR(36) NOT NULL,
  vendor_id CHAR(36) NOT NULL,
  assignment_order INT NOT NULL,
  proximity_score DECIMAL(6, 2),
  performance_score DECIMAL(6, 2),
  final_score DECIMAL(6, 2),
  vendor_response ENUM('ACCEPTED', 'REJECTED', 'NO_RESPONSE', 'PENDING') DEFAULT 'PENDING',
  response_time_minutes INT,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responded_at TIMESTAMP NULL,
  notes TEXT,
  INDEX idx_lead (lead_id),
  INDEX idx_vendor (vendor_id),
  INDEX idx_response (vendor_response),
  FOREIGN KEY (lead_id) REFERENCES leads(lead_id) ON DELETE CASCADE,
  FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Vendor Ratings Table
CREATE TABLE IF NOT EXISTS vendor_ratings (
  rating_id CHAR(36) PRIMARY KEY,
  lead_id CHAR(36) NOT NULL,
  vendor_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lead_id) REFERENCES leads(lead_id) ON DELETE CASCADE,
  FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  INDEX idx_vendor (vendor_id),
  INDEX idx_user (user_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Service Types Reference Table
CREATE TABLE IF NOT EXISTS service_types (
  service_type_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default service types
INSERT INTO service_types (name, description) VALUES
  ('Plumbing', 'Plumbing repairs, installations, and maintenance'),
  ('Electrical', 'Electrical repairs, installations, and maintenance'),
  ('HVAC', 'Heating, ventilation, and air conditioning services'),
  ('Carpentry', 'Carpentry and woodwork services'),
  ('Painting', 'Interior and exterior painting services'),
  ('Cleaning', 'House and commercial cleaning services'),
  ('Landscaping', 'Landscaping and garden maintenance'),
  ('Appliance Repair', 'Home appliance repair and maintenance')
ON DUPLICATE KEY UPDATE active=TRUE;

-- Audit Log Table
CREATE TABLE IF NOT EXISTS audit_logs (
  log_id CHAR(36) PRIMARY KEY,
  entity_type VARCHAR(50),
  entity_id CHAR(36),
  action VARCHAR(50),
  old_values JSON,
  new_values JSON,
  performed_by CHAR(36),
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Views

-- Active users view
CREATE OR REPLACE VIEW active_users AS
SELECT 
  u.*,
  COUNT(l.lead_id) as total_leads,
  COUNT(CASE WHEN l.status = 'COMPLETED' THEN 1 END) as completed_leads
FROM users u
LEFT JOIN leads l ON u.user_id = l.user_id
WHERE u.verified = TRUE
GROUP BY u.user_id;

-- Active vendors view
CREATE OR REPLACE VIEW active_vendors AS
SELECT 
  v.*,
  (successful_conversions / NULLIF(total_leads_received, 0)) * 100 as conversion_rate_percent,
  CASE 
    WHEN average_rating >= 4.5 THEN 'EXCELLENT'
    WHEN average_rating >= 4.0 THEN 'VERY_GOOD'
    WHEN average_rating >= 3.5 THEN 'GOOD'
    WHEN average_rating >= 3.0 THEN 'AVERAGE'
    ELSE 'POOR'
  END as rating_category
FROM vendors
WHERE verified = TRUE AND active = TRUE;

-- Pending leads view
CREATE OR REPLACE VIEW pending_leads AS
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
GROUP BY l.lead_id
ORDER BY l.priority ASC, l.created_at ASC;
