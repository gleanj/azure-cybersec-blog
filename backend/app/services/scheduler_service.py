"""
Scheduler Service - Manages scheduled tasks for content aggregation.
"""
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy.orm import Session
import logging
from ..core.config import settings
from ..core.database import SessionLocal
from .aggregator_service import AggregatorService

logger = logging.getLogger(__name__)


class SchedulerService:
    """Service for scheduling background tasks."""

    def __init__(self):
        self.scheduler = AsyncIOScheduler()

    async def aggregation_job(self):
        """Job to run content aggregation."""
        logger.info("Running scheduled content aggregation")

        db = SessionLocal()
        try:
            aggregator = AggregatorService(db)
            await aggregator.fetch_all_sources()
            logger.info("Content aggregation completed")
        except Exception as e:
            logger.error(f"Error in aggregation job: {str(e)}")
        finally:
            db.close()

    async def weekly_briefing_job(self):
        """Job to generate weekly briefing."""
        logger.info("Running weekly briefing generation")

        db = SessionLocal()
        try:
            aggregator = AggregatorService(db)
            await aggregator.generate_weekly_briefing()
            logger.info("Weekly briefing generated")
        except Exception as e:
            logger.error(f"Error in weekly briefing job: {str(e)}")
        finally:
            db.close()

    def start(self):
        """Start the scheduler."""
        if not settings.ENABLE_SCHEDULER:
            logger.info("Scheduler is disabled")
            return

        # Add aggregation job (runs based on cron expression from settings)
        self.scheduler.add_job(
            self.aggregation_job,
            CronTrigger.from_crontab(settings.AGGREGATOR_CRON),
            id='content_aggregation',
            replace_existing=True
        )

        # Add weekly briefing job (runs every Monday at 9 AM)
        self.scheduler.add_job(
            self.weekly_briefing_job,
            CronTrigger(day_of_week='mon', hour=9, minute=0),
            id='weekly_briefing',
            replace_existing=True
        )

        self.scheduler.start()
        logger.info("Scheduler started")

    def shutdown(self):
        """Shutdown the scheduler."""
        self.scheduler.shutdown()
        logger.info("Scheduler shutdown")
