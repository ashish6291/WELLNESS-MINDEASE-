# MindEase Wellness (MindEase Lumina)

MindEase Lumina is a full-stack wellness and mindful travel web application combining daily mental wellness tools, an empathetic AI coach, a nature & plant sanctuary, community features, and **MindTravel** — an interactive route planner and destination explorer.

---

## Features

### Wellness Sanctuary
- **Home Dashboard** — Personalized overview of wellness activities, quick actions, and daily routines.
- **Lumina AI Coach** — Empathetic AI wellness chat with conversation history support.
- **Meditation & Audio Player** — Guided mindfulness sessions with an interactive media modal.
- **Exercise & Breathing** — Guided physical and breathing practices.
- **Journal** — Personal reflection and mindfulness journaling.
- **Nature Garden & Plant Guides** — Restorative plant sanctuary and nature-focused exploration.
- **Reels, Explore & Shop** — Wellness short-form content, discovery hub, and curated product catalog with shopping cart.
- **MindConnect & Communication** — Community and messaging views.
- **Auth, Onboarding & Profile** — User onboarding flow, account views, and profile management.

### MindTravel & Destination Explorer
- **Smart Route Planning** — Origin/destination autocomplete, current-location detection, swap button, up to 4 intermediate stops/waypoints, **Avoid Tolls / Avoid Highways / Round Trip** options, and saved routes.
- **Interactive Route Map** — Live route rendering with turn-by-turn steps, numbered stop pins, and clickable highlight pins with **Add Stop** actions.
- **Route Highlights Card** — 2×2 discovery grid inside the route result card covering **Scenic Viewpoints**, **Rest Stops**, **Wellness Retreats**, and **Local Highlights**.
- **Destination Explorer** — Interactive map and ranked lists sorted by **Top Rated** or **Most Famous**:
  - **Famous Places** (price-level badges and links to check official entry fees)
  - **Food Places** (restaurants, cafes, and local eateries)
  - **Hotels & Dorms** (hotels, hostels, dormitories, and homestays)
  - **Hospitals** (nearby hospitals, clinics, and pharmacies with direct call links)
  - **Documents & Permits** (checkable, destination- and travel-mode-aware checklist)
- **Tourist User Guide** — Safety tips (including regional emergency helplines), local etiquette, wellness recommendations, and packing checklist.
- **Trip Tools** — Departure/arrival planner, fuel/CO₂/cost-split calculator, budget explorer, fare check, transport partners with quote requests, trip expense planner, and travel buddies.

### Animations & UX
- Smooth transitions, spring feedback, animated navigation indicators, and ambient background gradients respecting `prefers-reduced-motion`.

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Motion, Lucide Icons
- **Maps & Location:** Google Maps Platform (Maps, Places, Routes)
- **Backend:** Node.js, Express (with optional Python FastAPI reference backend)
- **Data & Persistence:** Supabase and browser `localStorage`

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your own API keys and project credentials (never commit your `.env` file).

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

---

## Available Scripts

- `npm run dev` — Starts the development server
- `npm run build` — Builds the frontend and server for production
- `npm start` — Starts the production build
- `npm run lint` — Runs TypeScript type-checking
- `npm run clean` — Removes build output
