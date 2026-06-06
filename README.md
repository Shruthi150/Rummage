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
6. **Robust Mock Database:**
   - Seeded with **30 mock users** and **120 listing items** spread across 10 categories to test the swiping mechanics.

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

### 3. Launch Development Server
Start the local server:
```bash
npm run dev
```
You should see:
```text
Rummage server running on port 3000
```

### 4. Open in Browser
Visit the app at:
```text
http://localhost:3000
```

---

## Default Testing Credentials

To skip signup and explore the swiper/dashboard immediately, you can log in with the pre-seeded account:
- **Username:** `janedoe`
- **Password:** `password123`

To test registration and OTP verification:
1. Click **Sign Up** on the landing page.
2. Fill out all input fields and submit.
3. On the OTP verification screen, input `1234` for both the Email OTP and Phone OTP fields to create your account!
