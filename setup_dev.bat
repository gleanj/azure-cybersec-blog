@echo off
REM Development Environment Setup Script for Windows
REM This script sets up both backend and frontend for local development

echo ================================================
echo  AI Cybersecurity Blog - Development Setup
echo ================================================
echo.

REM Check Python
echo Checking prerequisites...

REM Try to find Python 3.11 specifically
py -3.11 --version >nul 2>&1
if errorlevel 1 (
    echo [WARNING] Python 3.11 not found via 'py -3.11'
    echo Trying default python...
    python --version >nul 2>&1
    if errorlevel 1 (
        echo [ERROR] Python is not installed or not in PATH
        pause
        exit /b 1
    )
    set PYTHON_CMD=python
    echo [OK] Python found (using default)
) else (
    set PYTHON_CMD=py -3.11
    echo [OK] Python 3.11 found
)

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH
    pause
    exit /b 1
)
echo [OK] Node.js found

REM Check PostgreSQL
psql --version >nul 2>&1
if errorlevel 1 (
    echo [WARNING] PostgreSQL client not found. Make sure PostgreSQL is installed.
)

echo.
echo ================================================
echo  Setting up Backend
echo ================================================
cd backend

REM Create virtual environment
if not exist "venv" (
    echo Creating Python virtual environment with Python 3.11...
    %PYTHON_CMD% -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install dependencies
echo Installing Python dependencies...
python -m pip install --upgrade pip --quiet
pip install -r requirements.txt --quiet

REM Create .env if it doesn't exist
if not exist ".env" (
    echo Creating .env file...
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
    echo [NOTE] Edit backend\.env to add your API keys
) else (
    echo [OK] .env file already exists
)

echo.
echo Setting up database...
echo Please ensure PostgreSQL is running and create the database:
echo   createdb cybersec_blog
echo   OR in psql: CREATE DATABASE cybersec_blog;
echo.
pause

REM Run migrations
echo Running database migrations...
alembic upgrade head
echo [OK] Database migrations complete

cd ..

echo.
echo ================================================
echo  Setting up Frontend
echo ================================================
cd frontend

REM Install dependencies
echo Installing Node.js dependencies...
call npm install

REM Create .env.local if it doesn't exist
if not exist ".env.local" (
    echo Creating .env.local file...
    (
        echo NEXT_PUBLIC_API_URL=http://localhost:8000
        echo NEXT_PUBLIC_ADMIN_PASSWORD=admin123
    ) > .env.local
    echo [OK] Created .env.local file
) else (
    echo [OK] .env.local file already exists
)

cd ..

REM Create sample data script
echo.
echo Creating sample data setup script...
(
    echo from app.core.database import SessionLocal
    echo from app.models import Category, Tag, Author
    echo.
    echo db = SessionLocal^(^)
    echo.
    echo print^("Creating sample data..."^)
    echo.
    echo # Create categories
    echo categories = [
    echo     {'name': 'Threat Intelligence', 'slug': 'threat-intelligence', 'icon': '🎯', 'color': 'red', 'description': 'Latest threat intelligence and attack trends'},
    echo     {'name': 'Malware Analysis', 'slug': 'malware-analysis', 'icon': '🦠', 'color': 'orange', 'description': 'In-depth malware analysis and reverse engineering'},
    echo     {'name': 'Vulnerabilities', 'slug': 'vulnerabilities', 'icon': '🔓', 'color': 'yellow', 'description': 'CVE disclosures and vulnerability analysis'},
    echo     {'name': 'AI in Security', 'slug': 'ai-security', 'icon': '🤖', 'color': 'purple', 'description': 'AI and machine learning in cybersecurity'},
    echo ]
    echo.
    echo for cat_data in categories:
    echo     existing = db.query^(Category^).filter_by^(slug=cat_data['slug']^).first^(^)
    echo     if not existing:
    echo         cat = Category^(**cat_data^)
    echo         db.add^(cat^)
    echo         print^(f"✓ Created category: {cat_data['name']}"^)
    echo.
    echo # Create tags
    echo tags = ['CVE', 'Zero-Day', 'Ransomware', 'Phishing', 'APT', 'IoT Security', 'Cloud Security', 'Malware', 'Vulnerability', 'Threat Intelligence']
    echo for tag_name in tags:
    echo     tag_slug = tag_name.lower^(^).replace^(' ', '-'^)
    echo     existing = db.query^(Tag^).filter_by^(slug=tag_slug^).first^(^)
    echo     if not existing:
    echo         tag = Tag^(name=tag_name, slug=tag_slug^)
    echo         db.add^(tag^)
    echo         print^(f"✓ Created tag: {tag_name}"^)
    echo.
    echo # Create AI author
    echo existing_author = db.query^(Author^).filter_by^(email='ai@cybersecblog.com'^).first^(^)
    echo if not existing_author:
    echo     author = Author^(
    echo         name='AI Security Analyst',
    echo         email='ai@cybersecblog.com',
    echo         bio='Automated cybersecurity intelligence powered by advanced AI',
    echo         avatar_url=None
    echo     ^)
    echo     db.add^(author^)
    echo     print^("✓ Created AI author"^)
    echo.
    echo db.commit^(^)
    echo print^("\n✅ Sample data initialization complete!"^)
) > backend\init_data.py

echo.
echo ================================================
echo  Setup Complete!
echo ================================================
echo.
echo Next steps:
echo.
echo 1. Start the backend:
echo    cd backend
echo    venv\Scripts\activate
echo    uvicorn app.main:app --reload
echo.
echo 2. Initialize sample data (in another terminal):
echo    cd backend
echo    venv\Scripts\activate
echo    python init_data.py
echo.
echo 3. Start the frontend (in another terminal):
echo    cd frontend
echo    npm run dev
echo.
echo 4. Open your browser:
echo    Frontend: http://localhost:3000
echo    API Docs: http://localhost:8000/docs
echo    Admin:    http://localhost:3000/admin (password: admin123)
echo.
echo Happy coding!
echo.
pause
