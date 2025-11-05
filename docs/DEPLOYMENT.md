# Deployment Guide for Azure Web Apps

This guide walks you through deploying the AI Cybersecurity Blog to Azure Web Apps.

## Prerequisites

- Azure account with active subscription
- Azure CLI installed locally
- GitHub repository set up (for CI/CD)

## Architecture

- **Backend**: Azure Web App (Python 3.11)
- **Frontend**: Azure Web App (Node.js 18)
- **Database**: Azure Database for PostgreSQL

## Step 1: Create PostgreSQL Database

1. Log in to Azure Portal
2. Create a new "Azure Database for PostgreSQL - Flexible Server"
3. Configure:
   - Server name: `cybersec-blog-db`
   - Region: Choose closest to your users
   - PostgreSQL version: 14 or higher
   - Compute + storage: Basic tier for development, scale as needed
4. Configure networking:
   - Allow access from Azure services
   - Add your IP for management
5. Note the connection string

## Step 2: Deploy Backend (FastAPI)

### Create Web App

```bash
# Create resource group
az group create --name cybersec-blog-rg --location eastus

# Create App Service Plan
az appservice plan create \
  --name cybersec-blog-plan \
  --resource-group cybersec-blog-rg \
  --sku B1 \
  --is-linux

# Create Web App for backend
az webapp create \
  --resource-group cybersec-blog-rg \
  --plan cybersec-blog-plan \
  --name cybersec-blog-api \
  --runtime "PYTHON|3.11"
```

### Configure Environment Variables

```bash
az webapp config appsettings set \
  --resource-group cybersec-blog-rg \
  --name cybersec-blog-api \
  --settings \
    DATABASE_URL="postgresql://user:password@cybersec-blog-db.postgres.database.azure.com:5432/blog" \
    SECRET_KEY="your-secret-key-here" \
    ADMIN_PASSWORD="your-admin-password" \
    CORS_ORIGINS="https://cybersec-blog-frontend.azurewebsites.net" \
    ENABLE_SCHEDULER="true"
```

### Configure Startup Command

In Azure Portal:
1. Go to Configuration > General settings
2. Set Startup Command: `bash startup.sh`

### Deploy

```bash
cd backend
az webapp up \
  --resource-group cybersec-blog-rg \
  --name cybersec-blog-api \
  --runtime "PYTHON:3.11"
```

## Step 3: Deploy Frontend (Next.js)

### Create Web App

```bash
# Create Web App for frontend
az webapp create \
  --resource-group cybersec-blog-rg \
  --plan cybersec-blog-plan \
  --name cybersec-blog-frontend \
  --runtime "NODE|18-lts"
```

### Configure Environment Variables

```bash
az webapp config appsettings set \
  --resource-group cybersec-blog-rg \
  --name cybersec-blog-frontend \
  --settings \
    NEXT_PUBLIC_API_URL="https://cybersec-blog-api.azurewebsites.net" \
    NEXT_PUBLIC_ADMIN_PASSWORD="your-admin-password"
```

### Configure Startup Command

In Azure Portal:
1. Go to Configuration > General settings
2. Set Startup Command: `npm start`

### Deploy

```bash
cd frontend
npm run build

az webapp up \
  --resource-group cybersec-blog-rg \
  --name cybersec-blog-frontend \
  --runtime "NODE:18-lts"
```

## Step 4: Set Up CI/CD with GitHub Actions

### Generate Publish Profiles

1. Go to Azure Portal
2. For each Web App, download the publish profile:
   - Navigate to the Web App
   - Click "Get publish profile" and download

### Add Secrets to GitHub

1. Go to your GitHub repository
2. Settings > Secrets and variables > Actions
3. Add the following secrets:
   - `AZURE_WEBAPP_PUBLISH_PROFILE_BACKEND`: Content of backend publish profile
   - `AZURE_WEBAPP_PUBLISH_PROFILE_FRONTEND`: Content of frontend publish profile
   - `NEXT_PUBLIC_API_URL`: Your backend URL

### Workflow Files

The workflow files in `.github/workflows/` will automatically deploy when you push to main.

## Step 5: Initialize Database

### Run Migrations

```bash
# SSH into backend Web App or use Azure Cloud Shell
cd /home/site/wwwroot
alembic upgrade head
```

### Create Initial Data (Optional)

Create a Python script to seed initial categories, tags, and an AI author:

```python
from app.core.database import SessionLocal
from app.models import Category, Tag, Author

db = SessionLocal()

# Create categories
categories = [
    {"name": "Threat Intelligence", "slug": "threat-intelligence", "icon": "🎯", "color": "red"},
    {"name": "Malware Analysis", "slug": "malware-analysis", "icon": "🦠", "color": "orange"},
    {"name": "Vulnerabilities", "slug": "vulnerabilities", "icon": "🔓", "color": "yellow"},
    {"name": "AI in Security", "slug": "ai-security", "icon": "🤖", "color": "purple"},
]

for cat_data in categories:
    cat = Category(**cat_data)
    db.add(cat)

# Create tags
tags = ["CVE", "Zero-Day", "Ransomware", "Phishing", "APT", "IoT", "Cloud Security"]
for tag_name in tags:
    tag = Tag(name=tag_name, slug=tag_name.lower().replace(" ", "-"))
    db.add(tag)

# Create AI author
ai_author = Author(
    name="AI Assistant",
    email="ai@cybersecblog.com",
    bio="Automated content generation and analysis"
)
db.add(ai_author)

db.commit()
print("Initial data created!")
```

## Step 6: Configure Custom Domain (Optional)

1. Purchase a domain
2. In Azure Portal, go to your frontend Web App
3. Custom domains > Add custom domain
4. Follow DNS configuration instructions
5. Enable HTTPS/SSL

## Step 7: Set Up Content Sources

1. Log into admin dashboard
2. Navigate to sources management
3. Add RSS feeds:
   - The Hacker News: `https://feeds.feedburner.com/TheHackersNews`
   - Bleeping Computer: `https://www.bleepingcomputer.com/feed/`
   - Krebs on Security: `https://krebsonsecurity.com/feed/`

## Monitoring and Logs

### View Logs

```bash
# Backend logs
az webapp log tail --resource-group cybersec-blog-rg --name cybersec-blog-api

# Frontend logs
az webapp log tail --resource-group cybersec-blog-rg --name cybersec-blog-frontend
```

### Application Insights (Recommended)

Enable Application Insights for both Web Apps for advanced monitoring.

## Scaling

### Vertical Scaling

```bash
# Upgrade to Standard tier for more resources
az appservice plan update \
  --resource-group cybersec-blog-rg \
  --name cybersec-blog-plan \
  --sku S1
```

### Horizontal Scaling

In Azure Portal:
- App Service Plan > Scale out
- Configure auto-scaling rules

## Security Checklist

- [ ] Change default admin password
- [ ] Set strong SECRET_KEY
- [ ] Enable HTTPS only
- [ ] Configure firewall rules for database
- [ ] Set up Azure Key Vault for secrets (production)
- [ ] Enable Azure AD authentication (optional)
- [ ] Configure rate limiting
- [ ] Set up DDoS protection

## Troubleshooting

### Backend not starting

- Check startup logs in Azure Portal
- Verify DATABASE_URL is correct
- Ensure all dependencies in requirements.txt
- Check Python version matches runtime.txt

### Frontend not loading

- Verify NEXT_PUBLIC_API_URL points to backend
- Check build logs for errors
- Ensure Node.js version is 18.x

### Database connection issues

- Verify firewall rules allow Azure services
- Check connection string format
- Ensure database credentials are correct

## Cost Optimization

- Use Basic tier for development/testing
- Scale to Standard/Premium for production
- Enable auto-scaling during peak hours
- Use Azure Cost Management to monitor spending

## Backup Strategy

### Database Backups

Azure Database for PostgreSQL has automatic backups. Configure:
- Retention period: 7-35 days
- Geo-redundant backup (for production)

### Application Backups

Use Azure Backup or:
- Keep source code in GitHub
- Regular exports of database
- Document infrastructure as code

## Support

For issues or questions:
- Check application logs
- Review Azure documentation
- Open GitHub issue

---

Your AI-powered cybersecurity blog is now live on Azure!
