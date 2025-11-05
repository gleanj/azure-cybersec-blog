@echo off
echo ================================================
echo  Manual Setup - Using Python 3.11 Explicitly
echo ================================================
echo.

echo Step 1: Cleaning up old venv...
cd backend
if exist venv rmdir /s /q venv
echo [OK] Old venv removed

echo.
echo Step 2: Creating venv with Python 3.11...
py -3.11 -m venv venv
echo [OK] Virtual environment created

echo.
echo Step 3: Activating venv...
call venv\Scripts\activate.bat

echo.
echo Step 4: Checking Python version in venv...
python --version

echo.
echo Step 5: Upgrading pip...
python -m pip install --upgrade pip

echo.
echo Step 6: Installing dependencies...
echo This may take a few minutes...
pip install -r requirements.txt

echo.
echo Step 7: Creating .env file...
if not exist ".env" (
    (
        echo DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cybersec_blog
        echo SECRET_KEY=dev-secret-key-change-in-production
        echo ADMIN_PASSWORD=admin123
        echo ENVIRONMENT=development
        echo DEBUG=true
        echo ENABLE_SCHEDULER=false
        echo CORS_ORIGINS=http://localhost:3000
        echo OPENAI_API_KEY=
        echo ANTHROPIC_API_KEY=
        echo NVD_API_KEY=
    ) > .env
    echo [OK] Created .env file
) else (
    echo [OK] .env file already exists
)

echo.
echo ================================================
echo Backend setup complete!
echo ================================================
echo.
echo Next steps:
echo 1. Make sure PostgreSQL is running
echo 2. Create database: createdb cybersec_blog
echo 3. Run migrations: alembic upgrade head
echo 4. Start backend: uvicorn app.main:app --reload
echo.
pause
