# ⚡ Snip — URL Shortener with Analytics

A production-ready, full-stack URL shortening service built with **FastAPI** + **React.js**.
Track every click with rich analytics — devices, browsers, OS, countries, and more.

![Stack](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square&logo=fastapi)
![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react)
![SQLite](https://img.shields.io/badge/SQLite-3-003b57?style=flat-square&logo=sqlite)
![Redis](https://img.shields.io/badge/Redis-7-dc382d?style=flat-square&logo=redis)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat-square&logo=tailwindcss)

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔗 URL Shortening | Turn long URLs into short, shareable links |
| 🏷️ Custom Aliases | Brand your links: `snip/my-product` |
| 📊 Click Analytics | Clicks, unique visitors, browsers, OS, devices |
| 🌍 Location Tracking | Country & city from IP address |
| 📈 Charts | Area, Pie, and Bar charts with Recharts |
| 📱 QR Code Generation | Downloadable PNG QR codes |
| ⏳ Link Expiry | Time-limited links with expiration dates |
| ⚡ Redis Caching | Sub-millisecond cached redirects |
| 🔍 Search & Filter | Search across all your links |
| 🌙 Dark/Light Mode | Beautiful dark-first UI with toggle |
| 🐳 Docker Support | One-command Docker deployment |
| 📖 Swagger Docs | Auto-generated API docs at `/api/docs` |

---

## 🗂️ Folder Structure

```
url-shortener/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, lifespan, CORS
│   │   ├── config.py        # Settings via pydantic-settings
│   │   ├── database.py      # SQLAlchemy engine + Redis client
│   │   ├── models.py        # URL & Click SQLAlchemy models
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   ├── crud.py          # DB operations
│   │   ├── utils.py         # QR, user-agent parsing, IP lookup
│   │   └── routers/
│   │       ├── urls.py      # CRUD API endpoints
│   │       └── redirect.py  # /{short_code} redirect handler
│   ├── .env.example
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ShortenForm.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   ├── QRModal.jsx
│   │   │   ├── URLTable.jsx
│   │   │   └── StatsCard.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── Analytics.jsx
│   │   ├── lib/
│   │   │   └── api.js       # Axios API client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js       # Dev proxy → backend:8000
│   ├── tailwind.config.js
│   ├── nginx.conf           # Production nginx
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 🚀 Local Setup (VS Code)

### Prerequisites

- **Python 3.10, 3.11, or 3.12** — [python.org](https://python.org)
- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **Redis** (optional, app works without it) — [redis.io](https://redis.io)
- VS Code extensions: Python (`ms-python.python`), Debugpy (`ms-python.debugpy`), Tailwind CSS IntelliSense, ES7+ React

---

### ⚡ Quick setup (one command)

**macOS / Linux / WSL:**
```bash
bash setup.sh
```

**Windows (Command Prompt or PowerShell):**
```
setup.bat
```

Then skip to [Running the app](#running-the-app).

---

### Step 1: Open in VS Code

```bash
cd url-shortener
code .
```

---

### Step 2: Backend setup

```bash
# Open a terminal in VS Code (Ctrl+`)
cd backend

# Create virtual environment
python -m venv venv            # macOS/Linux
# python -m venv venv          # Windows (same command)

# Activate it
source venv/bin/activate       # macOS/Linux
# venv\Scripts\activate        # Windows

# Install dependencies
pip install -r requirements.txt

# Create .env (already done if you ran setup.sh/bat)
cp .env.example .env
```

> **Windows note:** If `pip install` fails on `hiredis`, that's fine —
> it's an optional C extension. It's skipped automatically on Windows
> via the `sys_platform != "win32"` marker in requirements.txt.

---

### Step 3: Run the backend

```bash
# From backend/ with venv active:
uvicorn app.main:app --reload --port 8000
```

Backend: **http://localhost:8000**  
Swagger docs: **http://localhost:8000/api/docs**

You can also press **F5** in VS Code after selecting the
`▶ FastAPI Backend` launch configuration.

---

### Step 4: Frontend setup

```bash
# Open a NEW terminal in VS Code
cd frontend
npm install
npm run dev
```

Frontend: **http://localhost:5173**

> Vite automatically proxies `/api` → `http://localhost:8000`.

---

### Step 5: (Optional) Start Redis

**macOS:**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt install redis-server
sudo systemctl start redis
```

**Windows:** Use WSL or [download Redis for Windows](https://github.com/tporadowski/redis/releases)

> The app works without Redis — caching is silently disabled.

---

## 🐳 Docker Setup (One Command)

```bash
# From project root
docker-compose up --build
```

- Frontend: **http://localhost**
- Backend API: **http://localhost:8000**
- Swagger: **http://localhost:8000/api/docs**

---

## 📡 API Reference

### Base URL
```
http://localhost:8000/api
```

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/urls/` | Create short URL |
| `GET` | `/urls/` | List all URLs (paginated) |
| `GET` | `/urls/stats` | Global stats |
| `GET` | `/urls/{id}` | Get URL by ID |
| `GET` | `/urls/{id}/analytics` | Full analytics for a URL |
| `GET` | `/urls/{id}/qr` | Generate QR code (base64) |
| `DELETE` | `/urls/{id}` | Delete a URL |
| `GET` | `/{short_code}` | Redirect to original URL |

### Create Short URL
```http
POST /api/urls/
Content-Type: application/json

{
  "original_url": "https://example.com/very/long/url",
  "custom_alias": "my-link",        // optional
  "title": "My Link",               // optional
  "expires_at": "2024-12-31T23:59:59"  // optional
}
```

**Response:**
```json
{
  "id": 1,
  "original_url": "https://example.com/very/long/url",
  "short_code": "aB3xY7z",
  "custom_alias": "my-link",
  "short_url": "http://localhost:8000/my-link",
  "title": "My Link",
  "created_at": "2024-01-01T12:00:00",
  "expires_at": "2024-12-31T23:59:59",
  "is_active": true,
  "total_clicks": 0,
  "is_expired": false
}
```

### Analytics Response
```json
{
  "url": { ... },
  "analytics": {
    "total_clicks": 142,
    "unique_clicks": 89,
    "browsers": { "Chrome": 80, "Firefox": 40, "Safari": 22 },
    "os_stats": { "Windows": 70, "macOS": 50, "Linux": 22 },
    "devices": { "desktop": 100, "mobile": 30, "tablet": 12 },
    "countries": { "United States": 60, "India": 30, "Germany": 20 },
    "clicks_over_time": [
      { "date": "2024-01-01", "clicks": 12 },
      ...
    ]
  }
}
```

---

## 🗄️ Database Schema

### `urls` table
| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER PK | Auto-increment |
| `original_url` | TEXT | Full URL |
| `short_code` | VARCHAR(20) | Generated code |
| `custom_alias` | VARCHAR(50) | User alias (optional) |
| `title` | VARCHAR(255) | Link label |
| `created_at` | DATETIME | Creation time |
| `expires_at` | DATETIME | Expiry (optional) |
| `is_active` | BOOLEAN | Soft delete |
| `total_clicks` | INTEGER | Click counter |
| `creator_ip` | VARCHAR(50) | Creator IP |

### `clicks` table
| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER PK | Auto-increment |
| `url_id` | INTEGER FK | References `urls.id` |
| `clicked_at` | DATETIME | Click timestamp |
| `ip_address` | VARCHAR(50) | Visitor IP |
| `browser` | VARCHAR(100) | Chrome, Firefox... |
| `os` | VARCHAR(100) | Windows, macOS... |
| `device_type` | VARCHAR(50) | desktop/mobile/tablet |
| `country` | VARCHAR(100) | Visitor country |
| `city` | VARCHAR(100) | Visitor city |
| `referrer` | TEXT | Referring URL |
| `is_unique` | BOOLEAN | First visit from IP |

---

## ☁️ AWS EC2 Deployment

### 1. Launch EC2 Instance
- **AMI:** Ubuntu 22.04 LTS
- **Instance type:** t3.micro (free tier)
- **Security groups:** Open ports 80, 443, 22, 8000

### 2. Server Setup

```bash
# SSH in
ssh -i your-key.pem ubuntu@<EC2_PUBLIC_IP>

# Update & install deps
sudo apt update && sudo apt upgrade -y
sudo apt install -y git docker.io docker-compose nginx nodejs npm python3-pip

# Clone project
git clone https://github.com/yourname/url-shortener.git
cd url-shortener
```

### 3. Configure Environment

```bash
cd backend
cp .env.example .env
nano .env
# Update:
# BASE_URL=http://your-domain.com
# CORS_ORIGINS=["http://your-domain.com"]
```

### 4. Run with Docker

```bash
cd /home/ubuntu/url-shortener
sudo docker-compose up -d --build
```

### 5. Nginx Reverse Proxy

```bash
sudo nano /etc/nginx/sites-available/snip
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/snip /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl restart nginx
```

### 6. SSL with Certbot

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com
```

### 7. PM2 (Alternative to Docker)

```bash
npm install -g pm2

# Backend
cd backend && pip install -r requirements.txt
pm2 start "uvicorn app.main:app --host 0.0.0.0 --port 8000" --name snip-api

# Frontend build
cd ../frontend && npm install && npm run build
pm2 start "npm run preview -- --port 3000" --name snip-ui

pm2 save && pm2 startup
```

---

## 🔧 VS Code Recommended Extensions

```json
{
  "recommendations": [
    "ms-python.python",
    "ms-python.vscode-pylance",
    "bradlc.vscode-tailwindcss",
    "dsznajder.es7-react-js-snippets",
    "esbenp.prettier-vscode",
    "ms-azuretools.vscode-docker",
    "rangav.vscode-thunder-client"
  ]
}
```

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | FastAPI 0.111, Python 3.11 |
| **ORM** | SQLAlchemy 2.0 |
| **Database** | SQLite (PostgreSQL-ready) |
| **Cache** | Redis 7 |
| **Frontend** | React 18 + Vite 5 |
| **Styling** | Tailwind CSS 3 |
| **Animations** | Framer Motion 11 |
| **Charts** | Recharts 2 |
| **HTTP** | Axios |
| **Containers** | Docker + Docker Compose |
| **Web Server** | Nginx |

---

## 📝 License

MIT — free to use, modify, and deploy.
