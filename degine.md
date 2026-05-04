# 🟢 MVP Architecture (FREE) – WhatsApp Automation System

## 📌 Overview
This is a lightweight, scalable MVP architecture to automate WhatsApp-based lead handling **without using paid APIs**. It leverages WhatsApp Web automation with a backend processing pipeline.

---

## ⚙️ System Flow



---

## 🧩 Architecture Breakdown

### 1. WhatsApp Web Bot
- Technology: `whatsapp-web.js`
- जिम्मेदारी:
  - Incoming messages receive करना
  - Outgoing replies भेजना
- Acts as the entry point of the system

---

### 2. Message Parser (Node.js)
- Technology: Node.js
- जिम्मेदारी:
  - User messages को समझना (intent detection)
  - Extract:
    - Service type (Plumber, Electrician, etc.)
    - Location
    - Urgency
    - Description
  - Route message to correct state

---

### 3. State Manager (Redis / Database)
- Technology: Redis (recommended) or DB
- जिम्मेदारी:
  - User conversation state track करना
  - Example states:
    - `AWAITING_SERVICE`
    - `AWAITING_LOCATION`
    - `AWAITING_DESCRIPTION`
  - Multi-user handling enable करता है

---

### 4. Backend System (Leads + Vendors)
- Existing system integration
- जिम्मेदारी:
  - Lead creation
  - Lead qualification
  - Vendor matching logic
  - Lead routing

---

### 5. Auto Reply Engine
- Powered by WhatsApp Web Bot
- जिम्मेदारी:
  - Dynamic responses भेजना
  - पूछे गए सवालों के आधार पर next question trigger करना
  - Vendor connection updates देना

---

## 🔁 End-to-End Flow

1. User sends message on WhatsApp
2. Bot receives message via WhatsApp Web
3. Message Parser processes intent
4. State Manager determines next step
5. Backend handles:
   - Lead creation
   - Vendor matching
6. Bot sends response back to user

---



This MVP architecture is ideal for:
- Testing business idea
- Initial user acquisition
- Building core backend logic

Scale to official API once traction is achieved.