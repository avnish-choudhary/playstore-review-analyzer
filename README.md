# 🛒 PlayStore Review Analyzer

A full-stack application that fetches Google Play Store app reviews, runs **VADER NLP sentiment analysis**, and presents the results in a premium, animated dashboard UI.

---

## 🏗️ Architecture

```
playstore-review-analyzer/
├── frontend/        # React + Vite UI (glassmorphism design)
└── backend/         # Spring Boot API → Node.js scraper bridge
    └── scraper/     # Node.js + google-play-scraper + vader-sentiment
```

```
Browser → React Frontend → Spring Boot (port 8080) → Node.js Scraper → Google Play Store
```

---

## ✨ Features

- 🔍 Search **any app** on the Google Play Store
- 📊 Analyze up to **3,000 reviews** per app
- 🤖 **VADER NLP** sentiment classification (Positive / Neutral / Negative)
- 📈 Interactive **Pie & Bar charts** (Recharts)
- 🎨 Premium glassmorphism UI with micro-animations
- ⚡ Animated loading states with contextual progress text

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| npm | 9+ |

---

### 1. Backend Setup

```bash
cd backend

# Install Node.js scraper dependencies
cd scraper
npm install
cd ..

# Run the Spring Boot server
./mvnw spring-boot:run
```

The API will be available at `http://localhost:8080`.

---

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The UI will be available at `http://localhost:5173`.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/apps/search?term=<query>&num=50` | Search for apps |
| `GET` | `/api/apps/top?num=50` | Top free apps |
| `GET` | `/api/apps/{appId}` | App details |
| `GET` | `/api/apps/{appId}/reviews?num=3000` | Reviews + sentiment analysis |

---

## 🖥️ Tech Stack

### Frontend
- **React 18** + Vite
- **Recharts** — interactive charts
- **Lucide React** — icons
- Vanilla CSS with glassmorphism & CSS variables

### Backend
- **Spring Boot 3** (Java 17)
- **Node.js** subprocess bridge via `ProcessBuilder`
- **google-play-scraper** — fetches Play Store data
- **vader-sentiment** — VADER NLP sentiment scoring

---

## 📸 Dashboard

The dashboard displays:
- App header (icon, name, developer, rating, installs, genre)
- **Total reviews analyzed**, **overall sentiment trend**, **average star rating**
- **Sentiment distribution** pie chart
- **Sentiment volume** bar chart
- **Review highlights** with per-review sentiment scores

---

## 📂 Project Structure

```
frontend/src/
├── App.jsx             # Root component + routing between views
├── HomeView.jsx        # Search / top apps landing page
├── DashboardView.jsx   # Sentiment dashboard for a selected app
└── index.css           # Global styles, CSS variables, glassmorphism

backend/
├── src/main/java/com/example/backend/
│   ├── controller/ApiController.java    # REST endpoints
│   └── service/PlayStoreService.java    # Node.js subprocess runner
└── scraper/
    └── index.js                          # Node.js scraper + VADER analysis
```

---

## 🛠️ Known Issues / Limitations

- Requires internet access to scrape Google Play Store.
- Google Play scraping is unofficial and may break if the store API changes.
- Large review counts (3000+) may take 10–30 seconds to load.

---

## 📄 License

MIT
