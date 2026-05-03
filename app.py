import os
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel

from .agent import get_recommendations

BASE_DIR = Path(__file__).parent

app = FastAPI(title="FilmPro", description="Recomendações de filmes com IA")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
templates = Jinja2Templates(directory=BASE_DIR / "templates")


class RecommendRequest(BaseModel):
    query: str


@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
    return templates.TemplateResponse(request=request, name="index.html")


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.post("/api/recommend")
async def recommend(body: RecommendRequest):
    if not body.query.strip():
        from fastapi import HTTPException
        raise HTTPException(status_code=422, detail="A consulta não pode ser vazia.")
    data = await get_recommendations(body.query)
    return data.model_dump()
