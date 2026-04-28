# AutoSchedule — Automated College Timetable Generator
### CS-251 Design and Analysis of Algorithms
**Team:** Abdullah Ahmed (503939) · Abdul Basit Nikray (534531) · Farhan Sajid (504286)

---

## Project Structure

```
vercel-app/
├── vercel.json              ← Vercel build + routing config
├── package.json             ← React app dependencies
├── public/
│   └── index.html
├── src/                     ← React frontend
│   ├── App.js
│   ├── index.js
│   ├── index.css
│   ├── context/
│   │   └── TimetableContext.js
│   └── pages/
│       ├── HomePage.js
│       ├── ConfigurePage.js
│       ├── TimetablePage.js
│       └── AlgorithmPage.js
└── api/                     ← Vercel Serverless Functions (Node.js)
    ├── generate.js          ← POST /api/generate
    ├── validate.js          ← POST /api/validate
    ├── defaults.js          ← GET  /api/defaults
    └── lib/
        └── graphColoring.js ← DSatur algorithm (pure JS)
```

---

## Algorithm Summary

- **Model:** Graph Coloring — sessions = nodes, conflicts = edges, time slots = colors
- **Approach:** DSatur (Degree of Saturation) greedy heuristic
- **Priority:** Lab sessions pre-assigned first as hard constraints

| Phase | Complexity |
|---|---|
| Graph construction | O(n²) |
| DSatur ordering | O(V log V) |
| Greedy coloring | O(V + E) |
| **Overall** | **O(n²)** |

---

## How to Run Locally

```bash
npm install
npm start
```

The React dev server starts at **http://localhost:3000**.  
The `/api/*` routes are handled by Vercel CLI if you use `vercel dev`, or you can test API endpoints directly.

### To run locally with full API support:

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Run with Vercel dev server:
   ```bash
   vercel dev
   ```
   Opens at **http://localhost:3000** with API functions working.

---

## How to Deploy on Vercel (Step by Step)

### Step 1 — Create a GitHub Repository

1. Go to **https://github.com** → click **New repository**
2. Name it `autoschedule` (or anything you like)
3. Keep it **Public**
4. Click **Create repository**

### Step 2 — Push Your Code to GitHub

Open terminal inside the `vercel-app` folder:

```bash
git init
git add .
git commit -m "Initial commit - AutoSchedule Timetable Generator"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/autoschedule.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 3 — Deploy on Vercel

1. Go to **https://vercel.com** → Sign up/Login with your GitHub account
2. Click **"Add New Project"**
3. Click **"Import"** next to your `autoschedule` repository
4. On the Configure page:
   - **Framework Preset:** `Create React App` (Vercel auto-detects this)
   - **Root Directory:** leave as `.` (default)
   - **Build Command:** `npm run build` (auto-filled)
   - **Output Directory:** `build` (auto-filled)
5. Click **"Deploy"**
6. Wait ~1-2 minutes ✅

Vercel gives you a free URL like:  
**`https://autoschedule-xyz.vercel.app`**

### Step 4 — Done!

Every time you `git push` to `main`, Vercel auto-redeploys. No server to manage.

---

## API Endpoints

All hosted at your Vercel domain automatically:

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/defaults` | Returns sample college dataset |
| `POST` | `/api/generate` | Runs DSatur, returns timetable |
| `POST` | `/api/validate` | Checks timetable for conflicts |

### Example: Generate request body
```json
{
  "courses": [
    {
      "name": "Data Structures",
      "teacher": "Dr. Ahmed",
      "student_group": "SE-15A",
      "lectures_per_week": 3,
      "has_lab": true
    }
  ],
  "rooms": [{ "name": "Room-101", "capacity": 40, "type": "Lecture" }],
  "time_slots": ["Mon-08:00", "Mon-09:00"],
  "student_groups": ["SE-15A"]
}
```
