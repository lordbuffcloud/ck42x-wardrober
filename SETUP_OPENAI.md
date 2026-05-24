# OpenAI Setup

Wardrober uses OpenAI vision models to classify uploaded clothing photos.

1. Create an API key at <https://platform.openai.com/api-keys>.
2. Copy `.env.example` to `.env.local`.
3. Set the key:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

Never commit `.env`, `.env.local`, or real API keys.
