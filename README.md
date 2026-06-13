# 🧱 Jenga Hub — AI Education Platform

Full-stack Next.js hackathon project with Claude AI tutor, mentor pods, holo-classrooms, quizzes, and gamification.

---

## 🔑 You need exactly 3 API keys

| # | Service | What it does | Where to get it | Key name in .env.local |
|---|---------|-------------|-----------------|------------------------|
| 1 | **Neon** (free) | PostgreSQL database | neon.tech → New project → copy connection string | `DATABASE_URL` |
| 2 | **Clerk** (free) | Login / sign-up / auth | clerk.com → New app → API Keys tab | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` |
| 3 | **Anthropic** | Claude AI for tutor, quizzes, pods | console.anthropic.com → API Keys → Create | `ANTHROPIC_API_KEY` |

**Clerk counts as 2 lines** (publishable + secret) but it's one service/account.

---

## ⚡ Setup in 5 minutes

### 1. Fill in your keys
Open `.env.local` and replace the placeholder values:
```
DATABASE_URL="postgresql://..."          ← from Neon
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_... ← from Clerk
CLERK_SECRET_KEY=sk_...                  ← from Clerk
ANTHROPIC_API_KEY=sk-ant-...             ← from Anthropic
```

### 2. Install dependencies
```bash
npm install
```

### 3. Push database schema
```bash
npm run db:push
```

### 4. Seed courses & quizzes
```bash
npm run db:seed
```

### 5. Run
```bash
npm run dev
```
Open **http://localhost:3000** 🎉

---

## 📁 Project structure

```
jenga-hub/
├── app/
│   ├── (app)/               ← protected pages (require login)
│   │   ├── dashboard/       ← home with XP, streaks, active courses
│   │   ├── courses/         ← 6 AI courses with progress tracking
│   │   ├── tutor/           ← streaming Claude chat (history saved to DB)
│   │   ├── pods/            ← mentor pods with 4 teaching styles
│   │   ├── holoclassroom/   ← schedule/join live rooms, @Claude in chat
│   │   ├── quiz/            ← 9 questions, Claude AI explanations
│   │   └── leaderboard/     ← XP rankings, badges
│   ├── api/
│   │   ├── chat/            ← Claude streaming API
│   │   ├── explain/         ← quiz explanation API
│   │   ├── mentor/          ← mentor pod API
│   │   └── holo-ai/         ← live classroom AI
│   ├── sign-in/             ← Clerk sign-in
│   ├── sign-up/             ← Clerk sign-up
│   └── page.tsx             ← landing page
├── components/
│   ├── layout/Sidebar.tsx
│   ├── tutor/TutorChat.tsx
│   ├── quiz/QuizClient.tsx
│   ├── pods/MentorPodClient.tsx
│   └── holoclassroom/HoloClassroomClient.tsx
├── lib/
│   ├── db/schema.ts         ← all DB tables
│   ├── db/index.ts          ← DB connection + relations
│   ├── db/seed.ts           ← seed courses & quizzes
│   ├── actions.ts           ← all server actions
│   └── utils.ts             ← XP logic, badges, helpers
└── .env.local               ← YOUR KEYS GO HERE
```

---

## 🚀 Deploy to Vercel

```bash
npx vercel --prod
```
Add the same 5 env vars in Vercel → Settings → Environment Variables.

---

Built for **Jenga Hub Hackathon** 🧱
