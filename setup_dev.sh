#!/bin/bash

# Development Environment Setup Script
# This script sets up both backend and frontend for local development

set -e  # Exit on error

echo "🚀 Setting up AI Cybersecurity Blog - Development Environment"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo "📋 Checking prerequisites..."

# Check Python
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Python 3 found${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js found${NC}"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠ PostgreSQL client not found. Make sure PostgreSQL is installed.${NC}"
fi

echo ""
echo "🔧 Setting up Backend..."
cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install -q --upgrade pip
pip install -q -r requirements.txt

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cat > .env << 'EOF'
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cybersec_blog
SECRET_KEY=dev-secret-key-change-in-production
ADMIN_PASSWORD=admin123
ENVIRONMENT=development
DEBUG=true
ENABLE_SCHEDULER=false
CORS_ORIGINS=http://localhost:3000
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
NVD_API_KEY=
EOF
    echo -e "${GREEN}✓ Created .env file${NC}"
    echo -e "${YELLOW}  → Edit backend/.env to add your API keys${NC}"
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

# Setup database
echo ""
echo "Setting up database..."
echo -e "${YELLOW}Please ensure PostgreSQL is running and create the database:${NC}"
echo "  createdb cybersec_blog"
echo ""
read -p "Press Enter once database is created (or Ctrl+C to skip)..."

# Run migrations
echo "Running database migrations..."
alembic upgrade head
echo -e "${GREEN}✓ Database migrations complete${NC}"

cd ..

echo ""
echo "🎨 Setting up Frontend..."
cd frontend

# Install dependencies
echo "Installing Node.js dependencies..."
npm install

# Create .env.local if it doesn't exist
if [ ! -f ".env.local" ]; then
    echo "Creating .env.local file..."
    cat > .env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ADMIN_PASSWORD=admin123
EOF
    echo -e "${GREEN}✓ Created .env.local file${NC}"
else
    echo -e "${GREEN}✓ .env.local file already exists${NC}"
fi

cd ..

# Create sample data script
echo ""
echo "📝 Creating sample data setup script..."
cat > backend/init_data.py << 'EOF'
from app.core.database import SessionLocal
from app.models import Category, Tag, Author

db = SessionLocal()

print("Creating sample data...")

# Create categories
categories = [
    {'name': 'Threat Intelligence', 'slug': 'threat-intelligence', 'icon': '🎯', 'color': 'red', 'description': 'Latest threat intelligence and attack trends'},
    {'name': 'Malware Analysis', 'slug': 'malware-analysis', 'icon': '🦠', 'color': 'orange', 'description': 'In-depth malware analysis and reverse engineering'},
    {'name': 'Vulnerabilities', 'slug': 'vulnerabilities', 'icon': '🔓', 'color': 'yellow', 'description': 'CVE disclosures and vulnerability analysis'},
    {'name': 'AI in Security', 'slug': 'ai-security', 'icon': '🤖', 'color': 'purple', 'description': 'AI and machine learning in cybersecurity'},
]

for cat_data in categories:
    existing = db.query(Category).filter_by(slug=cat_data['slug']).first()
    if not existing:
        cat = Category(**cat_data)
        db.add(cat)
        print(f"✓ Created category: {cat_data['name']}")

# Create tags
tags = ['CVE', 'Zero-Day', 'Ransomware', 'Phishing', 'APT', 'IoT Security', 'Cloud Security', 'Malware', 'Vulnerability', 'Threat Intelligence']
for tag_name in tags:
    tag_slug = tag_name.lower().replace(' ', '-')
    existing = db.query(Tag).filter_by(slug=tag_slug).first()
    if not existing:
        tag = Tag(name=tag_name, slug=tag_slug)
        db.add(tag)
        print(f"✓ Created tag: {tag_name}")

# Create AI author
existing_author = db.query(Author).filter_by(email='ai@cybersecblog.com').first()
if not existing_author:
    author = Author(
        name='AI Security Analyst',
        email='ai@cybersecblog.com',
        bio='Automated cybersecurity intelligence powered by advanced AI',
        avatar_url=None
    )
    db.add(author)
    print("✓ Created AI author")

db.commit()
print("\n✅ Sample data initialization complete!")
EOF

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo ""
echo "1. Start the backend:"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   uvicorn app.main:app --reload"
echo ""
echo "2. Initialize sample data (in another terminal):"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   python init_data.py"
echo ""
echo "3. Start the frontend (in another terminal):"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "4. Open your browser:"
echo "   Frontend: http://localhost:3000"
echo "   API Docs: http://localhost:8000/docs"
echo "   Admin:    http://localhost:3000/admin (password: admin123)"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"
