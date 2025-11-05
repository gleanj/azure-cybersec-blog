# Quick Reference Guide

Fast reference for common tasks and commands.

## Local Development

### Start Development Servers

**Backend:**
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
uvicorn app.main:app --reload
```
Access at: http://localhost:8000

**Frontend:**
```bash
cd frontend
npm run dev
```
Access at: http://localhost:3000

### Database Commands

**Create database:**
```bash
createdb cybersec_blog
# Or in psql:
psql -U postgres -c "CREATE DATABASE cybersec_blog;"
```

**Run migrations:**
```bash
cd backend
alembic upgrade head
```

**Create new migration:**
```bash
alembic revision --autogenerate -m "description"
```

**Reset database:**
```bash
alembic downgrade base
alembic upgrade head
```

### Initialize Sample Data

```bash
cd backend
python init_data.py
```

## Project Structure

```
backend/
  app/
    api/          # API endpoints
    core/         # Config, database, security
    models/       # Database models
    schemas/      # Pydantic schemas
    services/     # Business logic & AI
  alembic/        # Migrations

frontend/
  src/
    app/          # Next.js pages
    components/   # React components
    lib/          # Utilities & API client
```

## Key Files

| File | Purpose |
|------|---------|
| `backend/.env` | Backend configuration |
| `frontend/.env.local` | Frontend configuration |
| `backend/app/main.py` | FastAPI app entry |
| `frontend/src/app/page.tsx` | Homepage |
| `backend/app/services/ai_service.py` | AI integration |

## API Endpoints

### Posts
```
GET    /api/posts              # List posts
GET    /api/posts/{id}         # Get post
GET    /api/posts/slug/{slug}  # Get by slug
POST   /api/posts              # Create (admin)
PUT    /api/posts/{id}         # Update (admin)
DELETE /api/posts/{id}         # Delete (admin)
```

### Categories
```
GET  /api/categories            # List all
GET  /api/categories/slug/{slug} # Get by slug
```

### Tags
```
GET  /api/tags                  # List all
GET  /api/tags/slug/{slug}      # Get by slug
```

### Auth
```
POST /api/auth/login            # Admin login
```

## Admin Tasks

### Login to Admin
1. Visit http://localhost:3000/admin
2. Password: `admin123` (default)

### Review AI-Generated Content
1. Admin dashboard shows "Review Queue"
2. Click "Edit" to modify content
3. Click "Publish" to make live

### Create Content Source

**Python:**
```python
from app.models import Source, SourceType
from app.core.database import SessionLocal

db = SessionLocal()
source = Source(
    name="The Hacker News",
    source_type=SourceType.RSS,
    url="https://feeds.feedburner.com/TheHackersNews",
    is_active=True
)
db.add(source)
db.commit()
```

### Trigger Content Aggregation

**Python:**
```python
from app.services.aggregator_service import AggregatorService
from app.core.database import SessionLocal
import asyncio

db = SessionLocal()
aggregator = AggregatorService(db)
asyncio.run(aggregator.fetch_all_sources())
```

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/dbname
SECRET_KEY=your-secret-key
ADMIN_PASSWORD=your-password
OPENAI_API_KEY=sk-...
CORS_ORIGINS=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ADMIN_PASSWORD=your-password
```

## Common Tasks

### Add New Category
```python
from app.models import Category
from app.core.database import SessionLocal

db = SessionLocal()
cat = Category(
    name="New Category",
    slug="new-category",
    icon="🔥",
    color="blue",
    description="Description here"
)
db.add(cat)
db.commit()
```

### Create Manual Post
```python
from app.models import Post, PostStatus
from app.core.database import SessionLocal

db = SessionLocal()
post = Post(
    title="My Post",
    slug="my-post",
    content="# Hello\n\nContent here...",
    excerpt="Summary",
    status=PostStatus.PUBLISHED,
    author_id=1,
    category_id=1
)
db.add(post)
db.commit()
```

### Query Posts
```python
from app.models import Post
from app.core.database import SessionLocal

db = SessionLocal()

# Published posts
posts = db.query(Post).filter(Post.status == "published").all()

# By category
posts = db.query(Post).filter(Post.category_id == 1).all()

# Search
posts = db.query(Post).filter(Post.title.ilike("%security%")).all()
```

## Deployment

### Build Frontend
```bash
cd frontend
npm run build
npm start
```

### Deploy to Azure
```bash
# Backend
az webapp up --name cybersec-blog-api --runtime PYTHON:3.11

# Frontend
az webapp up --name cybersec-blog-frontend --runtime NODE:18-lts
```

See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for full guide.

## Troubleshooting

### Backend won't start
```bash
# Check database connection
psql -U postgres -d cybersec_blog -c "SELECT 1;"

# Check Python packages
pip list

# View logs
tail -f logs/app.log
```

### Frontend won't start
```bash
# Clear cache
rm -rf .next node_modules package-lock.json
npm install

# Check API connection
curl http://localhost:8000/health
```

### Database issues
```bash
# Check PostgreSQL is running
pg_isready

# Connect to database
psql cybersec_blog

# Check tables
\dt

# Check posts
SELECT id, title, status FROM posts;
```

## Useful Commands

### Backend
```bash
# Install new package
pip install package_name
pip freeze > requirements.txt

# Run tests
pytest

# Format code
black app/
```

### Frontend
```bash
# Install new package
npm install package-name

# Type check
npm run type-check

# Lint
npm run lint

# Build
npm run build
```

### Database
```bash
# Backup
pg_dump cybersec_blog > backup.sql

# Restore
psql cybersec_blog < backup.sql

# Check size
psql cybersec_blog -c "SELECT pg_size_pretty(pg_database_size('cybersec_blog'));"
```

## Resources

- **API Docs**: http://localhost:8000/docs
- **Project Docs**: [README.md](README.md)
- **Deployment**: [DEPLOYMENT.md](docs/DEPLOYMENT.md)
- **AI Setup**: [AI_INTEGRATION.md](docs/AI_INTEGRATION.md)
- **Quick Start**: [QUICK_START.md](docs/QUICK_START.md)

## Support

**Common Issues:**
1. Port already in use → Kill process or use different port
2. Database connection failed → Check PostgreSQL running
3. Module not found → Activate venv / npm install
4. CORS error → Check CORS_ORIGINS in .env

**Get Help:**
- Check error logs
- Review documentation
- Search GitHub issues

---

Keep this file handy for quick reference!
