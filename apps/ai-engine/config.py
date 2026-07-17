import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379")
    BACKEND_URL: str = os.getenv("BACKEND_URL", "http://localhost:4000")
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")


settings = Settings()
