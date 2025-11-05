# Quick Start Guide

Get your AI-powered cybersecurity blog running in 15 minutes!

## Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL 14+
- Git

## Step 1: Clone and Setup (2 minutes)

```bash
# Clone the repository
git clone <your-repo-url> azure_blog
cd azure_blog
```

## Step 2: Database Setup (3 minutes)

### Option A: Local PostgreSQL

```bash
# Create database
createdb cybersec_blog

# Or using psql
psql -U postgres
CREATE DATABASE cybersec_blog;
\q
```

### Option B: Docker PostgreSQL

```bash
docker run --name cybersec-db \
  -e POSTGRES_DB=cybersec_blog \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=yourpassword \
  -p 5432:5432 \
  -d postgres:14
```

## Step 3: Backend Setup (5 minutes)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cat > .env << EOF
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/cybersec_blog
SECRET_KEY=your-secret-key-change-this
ADMIN_PASSWORD=admin123
ENVIRONMENT=development
ENABLE_SCHEDULER=false
CORS_ORIGINS=http://localhost:3000
EOF

# Run migrations
alembic upgrade head

# Start backend
uvicorn app.main:app --reload
```

Backend should now be running at http://localhost:8000

Check: http://localhost:8000/docs (API documentation)

## Step 4: Frontend Setup (5 minutes)

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
cat > .env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ADMIN_PASSWORD=admin123
EOF

# Start frontend
npm run dev
```

Frontend should now be running at http://localhost:3000

## Step 5: Initialize Data (Optional)

Create some sample data:

```bash
cd backend
python -c "
from app.core.database import SessionLocal
from app.models import Category, Tag, Author

db = SessionLocal()

# Create categories
categories = [
    {'name': 'Threat Intelligence', 'slug': 'threat-intelligence', 'icon': '🎯', 'color': 'red', 'description': 'Latest threat intelligence and attack trends'},
    {'name': 'Malware Analysis', 'slug': 'malware-analysis', 'icon': '🦠', 'color': 'orange', 'description': 'In-depth malware analysis and reversing'},
    {'name': 'Vulnerabilities', 'slug': 'vulnerabilities', 'icon': '🔓', 'color': 'yellow', 'description': 'CVEs and vulnerability disclosures'},
    {'name': 'AI in Security', 'slug': 'ai-security', 'icon': '🤖', 'color': 'purple', 'description': 'AI and machine learning in cybersecurity'},
]

for cat_data in categories:
    cat = Category(**cat_data)
    db.add(cat)

# Create tags
tags = ['CVE', 'Zero-Day', 'Ransomware', 'Phishing', 'APT', 'IoT Security', 'Cloud Security', 'Malware', 'Vulnerability', 'Threat Intelligence']
for tag_name in tags:
    tag = Tag(name=tag_name, slug=tag_name.lower().replace(' ', '-'))
    db.add(tag)

# Create AI author
author = Author(
    name='AI Security Analyst',
    email='ai@cybersecblog.com',
    bio='Automated cybersecurity intelligence powered by advanced AI'
)
db.add(author)

db.commit()
print('✓ Sample data created!')
"
```

## What's Next?

### 1. Access the Blog

Visit http://localhost:3000 to see your blog!

### 2. Access Admin Dashboard

1. Go to http://localhost:3000/admin
2. Login with password: `admin123`
3. You'll see the review queue and drafts

### 3. Set Up AI Integration

See [AI_INTEGRATION.md](./AI_INTEGRATION.md) for details.

Quick version:

```bash
# Add your API key to backend/.env
echo "OPENAI_API_KEY=sk-your-key-here" >> backend/.env

# Update backend/app/services/ai_service.py with your provider
# See AI_INTEGRATION.md for code examples
```

### 4. Test Content Aggregation

```bash
# In Python console (backend directory)
python
>>> from app.core.database import SessionLocal
>>> from app.services.aggregator_service import AggregatorService
>>> import asyncio
>>>
>>> db = SessionLocal()
>>> aggregator = AggregatorService(db)
>>>
>>> # Test fetching (will create draft posts)
>>> asyncio.run(aggregator.fetch_all_sources())
```

### 5. Add Content Sources

Option A: Through admin (coming soon in UI)

Option B: Through Python:

```python
from app.core.database import SessionLocal
from app.models import Source, SourceType

db = SessionLocal()

sources = [
    Source(
        name="The Hacker News",
        source_type=SourceType.RSS,
        url="https://feeds.feedburner.com/TheHackersNews",
        is_active=True
    ),
    Source(
        name="Bleeping Computer",
        source_type=SourceType.RSS,
        url="https://www.bleepingcomputer.com/feed/",
        is_active=True
    ),
]

for source in sources:
    db.add(source)

db.commit()
print("✓ Sources added!")
```

## Common Issues

### Backend won't start

**Database connection failed**
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in `.env`
- Check password and database name

**Module not found**
- Activate venv: `source venv/bin/activate`
- Reinstall: `pip install -r requirements.txt`

### Frontend won't start

**Module not found**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

**Can't connect to API**
- Check backend is running on port 8000
- Verify `NEXT_PUBLIC_API_URL` in `.env.local`
- Check CORS settings in backend

### No posts showing

- Initialize sample data (see Step 5)
- Check database has posts: `psql cybersec_blog -c "SELECT count(*) FROM posts;"`
- Verify posts have `status = 'published'`

## Development Tips

### Hot Reload

Both backend and frontend support hot reload:
- Backend: Auto-reloads on file changes
- Frontend: Auto-refreshes on save

### API Documentation

Visit http://localhost:8000/docs for interactive API docs

### Database Inspection

```bash
# Connect to database
psql cybersec_blog

# Useful queries
\dt                          # List tables
SELECT * FROM posts;         # View posts
SELECT * FROM categories;    # View categories
```

### Reset Database

```bash
cd backend
alembic downgrade base
alembic upgrade head
```

## Next Steps

1. ✓ Blog is running locally
2. → Read [AI_INTEGRATION.md](./AI_INTEGRATION.md) to add AI
3. → Read [DEPLOYMENT.md](./DEPLOYMENT.md) to deploy to Azure
4. → Customize categories and design
5. → Add your own content sources

## Get Help

- Check [README.md](../README.md) for full documentation
- Review API docs at http://localhost:8000/docs
- Check browser console for frontend errors
- Check terminal for backend errors

---

You're all set! Start building your AI-powered cybersecurity blog!
