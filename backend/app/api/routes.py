from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..config import CONTEXT_DIR
from ..schemas import (
    CompareRequest,
    CompareResponse,
    PreviewRequest,
    PromptInfo,
    PromptUpdateRequest,
    RunRequest,
    RunResponse,
    Skill,
    Snippet,
)
from ..services.context_loader import get_all_context_info
from ..services.experiment_runner import build_preview, run_compare, run_experiment
from ..services import prompt_store, snippet_store, skill_store

router = APIRouter()

# Legacy context editor allowlist — only these three files can be read/written
EDITABLE_FILES = {
    "layer0_system_prompt": "layer0_system_prompt.txt",
    "layer0_integration_guide": "layer0_integration_guide.txt",
    "mortgage_specialist_snippet": "mortgage_specialist_snippet.txt",
}


class ContextUpdateRequest(BaseModel):
    content: str


# ── Health ────────────────────────────────────────────────────────────────────

@router.get("/health")
def health_check():
    return {"status": "ok"}


# ── Legacy context editor (sidebar in Experiment view) ────────────────────────

@router.get("/context")
def get_context():
    """Return metadata and previews for all loaded context files."""
    return {"context_files": get_all_context_info()}


@router.get("/context/{name}")
def get_context_file(name: str):
    if name not in EDITABLE_FILES:
        raise HTTPException(status_code=404, detail=f"Unknown context file: '{name}'")
    path = CONTEXT_DIR / EDITABLE_FILES[name]
    return {"name": name, "content": path.read_text(encoding="utf-8")}


@router.put("/context/{name}")
def update_context_file(name: str, body: ContextUpdateRequest):
    if name not in EDITABLE_FILES:
        raise HTTPException(status_code=404, detail=f"Unknown context file: '{name}'")
    path = CONTEXT_DIR / EDITABLE_FILES[name]
    path.write_text(body.content, encoding="utf-8")
    return {"name": name, "length": len(body.content), "status": "saved"}


# ── Experiment endpoints ──────────────────────────────────────────────────────

@router.post("/run", response_model=RunResponse)
def run(request: RunRequest):
    valid_modes = {"layer0_only", "mortgage_only", "combined"}
    if request.mode not in valid_modes:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid mode '{request.mode}'. Must be one of: {sorted(valid_modes)}",
        )
    try:
        return run_experiment(
            request.mode,
            request.prompt,
            skill_id=request.skill_id,
            snippet_ids=request.snippet_ids,
        )
    except (FileNotFoundError, ValueError) as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/compare", response_model=CompareResponse)
def compare(request: CompareRequest):
    try:
        return run_compare(
            request.prompt,
            skill_id=request.skill_id,
            snippet_ids=request.snippet_ids,
        )
    except (FileNotFoundError, ValueError) as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/preview-prompt")
def preview_prompt(request: PreviewRequest):
    valid_modes = {"layer0_only", "mortgage_only", "combined"}
    if request.mode not in valid_modes:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid mode '{request.mode}'. Must be one of: {sorted(valid_modes)}",
        )
    try:
        return build_preview(
            request.mode,
            request.prompt,
            skill_id=request.skill_id,
            snippet_ids=request.snippet_ids,
        )
    except (FileNotFoundError, ValueError) as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Prompt CRUD ───────────────────────────────────────────────────────────────

@router.get("/prompts")
def list_prompts():
    return {"prompts": prompt_store.list_prompts()}


@router.get("/prompts/{prompt_id}")
def get_prompt(prompt_id: str):
    try:
        content = prompt_store.get_prompt(prompt_id)
        return {"id": prompt_id, "content": content}
    except (ValueError, FileNotFoundError) as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.put("/prompts/{prompt_id}")
def update_prompt(prompt_id: str, body: PromptUpdateRequest):
    try:
        prompt_store.update_prompt(prompt_id, body.content)
        return {"id": prompt_id, "length": len(body.content), "status": "saved"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


# ── Snippet CRUD ──────────────────────────────────────────────────────────────

@router.get("/snippets")
def list_snippets(domain: str = None):
    return {"snippets": snippet_store.list_snippets(domain=domain)}


@router.get("/snippets/{snippet_id}")
def get_snippet(snippet_id: str):
    try:
        return snippet_store.get_snippet(snippet_id)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Snippet not found: {snippet_id}")


@router.post("/snippets", status_code=201)
def create_snippet(body: Snippet):
    try:
        if _snippet_id_exists(body.id):
            raise HTTPException(status_code=409, detail=f"Snippet id '{body.id}' already exists")
        snippet_store.save_snippet(body.model_dump())
        return body
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/snippets/{snippet_id}")
def update_snippet(snippet_id: str, body: Snippet):
    try:
        snippet_store.get_snippet(snippet_id)  # 404 if not found
        data = body.model_dump()
        data["id"] = snippet_id  # id from URL wins
        snippet_store.save_snippet(data)
        return data
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Snippet not found: {snippet_id}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/snippets/{snippet_id}", status_code=204)
def delete_snippet(snippet_id: str):
    try:
        snippet_store.delete_snippet(snippet_id)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Snippet not found: {snippet_id}")


def _snippet_id_exists(snippet_id: str) -> bool:
    try:
        snippet_store.get_snippet(snippet_id)
        return True
    except FileNotFoundError:
        return False


# ── Skill CRUD ────────────────────────────────────────────────────────────────

@router.get("/skills")
def list_skills():
    return {"skills": skill_store.list_skills()}


@router.get("/skills/{skill_id}")
def get_skill(skill_id: str):
    try:
        return skill_store.get_skill(skill_id)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Skill not found: {skill_id}")


@router.post("/skills", status_code=201)
def create_skill(body: Skill):
    try:
        if _skill_id_exists(body.id):
            raise HTTPException(status_code=409, detail=f"Skill id '{body.id}' already exists")
        skill_store.save_skill(body.model_dump())
        return body
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/skills/{skill_id}")
def update_skill(skill_id: str, body: Skill):
    try:
        skill_store.get_skill(skill_id)  # 404 if not found
        data = body.model_dump()
        data["id"] = skill_id
        skill_store.save_skill(data)
        return data
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Skill not found: {skill_id}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/skills/{skill_id}", status_code=204)
def delete_skill(skill_id: str):
    try:
        skill_store.delete_skill(skill_id)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Skill not found: {skill_id}")


def _skill_id_exists(skill_id: str) -> bool:
    try:
        skill_store.get_skill(skill_id)
        return True
    except FileNotFoundError:
        return False
