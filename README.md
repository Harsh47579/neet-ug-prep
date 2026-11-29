# NEET UG Preparation & Cohort Intelligence Platform

An ultra-lightweight, high-speed, full-stack NEET UG preparation web application built with **Next.js (App Router)**, **Tailwind CSS**, **Lucide Icons**, **KaTeX** (for instantaneous mathematical and chemical equation rendering), and **Supabase (PostgreSQL + Auth + RLS)**. 

Engineered with zero heavy animation dependencies to ensure instantaneous load times even on low-end laptops, mobile devices, and budget tablets.

---

## ⚡ Key Highlights & Features

### 1. Authentication & Strict 10-User Access Enforcement
- **Public Self-Signup Completely Disabled**: The application operates on an invite-only model capped at exactly 1 Admin and up to 10 Students.
- **Database Trigger Quota**: PostgreSQL trigger `enforce_student_limit` rejects any registration attempt beyond the designated 10 students.
- **Pre-Created Cohort Accounts**:
  - **Admin**: `admin@neet.prep` (Dr. Rajesh Khanna - Head of Academics)
  - **10 Students**:
    1. Aarav Sharma (`aarav.sharma@neet.prep`) — Rank 1 (Score: 700/720)
    2. Diya Patel (`diya.patel@neet.prep`) — Rank 2 (Score: 692/720)
    3. Rohan Verma (`rohan.verma@neet.prep`) — Rank 3 (Score: 678/720)
    4. Ananya Iyer (`ananya.iyer@neet.prep`) — Rank 4 (Score: 672/720)
    5. Kabir Singh (`kabir.singh@neet.prep`) — Rank 5 (Score: 659/720)
    6. Priya Nair (`priya.nair@neet.prep`) — Rank 6 (Score: 656/720)
    7. Aditya Joshi (`aditya.joshi@neet.prep`) — Rank 7 (Score: 642/720)
    8. Meera Sen (`meera.sen@neet.prep`) — Rank 8 (Score: 638/720)
    9. Vikram Malhotra (`vikram.malhotra@neet.prep`) — Rank 9 (Score: 614/720)
    10. Sneha Kulkarni (`sneha.kulkarni@neet.prep`) — Rank 10 (Score: 600/720)
- **One-Click Roster Switcher**: Instant switching between accounts for testing and demonstration.

---

### 2. Admin Command Center (`/admin`)
- **Strict Role Gate**: Only accessible to `role === 'admin'`. Students attempting to navigate here are gated with an access restriction notice.
- **Comparative Leaderboard**:
  - Full cohort rankings 1 to 10.
  - Latest mock test scores out of 720.
  - 4-subject breakdown: Physics (180), Chemistry (180), Botany (180), Zoology (180).
  - Accuracy percentage and total MCQs solved.
  - **Proctoring Violation Tracking**: Color-coded violation badges (tab switching, multi-face flags, webcam dropouts).
  - Dynamic sorting by Rank, Score, Accuracy, Questions Solved, or Violation Count.
- **Student Deep Profile Inspector Modal**: Drill down into individual student score histories, subject accuracy radar, and proctoring incident logs.

---

### 3. Student Dashboard (`/dashboard`)
- **Eye-Friendly Light/Dark Mode**: High-contrast, easy-on-the-eyes theme toggle with persistent preference.
- **Personal Progress Chart**:
  - Lightweight SVG / low-latency charting with tabs for:
    - Mock test progression out of 720 marks.
    - 7-day question solving velocity (MCQs attempted vs correct).
    - Accuracy % trend line.
- **Personal To-Do & Target Tracker**:
  - Add daily study targets categorized by subject (Physics, Chemistry, Botany, Zoology, General).
  - Real-time completion checkboxes with strike-through and progress bar.
  - Quick-fill suggestions ("Revise Electrostatics", "Solve 45 Botany PYQs", "30 Organic Mechanisms").
  - Persistent in Supabase PostgreSQL or fast local storage.
- **Fast KaTeX NEET Equation Engine**:
  - Zero-lag rendering of high-yield formulas across Optics, Thermodynamics, Photosynthesis, and Genetics.
- **Subject-Wise Accuracy Cards**: Detailed metrics for Physics, Chemistry, Botany, and Zoology.

---

## 🛠️ Technology Stack

| Component | Technology | Rationale |
|---|---|---|
| Framework | **Next.js 15 (App Router)** | Zero client runtime overhead, SSR & static generation |
| Styling | **Tailwind CSS** | Zero CSS runtime, minimal bundle size |
| Icons | **Lucide Icons** | Feather-light SVG tree-shaking |
| Math Engine | **KaTeX 0.16** | 100x faster than MathJax, no layout shift |
| Database & Auth | **Supabase (PostgreSQL + RLS)** | Enterprise-grade PostgreSQL with Row-Level Security |
| Charts | **Lightweight SVG** | Instant render with 0 frame drops on mobile/tablets |

---

## 🚀 Getting Started

### 1. Installation
```bash
npm install
```

### 2. Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build
```bash
npm run build
npm start
```

---

## 🗄️ Supabase Setup & Database Configuration

To connect live Supabase credentials:
1. Create a Supabase project at [https://supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase project dashboard and execute the script in [`supabase/schema.sql`](file:///c:/Users/ak286/OneDrive/Desktop/neet/supabase/schema.sql).
3. Create a `.env.local` file with your project keys:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```
4. If `.env.local` is omitted or left empty, the application automatically runs in **Offline Seed Mode**, providing full instant functionality with all 10 students, realistic mock test results, and daily targets pre-loaded!
