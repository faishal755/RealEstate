# RealEstate — Urban Living

A full-stack real estate marketplace built with **Next.js 16 (App Router)**, **React 19**, **MongoDB**, **NextAuth v5**, **ImageKit**, **Leaflet**, and **Razorpay** for discovering, listing, booking viewings, and completing platform fee payments for verified properties across India.

**Live Demo:** [https://real-estate-phi-sable.vercel.app/](https://real-estate-phi-sable.vercel.app/)

---

## Key Features

- **Property Listings & Indian Pricing Format**
  - Browse apartments, villas, plots, and commercial properties for **sale** or **rent** across major Indian cities (Mumbai, Bengaluru, Delhi NCR, Pune, Hyderabad, Chennai, etc.).
  - Automatic INR formatting (`₹75 Lac`, `₹1.25 Cr`, `₹45,000/mo`) via [`formatINR`](src/lib/formatPrice.ts).
  - Detailed property pages (`/properties/[id]`) with amenities, furnishing, possession status, and owner contact details.

- **AI Hub — Natural Language Property Search (`/ai-hub`)**
  - Search using plain English queries such as *"3 BHK luxury apartment in Mumbai under 2 Cr with swimming pool"*.
  - Server-side NLP intent parser (`/api/ai-hub/search`) extracts BHK, budget (Crores / Lakhs / Thousands), city, property type, furnishing, and amenities, returning ranked results with `matchScore` and `aiHighlights`.

- **Interactive Property Maps**
  - Built with **Leaflet** (`PropertyMap`), featuring preset coordinates for major Indian cities/localities and distance calculations.

- **Property Publishing & ImageKit CDN Uploads (`/properties/new`)**
  - Authenticated owners can create new listings and upload up to **4 HD images per property** (max 5 MB each) directly to **ImageKit** via `/api/upload`.

- **Direct Viewing Appointments (`/properties/[id]/book`)**
  - Both logged-in users and guests can schedule property viewings across two daily time slots (`10:00 AM - 01:00 PM` and `02:00 PM - 06:00 PM`) with status management (`pending`, `confirmed`, `cancelled`).

- **Razorpay Checkout & Digital Receipts**
  - Integrated **Razorpay** order creation (`/api/payments/create-order`) and HMAC SHA-256 signature verification (`/api/payments/verify`) supporting `buyer`, `seller`, `tenant`, and `landlord` roles.
  - View payment history and download/inspect payment receipts in the dashboard (`ReceiptModal`).

- **Authentication & Email Workflows**
  - **NextAuth v5** supporting Email/Password (bcrypt) and **Google OAuth**.
  - Account registration, OTP email verification, and forgot/reset password flows powered by **Nodemailer**.

- **User Dashboard (`/dashboard`)**
  - Unified management for **My Properties**, **My Appointments**, **Received Inquiries**, and **Payments & Receipts**, synchronized with NextAuth and **Redux Toolkit**.

- **Security & Middleware**
  - In-memory sliding-window rate limiting (`src/middleware.ts`) with differentiated limits for auth, appointments, and general API routes.
  - Production security headers and CORS configuration in `next.config.ts`.

---

## Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Framework** | Next.js `16.4.5` (App Router), React `19.3.0`, TypeScript `5` |
| **Styling & Motion** | Tailwind CSS `v4`, Motion, Lucide React |
| **Database** | MongoDB Atlas, Mongoose `9` |
| **Authentication** | NextAuth `v5` (`next-auth@5.0.0-beta.32`), `bcryptjs`, `jsonwebtoken` |
| **State Management** | Redux Toolkit, React Redux |
| **Media & Maps** | ImageKit CDN, Leaflet |
| **Payments & Email** | Razorpay, Nodemailer |

---

## Project Structure

```text
├── public/                     # Static assets (logo, cover images, icons)
├── scripts/
│   └── seed-data.js            # Standalone database seeding script
└── src/
    ├── auth.ts                 # NextAuth v5 configuration & callbacks
    ├── middleware.ts           # API rate-limiting middleware
    ├── app/
    │   ├── page.tsx            # Landing page
    │   ├── about/              # About page
    │   ├── contact/            # Contact page
    │   ├── ai-hub/             # Natural-language AI property search page
    │   ├── dashboard/          # User dashboard (listings, visits, inquiries, payments)
    │   ├── properties/         # Listings catalog, detail, create (/new), & booking (/book)
    │   ├── robots.ts           # SEO robots configuration
    │   ├── sitemap.ts          # Dynamic sitemap
    │   └── api/                # REST API route handlers
    │       ├── ai-hub/search/
    │       ├── appointments/
    │       ├── auth/
    │       ├── payments/
    │       ├── properties/
    │       ├── seed/
    │       ├── upload/
    │       └── users/me/
    ├── components.tsx/         # UI components (Nav, Footer, PropertyCard, PropertyMap, AuthModel, ReceiptModal, etc.)
    ├── lib/                    # DB connection, ImageKit, Razorpay, Nodemailer, rate limiter, price formatter
    ├── models/                 # Mongoose schemas (User, Property, Appointment, Payment)
    └── redux/                  # Redux store & user slice
```

---

## Getting Started

### 1. Prerequisites

- **Node.js** 18+ (20+ recommended)
- **MongoDB Atlas** cluster (or local MongoDB instance)
- Accounts/keys for **ImageKit**, **Razorpay**, **Nodemailer SMTP** (e.g., Gmail App Password), and optionally **Google OAuth**

### 2. Clone & Install

```bash
git clone <your-repository-url>
cd real-state
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Required variables (see `.env.example`):

```env
# MongoDB
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/realestate?retryWrites=true&w=majority

# NextAuth v5
AUTH_SECRET=your_nextauth_jwt_secret
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (Optional)
AUTH_GOOGLE_ID=your_google_client_id.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=your_google_client_secret

# Nodemailer SMTP
EMAIL=your_email@gmail.com
PASS=your_gmail_app_password

# ImageKit CDN
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_imagekit_id

# Feature Flags & Security
NEXT_PUBLIC_ENABLE_AI_HUB=true
ALLOWED_ORIGIN=http://localhost:3000

# Razorpay
RAZORPAY_KEY_ID=rzp_test_your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_razorpay_key_id
```

> **Security Note:** Never commit `.env.local` or database credentials to Git. If you plan to use `scripts/seed-data.js`, ensure it reads `MONGODB_URI` from environment variables rather than storing credentials in the file.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Seed Sample Data (Development Only)

While running in development mode (`NODE_ENV !== "production"`), you can populate sample users, properties, and appointments by calling:

```text
GET http://localhost:3000/api/seed
```

To wipe and re-seed existing properties and appointments:

```text
GET http://localhost:3000/api/seed?force=true
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Builds the application for production |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint across the codebase |

---

## API Overview

| Endpoint Group | Purpose |
| :--- | :--- |
| `/api/auth/*` | NextAuth handlers, registration, OTP email verification, forgot/reset password |
| `/api/properties`, `/api/properties/[id]` | Create, browse, filter, update, and delete property listings |
| `/api/upload` | Authenticated image upload to ImageKit (max 4 images, 5 MB each) |
| `/api/ai-hub/search` | Natural language property search and match scoring |
| `/api/appointments`, `/api/appointments/[id]` | Schedule viewing appointments and manage inquiry statuses |
| `/api/payments/*` | Razorpay order creation, signature verification, and payment history |
| `/api/users/me` | Fetch/update authenticated user profile |
| `/api/seed` | Development-only database seeder |

---

## Author

**Faishal Raj Sheikh**
