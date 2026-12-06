# ParcelGuard - Smart Courier Management System

A comprehensive web-based system for e-commerce sellers in Bangladesh to manage multi-courier logistics, COD reconciliation, and return fraud prevention.

## 🚀 Features

### 1. Courier Tracking & COD Dashboard
- Unified dashboard for **Pathao, Steadfast, RedX**
- Real-time parcel status: Pending, On the Way, Delivered, Returned
- COD payment tracking: Paid/Unpaid/Partial
- Automatic sync every 30 minutes (configurable)
- Unpaid COD customer listing with amounts

### 2. Customer Return Risk Checker
- Phone-based risk analysis
- Return rate calculation: `(Returned ÷ Total Orders) × 100`
- Risk levels:
  - **High Risk (>40%)** 🔴 - "Danger. Do not send, or ask for advance payment"
  - **Medium Risk (25-40%)** 🟡 - "Be careful. Confirm by phone before sending"
  - **Low Risk (<25%)** 🟢 - "Safe to send the parcel"
  - **New Customer** 🔵 - "No History"
- Bulk check multiple numbers
- Recent check history

### 3. Duplicate Order Remover
- Drag & drop Excel upload (.xlsx, .xls)
- Smart duplicate detection (phone, order ID, tracking code)
- Preview duplicates before removal
- Download cleaned Excel file
- Handles 10MB+ files

### 4. Authentication & Security
- JWT-based authentication
- Secure password hashing (bcrypt)
- HttpOnly cookies
- Rate limiting
- CORS protection

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MySQL 8.0 |
| Auth | JWT (access + refresh tokens) |
| Excel | ExcelJS |
| Charts | Chart.js + react-chartjs-2 |
| Deployment | Docker, Docker Compose |

## 📦 Quick Start

### Prerequisites
- Docker & Docker Compose
- OR Node.js 18+, MySQL 8.0

### With Docker (Recommended)

```bash
# 1. Clone and enter project
cd parcelguard

# 2. Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with your courier API credentials

# 3. Start all services
docker-compose up -d

# 4. Access
# Frontend: http://localhost
# Backend API: http://localhost:5000
# MySQL: localhost:3306