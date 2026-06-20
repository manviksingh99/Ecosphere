# 🌍 EcoSphere — Carbon Footprint Tracker

An interactive web application that helps individuals **understand, track, and reduce** their carbon footprint through real-time calculations, personalized action plans, gamified eco-badges, and educational climate quizzes.

## ✨ Features

| Feature | Description |
|---|---|
| **Carbon Calculator** | Multi-category calculator (Transport, Energy, Diet, Waste) with real-time slider inputs |
| **Dashboard & Charts** | Doughnut breakdown chart, historical timeline trend, and personalized climate insights |
| **Action Planner** | 16+ green actions with CO₂ savings, category filters, and custom action creator |
| **Eco-Badges** | Gamified achievement system — unlock Watt Watcher, Transit Hero, Green Gourmet, Zero Hero |
| **Climate Quiz** | 5-question interactive quiz with explanations and Green Scholar badge for perfect scores |
| **Target Setting** | Set custom reduction targets (10%-90%) with visual progress tracking |
| **Tree Offset Calculator** | Shows how many trees are needed to offset your annual footprint |
| **Historical Logs** | Save monthly snapshots and track emissions over time |
| **LocalStorage Persistence** | All data persists across browser sessions |
| **GCP Deployment Panel** | Built-in config viewer for Dockerfile, nginx.conf, app.yaml, cloudbuild.yaml |

## 🛠️ Tech Stack

- **HTML5** — Semantic, accessible markup
- **Vanilla CSS3** — Custom dark glassmorphic theme, responsive grid, micro-animations
- **Vanilla ES6 JavaScript** — Modular state management, no frameworks
- **Chart.js** (via CDN) — Doughnut and line chart visualizations
- **Google Fonts** — Inter + Syne typography

## 🚀 Run Locally

```bash
# Using Python
python -m http.server 8000

# Then open http://localhost:8000
```

## ☁️ Deploy to Google Cloud Platform

### Option 1: Cloud Run (Recommended)
```bash
gcloud config set project YOUR_PROJECT_ID
gcloud services enable cloudbuild.googleapis.com run.googleapis.com
gcloud builds submit --config cloudbuild.yaml
```

### Option 2: App Engine
```bash
gcloud app create --region=us-central
gcloud app deploy app.yaml
```

### Option 3: Cloud Storage (Static Hosting)
```bash
gsutil mb -c standard -l us-central1 gs://YOUR_BUCKET_NAME
gsutil web set -m index.html -e index.html gs://YOUR_BUCKET_NAME
gsutil -m rsync -r . gs://YOUR_BUCKET_NAME
```

> See [GCP-DEPLOYMENT-GUIDE.md](GCP-DEPLOYMENT-GUIDE.md) for detailed step-by-step instructions.

## 📁 Project Structure

```
Project/
├── index.html              # Main application page
├── styles.css              # Complete CSS design system
├── app.js                  # Core application logic
├── Dockerfile              # Nginx container for Cloud Run
├── nginx.conf              # Nginx server configuration
├── app.yaml                # App Engine configuration
├── cloudbuild.yaml         # Cloud Build CI/CD pipeline
├── GCP-DEPLOYMENT-GUIDE.md # Deployment documentation
├── README.md               # This file
└── .gitignore              # Git ignore rules
```

## 📜 License

MIT License — Free to use, modify, and distribute.
