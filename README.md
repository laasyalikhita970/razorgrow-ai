# RazorGrow AI — Bounded Autonomous Sales & Checkout Agent

> **Razorpay AI Buildathon Submission**  
> **Track:** Track 1: AI Growth & Agentic Commerce  
> **Theme:** Bounded Agentic Sales Execution with Verified Razorpay Checkouts

---

## 💡 Problem & Innovation

### The Problem
Traditional e-commerce search engines are passive and rigid. They do not proactively guide buyers, recommend tailored product bundles, or perform intelligent cross-selling. However, deploying completely unconstrained autonomous AI agents introduces severe financial and security liabilities:
1. **Price Hallucination Risk:** LLMs can invent discounted prices or alter totals.
2. **Unauthorized Checkout Execution:** Autonomous agents charging buyer credit cards without explicit human verification violates security protocols and consumer trust.

### The Solution: "Bounded Agentic Execution"
**RazorGrow AI** acts as an autonomous sales copilot for merchants while strictly enforcing **bounded execution**:
- 🤖 **Autonomous Consultation & Upselling:** Uses LLMs with structured outputs to recommend products from the live MongoDB catalog and dynamically generate high-affinity cross-sells.
- 🛡️ **Anti-Hallucination Pricing Gate:** When an order is drafted, the backend independently verifies all item prices and inventory stocks against MongoDB source of truth.
- 🔐 **Explicit Human Authorization:** The AI cannot execute payments autonomously. It outputs an `OrderDraft`, which requires human UI verification before launching the native Razorpay JS checkout.
- 📜 **Full Transparent Audit Trail:** Every reasoning step, tool call, price verification, and Razorpay signature is persisted in `AgentLog`.

---

## 🏗️ System Architecture

```text
                               +-----------------------------+
                               |     Buyer / User UI         |
                               | (React + Tailwind + Lucide) |
                               +--------------+--------------+
                                              |
                     1. Chat / Prompt / Intent| 4. User Authorizes Checkout
                                              v
+-----------------------------------------------------------------------------------------+
|                               Node.js Express Backend API                                |
|                                                                                         |
|  +--------------------+     +------------------------+     +-------------------------+  |
|  |  agentController   | --> | Bounded LLM Reasoning  | --> | Product Catalog Matcher |  |
|  +--------------------+     | (Gemini Flash / Engine)|     +-------------------------+  |
|            |                +------------------------+                  |               |
|            v                                                            v               |
|  +--------------------+                                    +-------------------------+  |
|  |  paymentController | -- 2. Validates against DB prices -|  MongoDB (Product/Order)|  |
|  +--------------------+                                    +-------------------------+  |
|            |                                                            |               |
|            +--- 3. Generates Razorpay Order (Paise amount)              v               |
|            |                                               +-------------------------+  |
|            +--- 5. Verifies Cryptographic HMAC Signature---|   AgentLog Audit Trail  |  |
+------------|------------------------------------------------------------+---------------+
             v                                                            ^
  +--------------------+                                                  |
  | Razorpay Gateway   | ----------------- Signature Callback ------------+
  | (Test Mode SDK)    |
  +--------------------+
```

---

## 📦 Project Structure

```text
razorgrow-ai/
├── server/
│   ├── models/
│   │   ├── Product.js            # MongoDB schema for merchant inventory
│   │   ├── Order.js              # MongoDB schema for orders and status
│   │   └── AgentLog.js           # Transparent audit trail for AI actions
│   ├── controllers/
│   │   ├── agentController.js    # Bounded LLM reasoning & structured drafting
│   │   └── paymentController.js  # Price verification & Razorpay SDK handling
│   ├── routes/
│   │   ├── agentRoutes.js        # /api/agent/chat, /api/agent/products, /api/agent/logs
│   │   └── paymentRoutes.js      # /api/payments/create-order, /api/payments/verify, /failure
│   ├── seed.js                   # Database seeder with 6 merchant products
│   ├── index.js                  # Express server entry point
│   ├── .env.example              # Server environment template
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatInterface.jsx # Conversational sales panel with quick prompts
│   │   │   ├── ProductCatalog.jsx# Live inventory grid with quick actions
│   │   │   ├── CheckoutModal.jsx # Explicit authorization modal with Razorpay JS
│   │   │   └── AuditTrail.jsx    # Real-time transparent telemetry drawer
│   │   ├── App.jsx               # Workspace layout & state orchestration
│   │   ├── index.css             # Tailwind styling & sleek dark-theme
│   │   └── main.jsx
│   ├── index.html                # Includes official Razorpay Checkout SDK
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
├── .env.example
└── README.md
```

---

## 🚀 Quickstart & Setup Guide

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v20+)
- **MongoDB**: Local MongoDB instance running on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI.

---

### 2. Backend Setup
```bash
# Navigate to the server folder
cd server

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Open .env and add your GEMINI_API_KEY (optional, fallback engine provided)
# and RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET

# Seed the database with merchant products
npm run seed

# Start the backend server
npm start
```
The backend will run on: `http://localhost:5000`

---

### 3. Frontend Setup
```bash
# Navigate to client folder in a new terminal
cd client

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
The frontend will run on: `http://localhost:5173`

---

## 🔒 Safety Guardrails Explained

| Guardrail | Purpose | Implementation |
| :--- | :--- | :--- |
| **No Auto-Charge** | AI cannot execute financial transactions autonomously. | Agent outputs `orderDraft` with status `draft`. Human click on "Authorize & Pay" is mandatory. |
| **Database Truth Check** | Eliminates LLM pricing hallucinations. | `paymentController.createOrder` queries MongoDB directly and recalculates price before creating Razorpay order. |
| **Stock Lock & Deduction** | Prevents overselling and race conditions. | Stock is validated prior to order creation and decremented upon Razorpay HMAC signature verification. |
| **Cryptographic Audit Log** | Ensures transparency for compliance and merchant debugging. | Every query, LLM reasoning chain, checkout draft, and payment signature is saved to `AgentLog`. |
| **Automated Failure Recovery** | Preserves sales leads when payments drop. | On gateway failure/dismissal, AI generates recovery recommendations tailored to user intent. |

---

## 🔌 API Reference

### Agent Routes (`/api/agent`)
- `POST /api/agent/chat`: Processes user query, returns structured recommendations, upsells, and optional order drafts.
- `GET /api/agent/products`: Fetches active merchant catalog from MongoDB.
- `GET /api/agent/logs`: Returns historical and real-time audit trail logs for the active session.

### Payment Routes (`/api/payments`)
- `POST /api/payments/create-order`: Validates `OrderDraft` prices against MongoDB and creates a Razorpay test order.
- `POST /api/payments/verify`: Verifies Razorpay checkout signature, marks order `completed`, and decrements stock.
- `POST /api/payments/failure`: Records payment failure and returns automated recovery assistance.

---

## 🏆 Hackathon Evaluation Highlights
1. **End-to-End Working Application:** Includes live React client, Express API, MongoDB Mongoose models, and Razorpay SDK integration.
2. **Innovative Agentic Concept:** Moves beyond simple chatbots into bounded, trustworthy autonomous commerce.
3. **High Code Quality:** Clean modular MVC architecture, proper error boundaries, and production-ready safety mechanisms.
