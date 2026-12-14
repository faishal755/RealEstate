# RealEstate - Urban Living

Full-stack real estate marketplace built with Next.js 16 (App Router), React 19, MongoDB, NextAuth v5, ImageKit, Leaflet, and Razorpay. Users can browse verified properties across India, search using natural language, book viewing appointments, list properties, and pay platform fees online.

Live demo: https://real-estate-phi-sable.vercel.app/

## Features

- **Property listings and INR pricing**: Browse apartments, villas, plots, and commercial properties for sale or rent across Indian cities with automatic INR formatting (`₹75 Lac`, `₹1.25 Cr`, `₹45,000/mo`) in `src/lib/formatPrice.ts`.
- **Natural language search (`/ai-hub`)**: Filter properties from plain-text queries (BHK, budget in Cr/Lac/k, city, property type, furnishing, and amenities) via `/api/ai-hub/search`.
- **Interactive maps**: Leaflet map integration (`PropertyMap`) with preset Indian city/locality coordinates and browser distance calculation.
- **Image uploads (`/properties/new`)**: Upload up to 4 images per property (max 5 MB each) to ImageKit via `/api/upload`, with local fallback in development.
- **Viewing appointments (`/properties/[id]/book`)**: Schedule viewings as a logged-in user or guest across morning (`10:00 AM - 01:00 PM`) and afternoon (`02:00 PM - 06:00 PM`) slots.
- **Razorpay payments & receipts**: Order creation (`/api/payments/create-order`), HMAC SHA-256 verification (`/api/payments/verify`), and printable receipts (`ReceiptModal`).
- **Auth & email**: NextAuth v5 with Credentials (bcrypt) and Google OAuth, plus email OTP verification and password reset using Nodemailer.
- **Dashboard (`/dashboard`)**: Manage listed properties, booked visits, incoming inquiries, and payment receipts.

## Tech Stack

- Next.js 16.4.5 (App Router), React 19.3.0, TypeScript 5
- Tailwind CSS v4, Motion, Lucide React
- MongoDB & Mongoose 9
- NextAuth v5 (`next-auth@5.0.0-beta.32`), bcryptjs, jsonwebtoken
- Redux Toolkit & React Redux
- ImageKit, Leaflet, Razorpay, Nodemailer

## Local Setup

### Prerequisites

- Node.js 18+ (20+ recommended)
- MongoDB Atlas cluster or local MongoDB
- ImageKit, Razorpay, and SMTP (Gmail App Password) credentials (Google OAuth optional)

### Install & Run

```bash
git clone <your-repository-url>
cd real-state
npm install
cp .env.example .env.local
```

Update `.env.local` with your credentials:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/realestate?retryWrites=true&w=majority

AUTH_SECRET=your_nextauth_jwt_secret
NEXTAUTH_URL=http://localhost:3000

AUTH_GOOGLE_ID=your_google_client_id.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=your_google_client_secret

EMAIL=your_email@gmail.com
PASS=your_gmail_app_password

IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_imagekit_id

NEXT_PUBLIC_ENABLE_AI_HUB=true
ALLOWED_ORIGIN=http://localhost:3000

RAZORPAY_KEY_ID=rzp_test_your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_razorpay_key_id
```

Start the dev server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### Seeding Sample Data (Dev Only)

While `NODE_ENV !== "production"`, you can seed sample users, properties, and appointments:

- `GET http://localhost:3000/api/seed`
- `GET http://localhost:3000/api/seed?force=true` (clears existing properties and appointments first)

## Scripts

- `npm run dev` - run development server
- `npm run build` - production build
- `npm run start` - start production server
- `npm run lint` - run ESLint

## Author

Faishal Raj Sheikh
