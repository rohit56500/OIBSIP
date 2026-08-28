# OIBSIP — Web Development & Full-Stack Internship

**Intern:** Rohit Bhagat  
**Internship:** Oasis Infobyte Student Internship Program (OIBSIP)  
**Track:** Frontend & Full-Stack Web Development Track (Levels 1, 2, & 3)  
**Year:** 2026

---

## 🏆 Project Portfolio Overview

This repository contains all completed tasks across **Level 1**, **Level 2**, and **Level 3** of the OIBSIP Internship Program:

| Level | Task | Project Name | Tech Stack | Status |
|---|---|---|---|---|
| **Level 3** | Task 1 | **PizzaNow Full-Stack Ordering Platform** | Node.js, Express, JWT, Razorpay, Node-Cron, Nodemailer | ✅ Complete |
| **Level 2** | Task 1 | **CalcPro Browser Calculator** | HTML5, CSS Grid, Vanilla JS (No eval) | ✅ Complete |
| **Level 2** | Task 2 | **Dr. APJ Abdul Kalam Tribute Page** | HTML5, CSS3, Typography, Responsive Timeline | ✅ Complete |
| **Level 2** | Task 3 | **TaskFlow To-Do Web Application** | Vanilla JS, localStorage, Inline Edit, Timestamps | ✅ Complete |
| **Level 2** | Task 4 | **AuthVault Authentication System** | Web Crypto SHA-256, Session Auth, Validation | ✅ Complete |
| **Level 1** | Task 1 | **Coursify Online Learning Landing Page** | HTML5, CSS3, Flexbox/Grid, Dark Cyber Theme | ✅ Complete |
| **Level 1** | Task 2 | **Personal Developer Portfolio** | Semantic HTML5, CSS Grid, SVG Graphics | ✅ Complete |
| **Level 1** | Task 3 | **ThermoPulse Temperature Converter** | Vanilla JS, Live Math, Thermometer Visualizer | ✅ Complete |

---

## 🔥 Level 3: Task 1 · Pizza Delivery Full-Stack Application

**Directory:** [`level-3-pizza-app/`](./level-3-pizza-app/)  
**User App URL:** `http://localhost:5000`  
**Admin Portal URL:** `http://localhost:5000/admin.html`

### Features Implemented:
#### 👤 User Side:
- ✅ **Registration with Email Verification:** Email activation token sent via Nodemailer with verification link (`/verify.html`).
- ✅ **JWT Authentication & Password Hashing:** Secure bcrypt password hashing and JWT authorization token.
- ✅ **Forgot Password Flow:** Secure password reset link dispatched via email (`/reset-password.html`).
- ✅ **Signature Pizzas Menu:** Chef-selected gourmet pizzas with real-time stock indicators.
- ✅ **4-Step Custom Pizza Builder:**
  - **Step 1:** Choose a Pizza Base (5 options: *Thin Crust, Cheese Burst, Hand Tossed Classic, Pan Crust, Gluten-Free Artisan Base*)
  - **Step 2:** Choose a Sauce (5 options: *Classic Italian Marinara, Spicy Peri-Peri, Creamy Garlic Alfredo, Smoky Tangy BBQ, Fresh Basil Pesto*)
  - **Step 3:** Choose Cheese Type (*Mozzarella, Sharp Cheddar, Aged Parmesan, Smoked Gouda, Vegan Cheese*)
  - **Step 4:** Choose Vegetables (*Multiple select with instant price calculator*)
- ✅ **Razorpay Checkout Integration:** Test mode transaction modal with one-click sandbox payment verification.
- ✅ **Real-Time Order Tracking:** 4-stage visual progress bar (*Order Received ➔ In Kitchen ➔ Sent to Delivery ➔ Delivered*) with auto-polling every 3 seconds.

#### 🛡️ Admin Side:
- ✅ **Dedicated Admin Login:** Restricted credentials (`admin@pizzanow.com` / `Admin@1234`), separate from user registration.
- ✅ **Live Inventory Management Dashboard:** Real-time stock counts for all bases, sauces, cheeses, and vegetables.
- ✅ **Automatic Stock Decrement:** Stock is automatically deducted when a customer places an order.
- ✅ **Manual Stock Controls:** Quick +/- buttons and threshold configurations per ingredient.
- ✅ **Automated Low-Stock Email Alerts:** Background `node-cron` job checks stock every 2 minutes and dispatches Nodemailer alerts to the admin when stock falls &le; threshold.
- ✅ **Order Status Management:** Admin updates order state (e.g. *In Kitchen* ➔ *Sent to Delivery*), instantly reflecting on the customer's live tracking view.

---

## ⚡ Level 2 Projects

### Task 1: CalcPro Calculator
- **File:** [`task-4-calculator/`](./task-4-calculator/index.html)
- Custom calculator engine without `eval()`
- Operator chaining (e.g. `5 + 3 × 2`)
- Division by zero protection (`Cannot divide by 0` error display)
- Backspace (⌫), sign toggle (+/-), percentage (%)
- Full keyboard support (0-9, +, -, *, /, Enter, Backspace, Esc)

### Task 2: Dr. APJ Abdul Kalam Tribute Page
- **File:** [`task-5-tribute-page/`](./task-5-tribute-page/index.html)
- 4 original written biography sections
- 10-milestone interactive timeline from 1931 to 2015
- Prominent public-domain portrait with SVG fallback
- Distinctly styled quote blocks & Vision 2020 cards
- Multi-color palette (Dark ink, warm parchment, navy blue, beige)

### Task 3: TaskFlow To-Do Web App
- **File:** [`task-6-todo-app/`](./task-6-todo-app/index.html)
- Separate Pending and Completed task lists
- Inline task text editing with instant save
- Permanent task deletion with animated slide-out
- Live task counters ("X pending", "Y completed")
- Created and completed timestamps on each item
- `localStorage` persistence across browser refreshes
- Empty state friendly illustrations

### Task 4: AuthVault Client Authentication
- **File:** [`task-7-login-auth/`](./task-7-login-auth/register.html)
- Registration with validation (min 8 chars, 1+ number)
- Live password strength indicator & show/hide password toggle
- Duplicate account prevention
- SHA-256 cryptographic password hashing using browser `crypto.subtle`
- Protected dashboard page (`dashboard.html`) guarded by session check

---

## 🎨 Level 1 Projects

### Task 1: Coursify E-Learning Landing Page
- **File:** [`task-1-landing-page/`](./task-1-landing-page/index.html)
- Sticky glassmorphic navbar with dual CTAs
- Metrics section, 6-card feature grid with hover glow
- Split topology diagram & 3-tier student pricing
- Responsive across desktop, tablet, and mobile

### Task 2: Rohit Bhagat Portfolio
- **File:** [`task-2-portfolio/`](./task-2-portfolio/index.html)
- Digital developer résumé with SVG avatar & glowing ring
- 18-skill category grid (Frontend, Backend, DevOps)
- 4 realistic student project showcases with live preview links
- Smooth scroll navigation & contact form

### Task 3: ThermoPulse Temperature Converter
- **File:** [`task-3-temperature-converter/`](./task-3-temperature-converter/index.html)
- Real-time conversion across Celsius, Fahrenheit, Kelvin, and Rankine
- Absolute zero bound detection with animated warning
- Animated SVG mercury thermometer with color shifting
- 5 quick physical preset buttons & copy-to-clipboard API

---

## 🚀 How to Run the Projects

### 1. Run Level 1 & Level 2 Projects (Static Server)
```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

### 2. Run Level 3 Pizza Full-Stack Server
```bash
cd level-3-pizza-app
npm install
npm start
# User Storefront: http://localhost:5000
# Admin Command:   http://localhost:5000/admin.html
```

---

## 📦 Directory Structure

```
OIBSIP/
├── README.md
├── index.html                           ← Master Showcase Hub
├── hub-styles.css
│
├── level-3-pizza-app/                   ← LEVEL 3 FULL-STACK PROJECT
│   ├── server.js                        ← Express Server
│   ├── db.js                            ← Database & JSON Store
│   ├── cron.js                          ← Node-Cron & Nodemailer Monitor
│   ├── package.json
│   ├── routes/
│   │   ├── auth.js                      ← User & Admin JWT Auth + Email Verification
│   │   ├── inventory.js                 ← Inventory & Stock Control API
│   │   └── orders.js                    ← Razorpay Order & Live Status API
│   └── public/
│       ├── index.html                   ← User Storefront & 4-Step Builder
│       ├── admin.html                   ← Admin Inventory & Order Panel
│       ├── verify.html                  ← Email Verification Landing Page
│       ├── reset-password.html          ← Password Reset Flow
│       ├── styles.css                   ← Master Styling
│       └── app.js                       ← Client Application Engine
│
├── task-4-calculator/                   ← LEVEL 2 TASK 1
│   ├── index.html
│   ├── styles.css
│   └── script.js
│
├── task-5-tribute-page/                 ← LEVEL 2 TASK 2
│   ├── index.html
│   └── styles.css
│
├── task-6-todo-app/                     ← LEVEL 2 TASK 3
│   ├── index.html
│   ├── styles.css
│   └── script.js
│
├── task-7-login-auth/                   ← LEVEL 2 TASK 4
│   ├── register.html
│   ├── login.html
│   ├── dashboard.html
│   ├── styles.css
│   └── auth.js
│
├── task-1-landing-page/                 ← LEVEL 1 TASK 1
│   ├── index.html
│   └── styles.css
│
├── task-2-portfolio/                    ← LEVEL 1 TASK 2
│   ├── index.html
│   └── styles.css
│
└── task-3-temperature-converter/        ← LEVEL 1 TASK 3
    ├── index.html
    ├── styles.css
    └── script.js
```

---

*Submitted for evaluation in the Oasis Infobyte Student Internship Program (OIBSIP) by Rohit Bhagat.*
