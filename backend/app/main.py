from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.routes import router
from .config import BACKEND_CORS_ORIGINS

app = FastAPI(
    title="Layered Context Experiment API",
    description="Compare Claude responses across different context injection modes.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
