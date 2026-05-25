@echo off
REM ─────────────────────────────────────────────────────────
REM URL Shortener – One-shot local setup (Windows)
REM ─────────────────────────────────────────────────────────

echo.
echo  URL Shortener - Setup
echo  ---------------------

cd backend

echo.
echo  Creating Python virtual environment...
python -m venv venv
if %errorlevel% neq 0 (
    echo  ERROR: Python not found. Install from https://python.org
    pause & exit /b 1
)

echo  Activating venv...
call venv\Scripts\activate.bat

echo  Upgrading pip...
python -m pip install --upgrade pip -q

echo  Installing dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo  ERROR: pip install failed. See errors above.
    pause & exit /b 1
)

REM Explicitly install pydantic-settings in case of resolver issues
pip install "pydantic-settings>=2.2.1,<3.0.0" -q

echo.
echo  Verifying environment...
python check_env.py

if not exist ".env" (
    copy .env.example .env
    echo  .env created.
)

call venv\Scripts\deactivate.bat
cd ..

echo.
echo  Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo  ERROR: npm not found. Install Node.js from https://nodejs.org
    pause & exit /b 1
)
cd ..

echo.
echo  Setup complete!
echo.
echo  *** IMPORTANT: Always activate the venv before running the backend ***
echo.
echo  Terminal 1 - Backend:
echo    cd backend
echo    venv\Scripts\activate
echo    uvicorn app.main:app --reload --port 8000
echo.
echo  Terminal 2 - Frontend:
echo    cd frontend
echo    npm run dev
echo.
pause
