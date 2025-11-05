#!/bin/bash

# Azure Web App startup script for FastAPI backend

# Run database migrations
alembic upgrade head

# Start the application with Gunicorn
gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
