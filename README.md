# AI-Powered Cybersecurity Blog

A premium, AI-driven cybersecurity blog that automatically aggregates, analyzes, and generates high-quality content. Built with Next.js, FastAPI, and PostgreSQL, deployed on Azure Web Apps.

## Features

- **AI Content Pipeline**: Automated content aggregation from RSS feeds, CVE databases, and academic sources
- **Beautiful UI**: Dark-mode first design with seamless light mode toggle
- **Admin Dashboard**: Human-in-the-loop content review and editing
- **Smart Search**: Real-time search across all content
- **SEO Optimized**: Server-side rendering with Next.js
- **Responsive Design**: Perfect experience across all devices

## Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **React 18**
- **Tailwind CSS**
- **TypeScript**

### Backend
- **FastAPI** (Python 3.11+)
- **PostgreSQL**
- **SQLAlchemy**
- **Alembic** (migrations)

## Project Structure

```
azure_blog/
├── backend/                # FastAPI application
│   ├── app/
│   │   ├── api/           # API endpoints
│   │   ├── core/          # Configuration
│   │   ├── models/        # Database models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── services/      # Business logic & AI services
│   │   └── main.py
│   ├── alembic/           # Database migrations
│   ├── requirements.txt
│   └── .env.example
├── frontend/              # Next.js application
│   ├── src/
│   │   ├── app/          # App router pages
│   │   ├── components/   # React components
│   │   ├── lib/          # Utilities
│   │   └── styles/
│   ├── public/
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL 14+

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Create virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

5. Update `.env` with your configuration:
   - Database URL
   - Secret key
   - AI API keys (when ready)

6. Run migrations:
   ```bash
   alembic upgrade head
   ```

7. Start the server:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env.local` file:
   ```bash
   NEXT_PUBLIC_API_URL=http://localhost:8000
   NEXT_PUBLIC_ADMIN_PASSWORD=your_secure_password
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Deployment to Azure Web Apps

### Backend Deployment

1. Create Azure Web App for Python
2. Configure environment variables in Azure Portal
3. Deploy using GitHub Actions or Azure CLI

### Frontend Deployment

1. Create Azure Web App for Node.js
2. Configure environment variables
3. Build and deploy:
   ```bash
   npm run build
   npm start
   ```

See `docs/DEPLOYMENT.md` for detailed instructions.

## AI Content Pipeline

The AI pipeline runs on a schedule and:

1. **Aggregates** content from configured sources:
   - RSS feeds (The Hacker News, Bleeping Computer, etc.)
   - CVE databases (NIST NVD)
   - Academic sources (arXiv)

2. **Processes** content using AI:
   - Summarization
   - Analysis generation
   - Weekly briefing compilation

3. **Saves** as draft with `needs_review` status

4. **Human review** in admin dashboard before publishing

## Admin Dashboard

Access at `/admin` with configured password.

Features:
- Review queue for AI-generated content
- Markdown editor for content refinement
- One-click publishing
- Source management

## API Documentation

Once running, visit:
- Interactive docs: `http://localhost:8000/docs`
- Alternative docs: `http://localhost:8000/redoc`

## License

MIT

## Support

For issues and questions, please open a GitHub issue.
