# 🌱 SeedLink — MERN Stack Application (v2 with Auth)

**SeedLink** connects farmers with nearby plant nurseries. Features include login/registration for both farmers and nurseries, distance-based nursery sorting, nursery order management, and inventory control.

---

## 📁 Project Structure

```
SeedLink/
├── client/                         # React Frontend
│   ├── public/index.html
│   └── src/
│       ├── components/
│       │   ├── Navbar.js / .css
│       ├── context/
│       │   ├── AuthContext.js       # Global auth state
│       │   └── BookingContext.js    # Booking flow state
│       ├── pages/
│       │   ├── auth/
│       │   │   ├── LoginPage.js
│       │   │   ├── RegisterPage.js  # GPS location capture
│       │   │   └── auth.css
│       │   ├── farmer/
│       │   │   ├── FarmerDashboard.js  # My bookings + order tracking
│       │   │   └── FarmerDashboard.css
│       │   ├── nursery/
│       │   │   ├── NurseryDashboard.js  # Overview + recent orders
│       │   │   ├── NurseryOrders.js     # Full order management
│       │   │   ├── NurseryInventory.js  # Stock & pricing control
│       │   │   └── *.css
│       │   ├── HomePage.js          # Seedling selection
│       │   ├── BookingTypePage.js   # Pre-season vs Normal
│       │   ├── NurseryListPage.js   # GPS-sorted nursery list
│       │   ├── NurseryDetailPage.js
│       │   ├── BookingFormPage.js   # 3-step booking (auth-integrated)
│       │   ├── ConfirmationPage.js
│       │   └── HowItWorksPage.js
│       ├── utils/api.js             # Axios with auth interceptor
│       └── App.js                   # Routes with ProtectedRoute
│
└── server/                          # Node.js + Express Backend
    ├── models/
    │   ├── User.js                  # Farmer & Nursery accounts
    │   ├── Nursery.js
    │   ├── Booking.js
    │   └── Seedling.js
    ├── routes/
    │   ├── authRoutes.js            # Register / Login / /me
    │   ├── nurseryRoutes.js         # Haversine distance sorting
    │   ├── bookingRoutes.js         # Auth-protected CRUD
    │   └── seedlingRoutes.js
    ├── middleware/
    │   └── auth.js                  # JWT protect + role authorize
    ├── seedData.js                  # Auto-seeds data + demo accounts
    ├── index.js
    └── .env
```

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
# Backend
cd server && npm install

# Frontend
cd ../client && npm install
```

### 2. Configure environment (server/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/seedlink
JWT_SECRET=seedlink_super_secret_jwt_key_2024
JWT_EXPIRE=7d
```

### 3. Run

**Terminal 1 — Backend:**
```bash
cd server && npm start
```

**Terminal 2 — Frontend:**
```bash
cd client && npm start
```

Open **http://localhost:3000**

---

## 🔑 Demo Accounts

| Role    | Email              | Password  |
|---------|-------------------|-----------|
| Farmer  | farmer@demo.com   | demo1234  |
| Nursery | nursery@demo.com  | demo1234  |

---

## ✅ Features by Role

### 👨‍🌾 Farmer
- Register/Login with GPS location capture
- Browse seedlings → select booking type → view nurseries sorted by distance
- See real transport cost estimates per nursery based on GPS distance
- Book seedlings (pre-season or normal) via 3-step form
- Dashboard: view all bookings with live status tracking (confirmed → processing → packed → dispatched → delivered)

### 🏪 Nursery
- Register/Login and auto-create nursery profile
- Dashboard with stats (total orders, revenue, pending, dispatched)
- Order Management: expand orders, add transport notes, update status
- Inventory Management: toggle availability, set prices, min/max quantities

### 📍 Distance-Based Sorting
- Farmers capture GPS coordinates during registration or on the nursery list page
- Backend uses **Haversine formula** to calculate real distances
- Nurseries sorted nearest-first to minimize transport cost
- Transport cost estimates shown per nursery per transport method

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|---------|------|-------------|
| POST | `/api/auth/register` | — | Register farmer or nursery |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | Any | Get current user |
| GET | `/api/seedlings` | — | List all seedling types |
| GET | `/api/nurseries?seedlingType=tomato&bookingType=normal&lat=12.7&lon=77.8` | — | Get nurseries sorted by GPS distance |
| PUT | `/api/nurseries/:id/inventory` | Nursery | Update inventory |
| PUT | `/api/nurseries/:id/profile` | Nursery | Update profile |
| POST | `/api/bookings` | Farmer | Create booking |
| GET | `/api/bookings/my` | Farmer | Get my bookings |
| GET | `/api/bookings/nursery/:id` | Nursery | Get orders for nursery |
| PATCH | `/api/bookings/:id/status` | Nursery | Update order status |

---

## 🛠 Tech Stack
- **MongoDB + Mongoose** — Database
- **Express.js** — REST API
- **React 18** — Frontend (React Router v6, Context API)
- **Node.js** — Runtime
- **JWT + bcryptjs** — Authentication
- **Haversine formula** — GPS distance calculation
