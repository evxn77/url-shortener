#!/usr/bin/env bash
set -e

echo ""
echo "🔗  URL Shortener – Setup"
echo "──────────────────────────"

echo ""
echo "📦  Setting up Python virtual environment..."
cd backend
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip -q
pip install -r requirements.txt
# Explicitly ensure pydantic-settings is present
pip install "pydantic-settings>=2.2.1,<3.0.0" -q

echo ""
echo "🔍  Verifying environment..."
python check_env.py

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "✅  .env created."
fi
deactivate
cd ..

echo ""
echo "📦  Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo ""
echo "🎉  Setup complete!"
echo ""
echo "⚠️  IMPORTANT: Always activate the venv before running the backend:"
echo ""
echo "  Terminal 1 – Backend:"
echo "    cd backend"
echo "    source venv/bin/activate       # Windows: venv\\Scripts\\activate"
echo "    uvicorn app.main:app --reload --port 8000"
echo ""
echo "  Terminal 2 – Frontend:"
echo "    cd frontend && npm run dev"
echo ""
echo "  Backend: http://localhost:8000/api/docs"
echo "  Frontend: http://localhost:5173"
