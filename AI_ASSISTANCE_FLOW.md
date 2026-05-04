# Pinglo AI Assistance & Lead Routing Flow

## Overview
Complete flow documentation for how users interact with Pinglo WhatsApp business account, get AI assistance, and leads are routed to appropriate verified vendors.

---

## 1. SINGLE USER JOURNEY

### Phase 1: User Initiation
```
User → WhatsApp Message to Pinglo Business Account
        ↓
        "Hi, I need a plumber"
        ↓
AI Bot Receives Message
```

### Phase 2: AI Qualification & Data Collection

**Question 1: Service Type**
```
Bot: "What service do you need?"
Options Shown:
├─ Plumber
├─ Electrician
├─ Carpenter
├─ Painter
└─ [Other Services...]

User Input → Bot Records: SERVICE = "Plumber"
```

**Question 2: Location**
```
Bot: "Which city or area are you in?"
User: "Delhi, Mayur Vihar"

Bot Records: 
├─ CITY = "Delhi"
├─ AREA = "Mayur Vihar"
└─ GPS_COORDINATES = [28.5567, 77.1234] (if enabled)
```

**Question 3: Urgency**
```
Bot: "How urgent is your requirement?"
Options:
├─ Today
├─ This Week
├─ Flexible
└─ Emergency

User Input → Bot Records: URGENCY = "Today"
```

**Question 4: Problem Description**
```
Bot: "Tell us more about the issue..."
User: "Leaking tap in kitchen, needs urgent repair"

Bot Records: DESCRIPTION = "Leaking tap in kitchen"
```

**Question 5: Budget (Optional)**
```
Bot: "Any budget in mind?"
User: "Within 500-1000"

Bot Records: BUDGET_RANGE = "500-1000"
```

**Question 6: Contact Confirmation**
```
Bot: "We'll connect you with a verified vendor soon!
Your WhatsApp number: +91-XXXXXXXXXX (confirmed)

Ready to connect?"
```

---

## 2. AI QUALIFICATION PROCESS

### Lead Scoring Algorithm
```
LEAD_SCORE = 0

✓ Service Type Valid: +20 points
✓ Location Provided: +20 points
✓ Urgency Selected: +15 points
✓ Description Provided: +20 points
✓ Budget Mentioned: +10 points
✓ Contact Verified: +15 points
─────────────────────────
TOTAL POSSIBLE: 100 points

Minimum Qualified Score: 70 points
```

### AI Checks Performed
```
1. Intent Verification
   ├─ Is this a genuine service request? (Not spam/test)
   └─ Check: Message tone + urgency + details

2. Data Validation
   ├─ Valid service category?
   ├─ Valid city/area in database?
   ├─ Realistic urgency level?
   └─ Budget within normal range?

3. Duplicate Check
   ├─ Same user requesting same service in last 2 hours?
   └─ Action: Merge or ask "Already searching?"

4. Completeness Check
   ├─ All critical fields filled?
   └─ Action: Ask missing questions
```

### Lead Status After Qualification
```
IF SCORE >= 70:
    STATUS = "QUALIFIED"
    CONFIDENCE = "HIGH"
    ACTION = "PROCEED_TO_ROUTING"
ELSE IF SCORE >= 50:
    STATUS = "PARTIAL"
    CONFIDENCE = "MEDIUM"
    ACTION = "ASK_MISSING_QUESTIONS"
ELSE:
    STATUS = "REJECTED"
    CONFIDENCE = "LOW"
    REASON = "Spam / Insufficient Info"
    ACTION = "ASK_CLARIFICATION"
```

---

## 3. VENDOR MATCHING & ROUTING LOGIC

### Step 1: Filter Vendors by Criteria

```
Database Query:
SELECT vendors WHERE
  ├─ SERVICE_TYPE = "Plumber" ✓
  ├─ SERVICE_AREA includes "Mayur Vihar" ✓
  ├─ VERIFIED_STATUS = true ✓
  ├─ ACTIVE_STATUS = true (currently accepting leads) ✓
  ├─ RATING >= 4.0 (optional) ✓
  └─ AVAILABLE = true (working hours) ✓

Result: 5-15 matching vendors
```

### Step 2: Geo-Location Proximity Scoring

```
For Each Matching Vendor:
    
DISTANCE = Calculate_Distance(
    user_coordinates: [28.5567, 77.1234],
    vendor_coordinates: vendor_location
)

PROXIMITY_SCORE = 100 - (DISTANCE_KM * weight)
├─ < 2 KM: 100 points (Excellent)
├─ 2-5 KM: 80 points (Very Good)
├─ 5-10 KM: 60 points (Good)
├─ 10-15 KM: 40 points (Fair)
└─ > 15 KM: 0 points (Too Far)
```

### Step 3: Vendor Performance Scoring

```
For Each Matching Vendor:

VENDOR_SCORE = 0

├─ Average Rating (0-20 points)
│  ├─ 5 stars: 20 points
│  ├─ 4.5+ stars: 18 points
│  ├─ 4 stars: 15 points
│  └─ < 4 stars: Lower points

├─ Response Time (0-15 points)
│  ├─ Last response < 5 min: 15 points
│  ├─ Last response 5-15 min: 12 points
│  ├─ Last response 15-60 min: 8 points
│  └─ Last response > 60 min: 0 points

├─ Lead Conversion Rate (0-15 points)
│  ├─ > 60% conversion: 15 points
│  ├─ 50-60% conversion: 12 points
│  ├─ 40-50% conversion: 8 points
│  └─ < 40% conversion: Lower points

├─ Recent Lead Success (0-15 points)
│  ├─ Last 3 leads successful: 15 points
│  ├─ 2 out of 3 successful: 12 points
│  ├─ 1 out of 3 successful: 6 points
│  └─ 0 recent leads: 5 points

├─ Active Hours Match (0-15 points)
│  ├─ Available right now: 15 points
│  ├─ Available in 1 hour: 10 points
│  ├─ Available in 2-3 hours: 5 points
│  └─ Not available today: 0 points

├─ Capacity Check (0-5 points)
│  ├─ Current workload: Low: 5 points
│  ├─ Current workload: Medium: 3 points
│  └─ Current workload: High: 1 point
```

### Step 4: Final Vendor Ranking

```
FINAL_RANKING = (
    PROXIMITY_SCORE * 0.35 +
    VENDOR_SCORE * 0.65
)

RANKING = 0-100 points

Top 3 Vendors Selected Based on Score
```

### Step 5: Lead Distribution Strategy

```
Option A: Primary Distribution
└─ Send to #1 ranked vendor only
   └─ Wait 5 minutes for response
   └─ If no response → Send to #2 vendor
   └─ If no response → Send to #3 vendor

Option B: Parallel Distribution (Recommended)
├─ Send to Top 1 vendor (100% lead)
├─ Check response in 2 minutes
├─ If accepted → STOP
├─ If no response → Send to Top 2 vendor (Backup)
└─ If both decline → Remove from pool & try alternative

Option C: Sequential with Timer
├─ Send to #1 vendor → 3 min timer
├─ If no response + timer expires → Send to #2
├─ If no response + timer expires → Send to #3
└─ If all decline → Notify user + re-qualify
```

---

## 4. MULTI-USER CONCURRENT SCENARIO

### Queue Management System

```
INCOMING_LEADS_QUEUE
│
├─ Lead #001 (Plumber, Delhi, TODAY)
│  ├─ STATUS: QUALIFIED
│  ├─ ROUTING_TIMESTAMP: 14:32:15
│  └─ VENDOR_ASSIGNED: Waiting...
│
├─ Lead #002 (Electrician, Mumbai, THIS_WEEK)
│  ├─ STATUS: QUALIFIED
│  ├─ ROUTING_TIMESTAMP: 14:32:45
│  └─ VENDOR_ASSIGNED: Waiting...
│
├─ Lead #003 (Painter, Bangalore, TODAY)
│  ├─ STATUS: PARTIAL (Missing Budget Info)
│  ├─ ROUTING_TIMESTAMP: 14:33:10
│  └─ ACTION: Follow-up Question Sent
│
└─ Lead #004 (Plumber, Delhi, EMERGENCY)
   ├─ STATUS: QUALIFIED
   ├─ ROUTING_TIMESTAMP: 14:33:25
   ├─ PRIORITY: HIGH
   └─ VENDOR_ASSIGNED: Processing...
```

### Concurrent Lead Processing

```
TIME: 14:32:15
├─ Receive Lead #001 → Queue it
├─ Process Qualification → 2 seconds
├─ Begin Vendor Matching → Start
└─ Meanwhile: Open for Lead #002

TIME: 14:32:45
├─ Receive Lead #002 → Queue it
├─ Lead #001 still matching vendors (3 sec elapsed)
├─ Process Lead #002 Qualification → Parallel
└─ Both running in parallel

KEY PRINCIPLE:
Each lead processed independently
NO BLOCKING (Don't wait for one to finish)
All leads move through pipeline simultaneously
```

### Priority Queue System

```
PRIORITY_LEVELS:
├─ PRIORITY_0: Emergency (Urgent) → Process FIRST
├─ PRIORITY_1: Today → Process SECOND
├─ PRIORITY_2: This Week → Process THIRD
└─ PRIORITY_3: Flexible → Process LAST

REQUEUE_LOGIC:
If vendor not responding after 5 min:
├─ Remove from current pool
├─ Requeue with LOWER priority
├─ Try next best vendor
└─ Notify user: "Connecting you with another vendor..."
```

---

## 5. DATABASE STRUCTURE FOR IMPLEMENTATION

### Users Table
```sql
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    phone_number VARCHAR(15) UNIQUE NOT NULL,
    whatsapp_id VARCHAR(50) UNIQUE,
    name VARCHAR(100),
    city VARCHAR(50),
    area VARCHAR(100),
    gps_latitude DECIMAL(10, 8),
    gps_longitude DECIMAL(11, 8),
    total_leads_created INT DEFAULT 0,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_interaction TIMESTAMP
);
```

### Leads Table
```sql
CREATE TABLE leads (
    lead_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    service_type VARCHAR(50) NOT NULL,
    city VARCHAR(50) NOT NULL,
    area VARCHAR(100) NOT NULL,
    urgency ENUM('TODAY', 'THIS_WEEK', 'FLEXIBLE', 'EMERGENCY'),
    description TEXT,
    budget_min DECIMAL(10, 2),
    budget_max DECIMAL(10, 2),
    gps_latitude DECIMAL(10, 8),
    gps_longitude DECIMAL(11, 8),
    status ENUM('QUALIFIED', 'PARTIAL', 'REJECTED', 'ASSIGNED', 'COMPLETED', 'CANCELLED'),
    qualification_score INT,
    priority INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_vendor_id INT,
    assigned_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (assigned_vendor_id) REFERENCES vendors(vendor_id)
);
```

### Vendors Table
```sql
CREATE TABLE vendors (
    vendor_id INT PRIMARY KEY AUTO_INCREMENT,
    phone_number VARCHAR(15) UNIQUE NOT NULL,
    whatsapp_id VARCHAR(50) UNIQUE,
    business_name VARCHAR(100),
    service_type VARCHAR(50),
    service_areas JSON, -- ["Delhi", "Gurgaon", "Noida"]
    gps_latitude DECIMAL(10, 8),
    gps_longitude DECIMAL(11, 8),
    average_rating DECIMAL(3, 2),
    total_leads_received INT DEFAULT 0,
    successful_conversions INT DEFAULT 0,
    verified BOOLEAN DEFAULT FALSE,
    active BOOLEAN DEFAULT TRUE,
    available BOOLEAN DEFAULT TRUE,
    last_response_time INT, -- seconds
    plan_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (plan_id) REFERENCES pricing_plans(plan_id)
);
```

### Lead Assignment History Table
```sql
CREATE TABLE lead_assignments (
    assignment_id INT PRIMARY KEY AUTO_INCREMENT,
    lead_id INT NOT NULL,
    vendor_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    response_status ENUM('ACCEPTED', 'REJECTED', 'NO_RESPONSE', 'PENDING'),
    response_time INT, -- seconds taken to respond
    responded_at TIMESTAMP,
    completed_at TIMESTAMP,
    rating INT, -- 1-5 stars
    feedback TEXT,
    FOREIGN KEY (lead_id) REFERENCES leads(lead_id),
    FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id)
);
```

---

## 6. AI BOT CONVERSATION FLOW

### Conversation Tree
```
START
│
├─ Greeting
│  └─ "Hi! Welcome to Pinglo. How can I help you today?"
│
├─ Service Type Classification
│  ├─ User: "I need a plumber"
│  ├─ AI: Extracts keyword "plumber"
│  └─ Confirms: "I'll connect you with a verified plumber. Let me collect some details."
│
├─ Location Capture
│  ├─ AI asks: "Which city are you in?"
│  ├─ User: "Delhi, Mayur Vihar"
│  ├─ AI: Validates location in database
│  └─ If invalid: "Sorry, we don't operate in {location} yet."
│
├─ Problem Description
│  ├─ AI: "What's the issue? (Photos welcome!)"
│  └─ User: Provides description + optional photos
│
├─ Urgency Level
│  ├─ AI: "When do you need this?"
│  ├─ Options: [Today] [This Week] [Flexible]
│  └─ User: Selects option
│
├─ Budget (Optional)
│  ├─ AI: "Any budget in mind?"
│  └─ User: Provides or skips
│
├─ AI Qualification Behind Scenes
│  ├─ Validate all data
│  ├─ Search vendors
│  ├─ Calculate scores
│  └─ Rank vendors
│
├─ Lead Transfer to Vendor
│  ├─ AI: "Perfect! I'm connecting you with 'Rajesh Kumar Plumbing'
│  │     Rating: ⭐⭐⭐⭐⭐ (4.8/5)
│  │     Distance: 1.2 km away
│  │     Expected response: Within 5 minutes"
│  │
│  └─ Lead sent to vendor's WhatsApp
│
├─ Real-time Status Updates
│  ├─ After 2 min: "Vendor is reviewing your request..."
│  ├─ After 4 min (if no response): "Contacting another vendor..."
│  └─ On vendor response: "Vendor Rajesh is interested! They'll contact you shortly."
│
└─ END
```

---

## 7. ERROR HANDLING & EDGE CASES

### Case 1: No Vendors Available
```
Trigger: All vendors in area are offline/busy

HANDLING:
├─ Status: "No Vendors Available Now"
├─ User sees: "No verified vendors available right now"
├─ Action options:
│  ├─ Schedule for later
│  ├─ Expand service area search
│  └─ Join waiting list (get notification when vendor comes online)
└─ Backend: Queue for future automatic assignment
```

### Case 2: Vendor Rejection
```
Trigger: Vendor declines the lead

HANDLING:
├─ Immediately try next-best vendor
├─ Don't inform user of rejection
├─ If all decline:
│  ├─ Notify user: "Searching for more vendors..."
│  ├─ Update vendor rejection record
│  ├─ May indicate vendor quality or lead quality issue
│  └─ Analyze pattern
```

### Case 3: Duplicate/Spam Prevention
```
Check 1: Same service, same location, within 2 hours
├─ Action: Show to user: "You already have an active search"
├─ Options: [Continue Waiting] [New Search] [Cancel]
└─ Prevent spam assignments

Check 2: Same user, 5 different services in 10 minutes
├─ Action: Flag as potential spam
├─ Human review needed
└─ Temporarily disable for 1 hour
```

### Case 4: Lead Not Responding
```
Timeline:
├─ After 15 min of no lead response to vendor: "Is this still needed?"
├─ After 30 min of no response: 
│  ├─ Warn vendor: "User not responding"
│  ├─ Mark lead as "STALE"
├─ After 2 hours:
│  ├─ Vendor can unassign
│  ├─ Lead returns to pool if user responds
│  └─ Vendor doesn't lose conversion rate
```

---

## 8. MULTI-USER LOAD HANDLING

### Scalability Example
```
SCENARIO: Black Friday - 10,000 leads in 1 hour

TIME: 12:00 - 13:00 (Peak)
├─ Leads/Min: ~167 leads per minute
├─ Queue Processing:
│  ├─ Qualification: 2 seconds per lead
│  ├─ Vendor Search: 1 second per lead
│  ├─ Assignment: 1 second per lead
│  └─ Total: ~4 seconds per lead
│
├─ System Capacity:
│  ├─ If running 1 instance: 900 leads/hour
│  ├─ If running 3 instances: 2,700 leads/hour
│  ├─ If running 10 instances: 9,000 leads/hour
│  └─ NEED: At least 4 instances (assuming 167 leads/min)
│
└─ Solution: HORIZONTAL SCALING
   ├─ Auto-scale based on queue depth
   ├─ Spin up new instances when queue > 500
   ├─ Spin down when queue < 100
```

### Load Balancing
```
INCOMING LEADS → LOAD BALANCER
                 │
     ┌───────────┼───────────┬──────────┐
     ↓           ↓           ↓          ↓
  Worker-1    Worker-2    Worker-3   Worker-4
  (Process)   (Process)   (Process)   (Process)
  5 leads     5 leads     5 leads     5 leads
  simultaneously

Result: 20 leads processed at once
Instead of: 1 lead at a time
```

---

## 9. IMPLEMENTATION CHECKLIST

### Phase 1: Backend Setup
- [ ] Database design & creation
- [ ] WhatsApp Business API integration
- [ ] AI NLP for service type classification
- [ ] Location validation & geo-coordinates

### Phase 2: Qualification Engine
- [ ] Lead scoring algorithm
- [ ] Intent verification
- [ ] Duplicate check system
- [ ] Completeness validation

### Phase 3: Vendor Matching
- [ ] Geo-location distance calculation
- [ ] Vendor performance metrics tracking
- [ ] Proximity scoring
- [ ] Final ranking algorithm

### Phase 4: Assignment & Routing
- [ ] Lead assignment logic
- [ ] Sequential/parallel distribution strategy
- [ ] Response tracking system
- [ ] Fallback mechanisms

### Phase 5: Multi-User Handling
- [ ] Queue management system
- [ ] Priority queue implementation
- [ ] Concurrent processing
- [ ] Load balancing setup

### Phase 6: Monitoring & Analytics
- [ ] Lead conversion tracking
- [ ] Vendor performance analytics
- [ ] System health monitoring
- [ ] Spam detection system

### Phase 7: Testing
- [ ] Unit tests for qualification
- [ ] Integration tests for routing
- [ ] Load testing (simulate peak traffic)
- [ ] User acceptance testing

---

## 10. SUCCESS METRICS

```
KPIs to Track:

1. Lead Quality
   ├─ Qualification Score Average: Target > 75
   ├─ Duplicate Rate: Target < 5%
   └─ Spam Detection Rate: Target > 95%

2. Routing Efficiency
   ├─ Avg Lead Assignment Time: Target < 30 seconds
   ├─ First Vendor Response Rate: Target > 80%
   ├─ Lead-to-Vendor Assignment Rate: Target > 90%
   └─ Vendor Acceptance Rate: Target > 70%

3. User Satisfaction
   ├─ Lead Conversion Rate: Target > 60%
   ├─ User Rating: Target > 4.5/5
   ├─ Repeat User Rate: Target > 40%
   └─ Support Tickets: Target < 5%

4. Vendor Performance
   ├─ Response Time Average: Target < 5 minutes
   ├─ Vendor Satisfaction: Target > 4.0/5
   ├─ Plan Tier Upgrade Rate: Target > 30%
   └─ Churn Rate: Target < 10%
```

---

## 11. SUMMARY FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│ USER SENDS MESSAGE TO PINGLO WHATSAPP ACCOUNT                  │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ AI BOT ENGAGES: Asks for Service, Location, Urgency, Details  │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ QUALIFICATION ENGINE: Validates & Scores Lead (0-100)         │
│ Score >= 70? YES → QUALIFIED | NO → Ask Follow-ups            │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ VENDOR MATCHING:                                               │
│ 1. Filter by Service Type & Location                           │
│ 2. Calculate Proximity Score (Distance)                        │
│ 3. Calculate Vendor Performance Score (Rating, Response Time)   │
│ 4. Rank & Select Top 3 Vendors                                 │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ LEAD ROUTING:                                                  │
│ Send to Vendor #1 → Wait 5 min                                 │
│ If No Response → Try Vendor #2                                 │
│ If No Response → Try Vendor #3                                 │
│ If All Decline → Notify User & Re-attempt                      │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│ LEAD ACCEPTED BY VENDOR                                        │
│ → User Notified with Vendor Details                            │
│ → Vendor Contacts User on WhatsApp                             │
│ → Conversion Complete!                                         │
└─────────────────────────────────────────────────────────────────┘
```

---

**End of Flow Documentation**
