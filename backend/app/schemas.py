from typing import Any, Dict, List, Optional

from pydantic import BaseModel


# ── Legacy experiment models (kept for backward compat) ──────────────────────

class RunRequest(BaseModel):
    mode: str  # "layer0_only" | "mortgage_only" | "combined"
    prompt: str
    skill_id: Optional[str] = None
    snippet_ids: Optional[List[str]] = None


class RunResponse(BaseModel):
    mode: str
    layers_used: List[str]
    snippets_used: List[str] = []
    assembled_prompt: str
    response: str


class CompareRequest(BaseModel):
    prompt: str
    skill_id: Optional[str] = None
    snippet_ids: Optional[List[str]] = None


class CompareResponse(BaseModel):
    results: List[RunResponse]


class ContextFileInfo(BaseModel):
    name: str
    preview: str
    length: int


# ── Prompt models ─────────────────────────────────────────────────────────────

class PromptInfo(BaseModel):
    id: str
    length: int
    preview: str


class PromptUpdateRequest(BaseModel):
    content: str


# ── Snippet models ────────────────────────────────────────────────────────────

class Snippet(BaseModel):
    id: str
    title: str
    domain: str
    tags: List[str] = []
    content: str


# ── Skill models ──────────────────────────────────────────────────────────────

class Skill(BaseModel):
    id: str
    name: str
    description: str = ""
    instructions: str
    snippet_ids: List[str] = []
    tool_placeholders: List[str] = []


# ── Preview model ─────────────────────────────────────────────────────────────

class PreviewRequest(BaseModel):
    mode: str
    prompt: str
    skill_id: Optional[str] = None
    snippet_ids: Optional[List[str]] = None


class PreviewResponse(BaseModel):
    mode: str
    prompts_used: List[str]
    skill_used: Optional[str]
    snippets_used: List[str]
    assembled_prompt: str
