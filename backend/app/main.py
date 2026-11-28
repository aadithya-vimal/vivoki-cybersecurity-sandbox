from fastapi import FastAPI
from fastapi.middleware.gzip import GZipMiddleware

from app.api.routes import router
from app.core.config import settings


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="Authenticated assessment API for the Vivoki Cybersecurity & Compliance sandbox.",
    docs_url="/api-docs",
    redoc_url=None,
)
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.include_router(router)


@app.get("/")
def root():
    return {"service": settings.app_name, "status": "ok", "docs": "/api-docs"}
