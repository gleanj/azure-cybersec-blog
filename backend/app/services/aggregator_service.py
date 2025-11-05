"""
Content Aggregator Service - Fetches content from various sources.
"""
import feedparser
import requests
from bs4 import BeautifulSoup
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import logging
from sqlalchemy.orm import Session
from ..models.source import Source, SourceType
from ..models.post import Post, PostStatus, ContentSource
from ..core.config import settings
from .ai_service import AIService

logger = logging.getLogger(__name__)


class AggregatorService:
    """Service for aggregating content from various sources."""

    def __init__(self, db: Session):
        self.db = db
        self.ai_service = AIService(api_key=settings.OPENAI_API_KEY or settings.ANTHROPIC_API_KEY)

    async def fetch_all_sources(self):
        """Fetch content from all active sources."""
        sources = self.db.query(Source).filter(Source.is_active == True).all()

        logger.info(f"Fetching from {len(sources)} active sources")

        for source in sources:
            try:
                if source.source_type == SourceType.RSS:
                    await self.fetch_rss(source)
                elif source.source_type == SourceType.CVE_API:
                    await self.fetch_cve_data(source)
                elif source.source_type == SourceType.ARXIV:
                    await self.fetch_arxiv(source)

                # Update source stats
                source.last_fetched_at = datetime.utcnow()
                source.fetch_count += 1
                source.last_error = None
                self.db.commit()

            except Exception as e:
                logger.error(f"Error fetching from {source.name}: {str(e)}")
                source.error_count += 1
                source.last_error = str(e)
                self.db.commit()

    async def fetch_rss(self, source: Source) -> List[Dict]:
        """
        Fetch and process RSS feed.

        Args:
            source: Source model instance

        Returns:
            List of processed articles
        """
        logger.info(f"Fetching RSS feed from {source.url}")

        feed = feedparser.parse(source.url)
        articles = []

        for entry in feed.entries[:5]:  # Process top 5 entries
            try:
                # Check if we already have this article
                existing = self.db.query(Post).filter(
                    Post.source_url == entry.link
                ).first()

                if existing:
                    logger.debug(f"Article already exists: {entry.title}")
                    continue

                # Extract content
                content = entry.get('summary', entry.get('description', ''))
                if entry.get('content'):
                    content = entry.content[0].value

                # Clean HTML if present
                content = self.clean_html(content)

                # Generate AI summary and analysis
                summary = await self.ai_service.summarize_article(content)
                analysis = await self.ai_service.generate_analysis(content, entry.title)

                # Combine into full content
                full_content = f"""## Summary

{summary}

## Original Content

{content}

## Analysis

{analysis}
"""

                # Generate excerpt
                excerpt = await self.ai_service.generate_excerpt(entry.title, full_content)

                # Create post
                post = Post(
                    title=entry.title,
                    slug=self.generate_slug(entry.title),
                    content=full_content,
                    excerpt=excerpt,
                    source_url=entry.link,
                    source_name=source.name,
                    source_published_at=self.parse_date(entry.get('published')),
                    status=PostStatus.NEEDS_REVIEW,
                    content_source=ContentSource.AI_GENERATED
                )

                self.db.add(post)
                articles.append({
                    'title': entry.title,
                    'content': content,
                    'source': source.name
                })

                logger.info(f"Created draft post: {entry.title}")

            except Exception as e:
                logger.error(f"Error processing RSS entry {entry.get('title', 'Unknown')}: {str(e)}")

        self.db.commit()
        return articles

    async def fetch_cve_data(self, source: Source) -> List[Dict]:
        """
        Fetch CVE data from NIST NVD API.

        Args:
            source: Source model instance

        Returns:
            List of CVE entries
        """
        logger.info("Fetching CVE data from NIST NVD")

        # Get CVEs from last 7 days
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=7)

        params = {
            'pubStartDate': start_date.isoformat(),
            'pubEndDate': end_date.isoformat(),
        }

        headers = {}
        if settings.NVD_API_KEY:
            headers['apiKey'] = settings.NVD_API_KEY

        try:
            # Placeholder for actual NVD API call
            # response = requests.get(source.url, params=params, headers=headers)
            # data = response.json()

            # For now, return empty list
            logger.warning("NVD API integration is a placeholder - implement with actual API call")
            return []

        except Exception as e:
            logger.error(f"Error fetching CVE data: {str(e)}")
            return []

    async def fetch_arxiv(self, source: Source) -> List[Dict]:
        """
        Fetch research papers from arXiv.

        Args:
            source: Source model instance

        Returns:
            List of papers
        """
        logger.info("Fetching from arXiv")

        # Example: fetch recent papers on cybersecurity
        # This is a placeholder - implement with actual arXiv API
        logger.warning("arXiv integration is a placeholder - implement with actual API call")
        return []

    async def generate_weekly_briefing(self):
        """Generate a weekly threat briefing from recent content."""
        logger.info("Generating weekly briefing")

        # Get posts from the last 7 days
        since_date = datetime.utcnow() - timedelta(days=7)
        recent_posts = self.db.query(Post).filter(
            Post.created_at >= since_date,
            Post.status == PostStatus.PUBLISHED
        ).all()

        if not recent_posts:
            logger.warning("No recent posts to create briefing from")
            return

        # Prepare article data
        articles = [
            {
                'title': post.title,
                'content': post.content,
                'source': post.source_name or 'Internal',
                'summary': post.excerpt
            }
            for post in recent_posts
        ]

        # Generate briefing
        briefing_data = await self.ai_service.generate_weekly_briefing(articles)

        # Create post
        post = Post(
            title=briefing_data['title'],
            slug=self.generate_slug(briefing_data['title']),
            content=briefing_data['content'],
            excerpt=briefing_data['excerpt'],
            status=PostStatus.NEEDS_REVIEW,
            content_source=ContentSource.AI_GENERATED,
            is_featured=True
        )

        self.db.add(post)
        self.db.commit()

        logger.info("Weekly briefing created")

    @staticmethod
    def clean_html(html_content: str) -> str:
        """Remove HTML tags and clean content."""
        if not html_content:
            return ""

        soup = BeautifulSoup(html_content, 'html.parser')
        return soup.get_text(separator='\n\n').strip()

    @staticmethod
    def generate_slug(title: str) -> str:
        """Generate URL-friendly slug."""
        import re
        slug = title.lower()
        slug = re.sub(r'[^\w\s-]', '', slug)
        slug = re.sub(r'[-\s]+', '-', slug)
        return slug[:100].strip('-')

    @staticmethod
    def parse_date(date_string: Optional[str]) -> Optional[datetime]:
        """Parse various date formats."""
        if not date_string:
            return None

        try:
            from dateutil import parser
            return parser.parse(date_string)
        except Exception:
            return None
