# Rummage 🔍

> "Rummage through, Find your meant to be (thing)"

**Rummage** is a fun, modern, and gamified community marketplace prototype. This repository contains the complete sign-up, login, and dashboard flow, featuring an interactive **Tinder-like product matching swiper** ("Rummage Swipe"), dynamic search, listing publication, and custom sliding theme toggles.

---

## Key Features

1. **Interactive Landing Page:**
   - Visual header with a logo and theme toggle.
   - Tagline display.
   - **Rummage Showcase Deck Widget:** Shuffler that randomly slides pre-loved collectibles with retro SVG animations.
2. **Dedicated Separate Pages:**
   - Multi-page static templates (`login.html`, `signup.html`, `otp.html`, `home.html`) served by an Express backend.
   - Secure input layouts, password visibility toggles, and developer fallback modal warnings.
3. **Double-OTP Verification:**
   - Sign up verifies both email and phone numbers using separate OTP codes (for development, both are hardcoded to `1234`).
4. **Gamified Rummage Dashboard:**
   - **Home Feed:** Massive search input centered on screen alongside a horizontal category filter list and standard listing cards.
   - **Rummage Swipe Tab:** Tinder-style swiper card deck. Drag and swipe cards using your mouse cursor or press `ArrowLeft` (Pass) and `ArrowRight` (Save) keys. Flashes stamps and indicators.
   - **My Listings Tab:** View active listings published by the logged-in user.
   - **Wish List Tab:** Items saved during the swiping game are collected here.
   - **My Profile Tab:** Details display with log-out actions.
5. **Interactive Theme Swipe Toggle:**
   - Header features a custom sliding theme switch to glide between light and dark modes smoothly.
6. **MongoDB-backed Data Layer:**
   - Users, listings, sessions, themes, and wishlists are persisted in MongoDB.

---

## Installation & Setup

Ensure you have [Node.js](https://nodejs.org/) (v18+) and `npm` installed.

### 1. Clone or Download
Clone this repository to your local machine:
```bash
git clone <repository-url>
cd EquitableTech
```

### 2. Install Dependencies
Install the required Express and CORS backend packages:
```bash
npm install
```

### 3. Configure MongoDB
Create a `.env` file in the project root and add your MongoDB connection string:
```bash
MONGODB_URI=your_mongodb_connection_string
```

### 4. Launch Development Server
Start the server:
```bash
npm run dev
```
You should see:
```text
Rummage server running on port 3000
```

### 5. Open in Browser
Visit the app at:
```text
http://localhost:3000
```

The app now uses MongoDB for users, listings, sign-in sessions, themes, and wishlists. Browser local storage is no longer part of the runtime data flow.

## Vercel Deployment

The repository is configured for Vercel with the serverless entry point in [api/index.js](api/index.js) and routing rules in [vercel.json](vercel.json).

### 1. Add Environment Variables
In your Vercel project settings, add:
```bash
MONGODB_URI=your_mongodb_connection_string
```

### 2. Deploy
Import this repository into Vercel and deploy with the default settings.

### 3. Open the Live Site
Vercel will serve the static frontend from `public/` and route `/api/*` requests to the Express backend.

---

## Default Testing Credentials

To skip signup and explore the swiper/dashboard immediately, you can log in with the pre-seeded account:
- **Username:** `janedoe`
- **Password:** `password123`

To test registration and OTP verification:
1. Click **Sign Up** on the landing page.
2. Fill out all input fields and submit.
3. On the OTP verification screen, input `1234` for both the Email OTP and Phone OTP fields to create your account!

---

## Notes for Deployment

- Keep `.env` out of Git. The repository is already configured to ignore it.
- `node_modules/` is ignored, so only source files and deployment config are tracked.
- The frontend stores no app data in `localStorage`; login state, theme, and wishlist data are all read from or written to MongoDB through the API.
- The repo no longer depends on local JSON seed files at runtime.
