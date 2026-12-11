# Rummage 🔍

> "Rummage through, Find your meant to be (thing)"

**Rummage** is a fun, modern, and gamified community marketplace prototype built with the **Retro, Arcade style** aesthetic. This repository contains a full-stack Node.js/MongoDB application with a strict MVC architecture. Look at the documentation pdf for more detailed explanations of why certain decisions were made and to learn more about the technical aspects of the application. 

---

## Key Features

1. **Interactive Swiper Engine:**
   - Tinder-style swiper card deck. Drag and swipe cards using your mouse cursor or press `ArrowLeft` (Pass) and `ArrowRight` (Save) keys. 
2. **Robust Listing Management:**
   - Multi-part forms allow users to upload images and text data simultaneously.
3. **Secure Authentication & OTP:**
   - Registration and sensitive actions (like email updates) require secure email OTP verification via Nodemailer.
4. **Gamified Dashboard:**
   - **Snake Mini-Game:** An interactive Snake game built directly into the dashboard as a fun fallback for users.
   - **Interactive Theme Switch:** Custom sliding toggle to glide between Light and Dark mode.
5. **MVC Backend:**
   - A highly scalable Model-View-Controller backend structure ensuring strict separation of concerns.

---

## Installation & Setup

Ensure you have [Node.js](https://nodejs.org/) (v18+) and `npm` installed.

### 1. Clone & Install
```bash
git clone <repository-url>
cd EquitableTech
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root:
```bash
MONGODB_URI=your_mongodb_connection_string
SMTP_URL=your_smtp_connection_string
```

### 3. Launch Development Server
```bash
npm run dev
```
Visit the app at: `http://localhost:3000`

It has already been hosted on Vercel. Just go to the link: https://shoprummage.vercel.app/

### **Builder's Note:** While it was built with both desktop and mobile user's in mind, the Laptop experience is much much better. Did not have enough time to make it more responsive. Also there are some errors with editing the images uploaded, could not figure it out on time.
--- 

## The Process (How Rummage Was Built)

The development of Rummage was an iterative, design-first journey:

1. **Ideation & Brainstorming**: The initial project requirements were intentionally open-ended, which provided a great blank canvas. Looking at traditional classifieds like Craigslist, it was clear that the standard marketplace aesthetic was a bit boring. To counter this, I opted for a highly engaging, fun, **Retro Arcade / Neubrutalist** aesthetic to make the platform stand out.
2. **Rapid Prototyping (Skipping Figma)**: Traditional workflows usually involve creating high-fidelity mockups in Figma. However, to save time and maintain momentum, I opted for rapid iPad sketching. I drew crude, rough wireframes of the core user flows (swiping, signups, dashboard).
3. **AI-Assisted Development**: Armed with the iPad drawings, I used the **Antigravity** to begin developping the application. I provided Antigravity with the reference sketches and prompted it to generate the foundational HTML and CSS for the authentication flows.
4. **Iterative Polish**: From there, it was a cycle of continuous refinement. I iteratively improved the custom CSS, tweaked the layouts, and implemented the backend logic until the application reached its current, working stage.
5. **Database Seeding**: Seeded the database with listings and users to create a good testing environment, the seeding scripts have been attached in the repository
---


