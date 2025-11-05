# AI Integration Guide

This document explains how to integrate your preferred AI/LLM API with the cybersecurity blog.

## Overview

The blog includes placeholder AI functions in `backend/app/services/ai_service.py`. You need to implement these with your chosen LLM provider.

## Supported Providers

The application is designed to work with any of these providers:

1. **OpenAI** (GPT-4, GPT-3.5)
2. **Anthropic** (Claude)
3. **Azure OpenAI**
4. **Other OpenAI-compatible APIs**

## Implementation Steps

### 1. Choose Your Provider

Update `backend/.env` with your API key:

```env
# For OpenAI
OPENAI_API_KEY=sk-your-key-here

# For Anthropic
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### 2. Update AIService Class

Navigate to `backend/app/services/ai_service.py` and update the `call_generative_api` method.

#### Option A: OpenAI Integration

```python
import openai
from openai import AsyncOpenAI

class AIService:
    def __init__(self, api_key: Optional[str] = None):
        self.client = AsyncOpenAI(api_key=api_key)

    async def call_generative_api(self, prompt: str, **kwargs) -> str:
        """Call OpenAI API."""
        try:
            response = await self.client.chat.completions.create(
                model=kwargs.get('model', 'gpt-4-turbo-preview'),
                messages=[
                    {"role": "system", "content": "You are a cybersecurity expert."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=kwargs.get('max_tokens', 1000),
                temperature=kwargs.get('temperature', 0.7)
            )

            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"OpenAI API error: {str(e)}")
            raise
```

#### Option B: Anthropic Claude Integration

```python
import anthropic
from anthropic import AsyncAnthropic

class AIService:
    def __init__(self, api_key: Optional[str] = None):
        self.client = AsyncAnthropic(api_key=api_key)

    async def call_generative_api(self, prompt: str, **kwargs) -> str:
        """Call Anthropic Claude API."""
        try:
            response = await self.client.messages.create(
                model=kwargs.get('model', 'claude-3-5-sonnet-20241022'),
                max_tokens=kwargs.get('max_tokens', 1000),
                temperature=kwargs.get('temperature', 0.7),
                messages=[
                    {"role": "user", "content": prompt}
                ]
            )

            return response.content[0].text
        except Exception as e:
            logger.error(f"Anthropic API error: {str(e)}")
            raise
```

#### Option C: Azure OpenAI Integration

```python
from openai import AsyncAzureOpenAI

class AIService:
    def __init__(self, api_key: Optional[str] = None):
        self.client = AsyncAzureOpenAI(
            api_key=api_key,
            api_version="2024-02-01",
            azure_endpoint="https://your-resource.openai.azure.com"
        )

    async def call_generative_api(self, prompt: str, **kwargs) -> str:
        """Call Azure OpenAI API."""
        try:
            response = await self.client.chat.completions.create(
                model="your-deployment-name",  # Your Azure deployment name
                messages=[
                    {"role": "system", "content": "You are a cybersecurity expert."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=kwargs.get('max_tokens', 1000),
                temperature=kwargs.get('temperature', 0.7)
            )

            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"Azure OpenAI API error: {str(e)}")
            raise
```

### 3. Test Your Integration

Create a test script:

```python
# backend/test_ai.py
import asyncio
from app.services.ai_service import AIService
from app.core.config import settings

async def test():
    ai = AIService(api_key=settings.OPENAI_API_KEY)

    # Test summarization
    summary = await ai.summarize_article(
        "A new critical vulnerability has been discovered in Apache Log4j...",
        max_words=50
    )
    print("Summary:", summary)

    # Test analysis
    analysis = await ai.generate_analysis(
        "Content about a security breach...",
        "Major Data Breach at XYZ Corp"
    )
    print("Analysis:", analysis)

if __name__ == "__main__":
    asyncio.run(test())
```

Run the test:

```bash
cd backend
python test_ai.py
```

### 4. Adjust Prompts

The prompts in `ai_service.py` are optimized for cybersecurity content. You can customize them based on your needs:

- **For more technical analysis**: Increase detail in prompts
- **For beginner-friendly content**: Add "explain in simple terms"
- **For specific focus**: Add domain-specific instructions

### 5. Configure Rate Limiting

To avoid hitting API rate limits, configure the scheduler:

```env
# Run aggregation every 6 hours instead of more frequently
AGGREGATOR_CRON=0 */6 * * *
```

## Cost Optimization

### Token Usage Estimates

Per article processing:
- **Summarization**: ~500-1000 tokens
- **Analysis**: ~1000-2000 tokens
- **Excerpt**: ~200-300 tokens

Weekly briefing: ~3000-5000 tokens

### Optimization Tips

1. **Use smaller models for simple tasks**:
   ```python
   # For summaries, use GPT-3.5 instead of GPT-4
   summary = await self.call_generative_api(
       prompt,
       model='gpt-3.5-turbo',
       max_tokens=200
   )
   ```

2. **Cache responses** (implement caching layer)

3. **Batch processing** (process multiple articles together)

4. **Set token limits**:
   ```python
   max_tokens=kwargs.get('max_tokens', 500)  # Reduce from 1000
   ```

## Error Handling

The service includes basic error handling. Enhance it:

```python
async def call_generative_api(self, prompt: str, **kwargs) -> str:
    """Call generative AI API with retry logic."""
    max_retries = 3
    retry_delay = 1

    for attempt in range(max_retries):
        try:
            # Your API call here
            return response
        except openai.RateLimitError:
            if attempt < max_retries - 1:
                await asyncio.sleep(retry_delay * (2 ** attempt))
                continue
            raise
        except Exception as e:
            logger.error(f"API error: {str(e)}")
            # Return fallback content or raise
            if attempt == max_retries - 1:
                return "[Content generation failed]"
```

## Advanced Features

### Content Filtering

Add content safety checks:

```python
async def check_content_safety(self, text: str) -> bool:
    """Check if content is safe/appropriate."""
    # Use OpenAI moderation API or similar
    response = await self.client.moderations.create(input=text)
    return not response.results[0].flagged
```

### Keyword Extraction

Enhance tag generation:

```python
async def extract_keywords(self, content: str, max_keywords: int = 10) -> List[str]:
    """Extract keywords using embeddings or TF-IDF."""
    # Option 1: Use AI
    prompt = f"Extract {max_keywords} cybersecurity keywords: {content[:2000]}"
    response = await self.call_generative_api(prompt)

    # Option 2: Use sklearn TF-IDF (no API calls)
    # Implement traditional NLP approach
```

### Sentiment Analysis

Add threat severity detection:

```python
async def assess_threat_level(self, content: str) -> str:
    """Assess threat severity: low, medium, high, critical."""
    prompt = f"""Analyze this cybersecurity content and rate the threat level.
    Return only one word: low, medium, high, or critical.

    Content: {content[:1000]}

    Threat level:"""

    response = await self.call_generative_api(prompt, temperature=0.1)
    return response.strip().lower()
```

## Monitoring

Track AI usage:

```python
# Add to AIService
async def call_generative_api(self, prompt: str, **kwargs) -> str:
    start_time = time.time()

    response = await self.client.chat.completions.create(...)

    # Log metrics
    duration = time.time() - start_time
    tokens_used = response.usage.total_tokens

    logger.info(f"AI call: {tokens_used} tokens, {duration:.2f}s")

    # Store metrics in database for analysis
    # self.log_usage(tokens_used, duration, kwargs.get('model'))

    return response.choices[0].message.content
```

## Testing in Development

Use mock responses during development:

```python
# In settings
MOCK_AI_RESPONSES = True  # Set to False in production

# In AIService
async def call_generative_api(self, prompt: str, **kwargs) -> str:
    if settings.MOCK_AI_RESPONSES:
        return f"[Mock AI Response for: {prompt[:50]}...]"

    # Real API call
    ...
```

## Security Considerations

1. **Never log prompts/responses** containing sensitive data
2. **Sanitize user input** before sending to AI
3. **Validate AI outputs** before saving to database
4. **Rotate API keys** regularly
5. **Use environment variables** for all credentials

## Support

For provider-specific issues:
- **OpenAI**: https://platform.openai.com/docs
- **Anthropic**: https://docs.anthropic.com
- **Azure OpenAI**: https://learn.microsoft.com/azure/ai-services/openai/

---

Your AI integration is now ready to power automated cybersecurity content!
