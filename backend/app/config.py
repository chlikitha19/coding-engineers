from pydantic_settings import BaseSettings
from functools import lru_cache


class Config(BaseSettings):
    DATABASE_URL: str = 'sqlite:///./coding_engineers.db'
    SECRET_KEY: str = 'dev-secret-key-change-in-production-abc123xyz789'
    ALGORITHM: str = 'HS256'
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    CORS_ORIGINS: str = 'http://localhost:5173,http://localhost:3000'
    CODE_EXECUTION_TIMEOUT: int = 5
    CODE_EXECUTION_MEMORY_MB: int = 256
    # Optional AI provider settings (never expose these in frontend code)
    AI_PROVIDER: str = ''  # 'gemini' or 'openai'
    AI_API_KEY: str = ''
    AI_MODEL: str = ''

    class Config:
        env_file = '.env'


@lru_cache
def get_settings():
    return Config()
