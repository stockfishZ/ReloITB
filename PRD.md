# Product Requirements Document (PRD): AntiMubazir

**Version:** 1.0  
**Date:** 28 November 2026  
**Project:** Final Project WI2011 Agama Islam — Institut Teknologi Bandung (ITB)  
**Team:** Kelompok 1 | Kelas K30 (7 Mahasiswa STEI ITB)  
**Project Directory:** `D:\Project\AntiMubazir`

---

## 1. Executive Summary & Context

### 1.1 Background & Problem Statement
- **Food Waste & Food Access Gap in Bandung:** Based on WRI Indonesia (2024), Bandung generates ~1,496 tons of waste/day, of which ~44.5% is food waste. Meanwhile, BPS reports a Prevalence of Undernourishment (PoU) of 7.89% nationally and 5.85% in Bandung.
- **Project Pivot Context:** The original proposal (*Upaya Pengurangan Food Waste dan Intervensi Gizi Komunitas Pra-Sejahtera*) planned to partner with Food Bank Bandung to rescue hotel buffet surplus. Because Food Bank Bandung is closed, and the team has Rp 0 budget with presentation on **Tuesday, 1 December 2026**, the team is pivoting to a scalable, zero-budget **digital + field-tested STEI solution**.
- **Core Concept:** **AntiMubazir** combines two practical tools in one mobile-first Indonesian web app:
  1. **Too Good To Go–style Campus & Neighborhood Surplus Food Board (*Berbagi Pangan*)** — connecting leftover untouched food from campus events, bakeries, *kantin*, and *warung* around ITB/Bandung to students and nearby communities before it is wasted.
  2. **Zero-Waste Leftover-to-Nutrition Recipe Finder (*Olahan Sisa & Gizi*)** — turning leftover *kos*/household ingredients into quick, affordable, *Isi Piringku*-balanced meals, paired with food-storage guides and Islamic anti-*israf* education.

### 1.2 Academic Rubric Alignment (WI2011 — Target Score 85–90)
Every product decision must support the course grading rubric:
- **Concrete & Sustainable (*Sustain*):** Remains usable online after the Tuesday presentation (not a one-off event).
- **Clear Target & Location:** Campus & surrounding Bandung community (ITB Ganesha, Masjid Salman, Kos/Warung Tamansari, Dago, Simpang Dago).
- **Community Involvement >= 50 People:** Achieved via live in-person QR field demos (20–30 people) + Pre/Post online survey & app trial (40+ respondents).
- **Measurable Before–After Impact:** Live impact metrics + in-app survey funnel for Portfolio Slide 6.
- **Video & Portfolio Evidence:** Clean mobile UI for screen recordings, live demo capability on phones, and food-safety verification UX.

---

## 2. Target Users & Personas

1. **Mahasiswa / Anak Kos (Primary Consumer):**
   - Needs cheap, nutritious meals from limited leftover ingredients (*nasi sisa*, eggs, tempe, wilting veggies) using minimal equipment (`Rice Cooker`, `Teflon`) and access to free/low-cost surplus food nearby.
2. **Penyedia Surplus / Mitra Lokal (Supplier):**
   - *Panitia seminar/acara kampus*, *kantin*, *warung*, and local bakeries around ITB/Dago/Tamansari who have untouched surplus portions at closing/event end and want a 30-second way to post them safely.
3. **Warga Sekitar & Komunitas Uji Coba (Field Testers):**
   - Everyday Bandung residents/vendors approached during field socialization who need simple, zero-jargon Bahasa Indonesia UX and clear food-storage tips.

---

## 3. Product Scope & Functional Requirements

### 3.1 Global Shell, Branding & Live Impact Banner
- **Language:** 100% **Bahasa Indonesia** in the user-facing UI.
- **Mobile-First Layout:** Responsive container optimized for mobile phones (`360px–430px` primary viewport) with sticky bottom tab bar on mobile and top tabs on desktop (`>= 768px`).
- **Live Impact Dashboard (Header Banner):**
  - Displays cumulative metrics dynamically updated when users claim surplus portions or log cooked leftover recipes:
    - `Porsi Terselamatkan` (portions)
    - `Food Waste Dicegah` (kg)
    - `Estimasi Hemat` (Rp)
- **Demo Safety Controls:** Include a subtle `"Reset Demo"` action in the footer so presenters can restore clean sample data before live class demos.

---

### 3.2 Feature 1: Berbagi Pangan (Too Good To Go–Style Surplus Board)
**Goal:** Enable hyperlocal redistribution of untouched surplus food around ITB & Bandung with explicit food-safety checks.

#### Core Requirements:
1. **Discovery & Filtering:**
   - Search bar (filters by food title, vendor name, or street/campus location).
   - Category filter chips: `Semua`, `Makanan Matang`, `Roti & Kue`, `Bahan Segar`, `Event Kampus`.
   - Toggle filter: `Hanya yang masih tersedia` (hide sold-out listings).
2. **Surplus Listing Card Schema:**
   - `id`, `title`, `vendor`, `category`
   - `priceType` (`gratis` | `tebus`) and `priceAmount` (e.g., `Rp 0` / `Gratis` or `Tebus Murah Rp 5.000`)
   - `portionsLeft` / `totalPortions`
   - `gramsPerPortion`, `estimatedRetailValueRp`
   - `pickupWindow` (e.g., `19.30 - 21.00 WIB`), `location`, `whatsapp`
   - `description`
   - `safetyBadges` (e.g., `Layak Konsumsi`, `Belum Tersentuh Konsumen`, `Halal`)
3. **Claim Flow (`Klaim Porsi` Modal):**
   - User selects portion count (`1` or `2`, capped at `portionsLeft`).
   - User enters optional name/note and confirms pickup within `pickupWindow`.
   - On submit:
     - Decrements `portionsLeft` (marks `Habis` when `0`).
     - Generates a unique claim code (`AMB-XXXX`).
     - Logs the claim into a `"Klaim Aktif Saya"` section with pickup location, pickup checklist, and a pre-filled `wa.me` WhatsApp confirmation link.
     - Increments the global Impact Banner counters (`portionsSaved`, `gramsSaved`, `moneySavedRp`).
4. **Post Surplus Flow (`+ Bagikan Makanan` Modal):**
   - Form fields: food name, provider/vendor, category, portions, `Gratis` vs `Tebus Murah` price, pickup window, pickup location, WhatsApp number, description.
   - **Mandatory Food Safety Checklist (3 checkboxes required before submit):**
     1. Food is untouched excess stock (not plate leftovers).
     2. Verified safe in smell, taste, appearance, and temperature; stored hygienically.
     3. Halal and safe to consume before the stated pickup deadline.
5. **Data Persistence:**
   - Must work offline/zero-config via `localStorage` out of the box.
   - Should optionally support easy connection to a lightweight free backend (e.g., Firebase Realtime DB, Supabase, or Google Apps Script Web App -> Google Sheets) so multiple phones can share live posts/claims during field tests.

---

### 3.3 Feature 2: Olahan Sisa & Gizi (Leftover-to-Nutrition Recipe Finder)
**Goal:** Help students and households turn leftover ingredients into nutritious, budget-friendly meals instead of throwing them away.

#### Core Requirements:
1. **Multi-Select Ingredient Picker:**
   - Grouped into 3 clear categories: `Karbohidrat` (e.g., Nasi Sisa, Roti Tawar, Mie/Pasta, Kentang), `Protein` (Telur, Tempe, Tahu, Ayam Suwir, Sarden/Ikan), `Sayur & Buah` (Wortel, Bayam/Kangkung, Kol/Sawi, Tomat, Cabai & Bawang, Pisang Matang).
   - Quick `"Reset Bahan"` button + selected ingredient counter.
2. **Cooking Method Filter:**
   - Filter by `Semua Alat`, `Teflon / Kompor`, or `Rice Cooker` (critical for *anak kos*).
3. **Smart Matching & Ranking Engine:**
   - Compute match percentage per recipe (`matchedCount / requiredIngredients.length`).
   - Sort recipes by highest match % descending (prioritizing 100% / near-complete matches).
   - Show clear ingredient tags on each card: green for ingredients the user already selected, muted/amber for missing ingredients.
4. **Recipe Detail & Nutrition Modal:**
   - Displays prep time (minutes), cooking tool, servings, **Isi Piringku Nutrition Breakdown** (Karbohidrat, Protein, Serat/Vitamin + estimated `kcal`), estimated grams of food waste prevented, and estimated Rupiah saved.
   - Step-by-step simple cooking instructions.
   - **"Saya Masak Ini! (+Catat Dampak)"** button that logs the prevented waste and savings directly into the live Impact Banner with toast confirmation.

---

### 3.4 Feature 3: Simpan & Edukasi (Storage Guide + Islamic Values + Survey)
**Goal:** Address household spoilage, ground the project in Islamic ethics, and capture measurable Before–After user data for the WI2011 report.

#### Core Requirements:
1. **Searchable Food Storage Guide (*Panduan Simpan Anti-Busuk*):**
   - Covers common high-waste items: Nasi Matang, Sayuran Hijau, Tempe & Tahu, Roti Tawar, Telur Ayam, Cabai & Tomat, Pisang, plus a dedicated **Best Before vs. Expired Date** mythbuster card.
   - Shows ideal storage method, shelf-life extension estimate, and clear spoilage warning signs.
2. **Islamic Anti-*Israf* & Ketahanan Pangan Cards:**
   - Concise, accurate citations matching the proposal:
     - **QS. Al-A'raf: 31** (Eat and drink, but do not be extravagant / *israf*).
     - **QS. Al-Isra': 26–27** (Prohibition of wastefulness / *tabdzir*).
     - **QS. Al-Ma'un: 1–3** (Social responsibility to feed the needy).
     - **Hadith Riwayat Muslim (Pesan kepada Abu Dzar)** (Sharing food/broth with neighbors).
3. **Survey & Before–After Data Capture:**
   - Interactive 2-question in-app **Quick Poll** (stored locally with live bar percentages for instant field demo engagement).
   - Prominent **CTA Card linking to the group's Google Form** (`CONFIG.googleFormUrl`) so field testers and online users complete the Pre/Post evaluation (target >= 50 respondents).

---

## 4. Non-Functional Requirements & Design System

- **Visual Design:**
  - Palette: Warm Cream background (`#FAF7F0`), Card Surface (`#FFFFFF`), Deep Emerald primary (`#0F766E` / `#065F46`), Warm Amber accent (`#D97706`), Dark Slate text (`#1F2937`).
  - Typography: Clean sans-serif (`Plus Jakarta Sans` with system font fallback).
  - Accessibility & Touch UX: Minimum 44px tap targets on mobile buttons/chips, clear contrast, keyboard-escapable modals, zero horizontal page overflow.
- **Performance & Deployment:**
  - Fast initial load on mobile data (`< 1s`).
  - Deployable for **Rp 0** on Netlify Drop, Vercel, or GitHub Pages without paid APIs or credit cards.
- **Reliability:**
  - Zero console errors, graceful empty states (e.g., when search returns no recipes/posts), and deterministic demo reset.

---

## 5. Current Codebase State & Agent Handoff Notes

An initial zero-dependency static MVP already exists in `D:\Project\AntiMubazir`:
- `index.html` — Complete 3-tab mobile-first HTML layout + modals.
- `styles.css` — Complete custom styling.
- `data.js` — `CONFIG` (including `googleFormUrl`), 6 `SURPLUS_POSTS`, 16 `INGREDIENTS`, 11 `RECIPES`, 8 `STORAGE_TIPS`, 4 `ISLAMIC_VALUES`, and `QUICK_POLL_QUESTIONS`.
- `app.js` — Client-side state management, `localStorage` persistence, filtering, recipe matching, and claiming/posting flows.
- `README.md` — Local preview and deployment guide.

### Instructions for the Implementing Agent
Depending on user direction, either **enhance the existing static codebase** in `D:\Project\AntiMubazir` or **migrate/upgrade it** (e.g., React/Next.js + Supabase/Firebase) while preserving every functional requirement above. Priority upgrades if time permits before Tuesday:
1. **Multi-Device Cloud Sync (High Value for Demo):** Connect `SURPLUS_POSTS` and claims to a free real-time backend (Supabase, Firebase RTDB, or Google Apps Script) with automatic fallback to `localStorage` if offline.
2. **Real-Time Shareability:** Add a `"Bagikan ke WhatsApp"` button on surplus cards and recipes, plus a built-in QR code modal for field testing.
3. **Pre/Post Survey Alignment:** Ensure `CONFIG.googleFormUrl` is prominently surfaced after a user claims food, logs a cooked recipe, or opens the Edukasi tab.

---

## 6. Acceptance Criteria & Verification Checklist

Before marking the build complete, the implementing agent must verify:
1. **Mobile Viewport (`390x844`) & Desktop (`1280x800`):** No overlapping elements, clipped text, or horizontal scrollbars.
2. **Berbagi Pangan Flow:** Category filters + search work; claiming decrements `portionsLeft`, generates `AMB-XXXX`, updates Impact Banner, and persists on reload; posting enforces the 3-checkbox safety check.
3. **Olahan Sisa Flow:** Selecting ingredients dynamically re-ranks recipes with accurate match percentages; `Teflon`/`Rice Cooker` filter works; `"Saya Masak Ini!"` updates Impact Banner.
4. **Simpan & Edukasi Flow:** Storage search filters correctly; Quick Poll updates percentages; Google Form link opens in a new tab.
5. **Code & Runtime Health:** All JS/TS syntax/build checks pass with zero errors and all HTTP assets return `200 OK` when served locally.
