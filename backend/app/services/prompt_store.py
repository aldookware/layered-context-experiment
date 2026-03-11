from typing import Any, Dict, List

from ..config import PROMPTS_DIR

# Ordered list of managed prompt IDs — these map 1:1 to .txt files in data/prompts/
PROMPT_IDS = [
    "layer0_system_prompt",
    "layer0_integration_guide",
    "mortgage_mode_prompt",
    "combined_mode_prompt",
]


def _path(prompt_id: str):
    return PROMPTS_DIR / f"{prompt_id}.txt"


def list_prompts() -> List[Dict[str, Any]]:
    """Return id, length, and a short preview for every managed prompt file."""
    result = []
    for pid in PROMPT_IDS:
        p = _path(pid)
        if p.exists():
            content = p.read_text(encoding="utf-8")
            preview = content[:200] + "…" if len(content) > 200 else content
            result.append({"id": pid, "length": len(content), "preview": preview})
    return result


def get_prompt(prompt_id: str) -> str:
    """Read and return the full content of a prompt file."""
    if prompt_id not in PROMPT_IDS:
        raise ValueError(f"Unknown prompt id: '{prompt_id}'")
    p = _path(prompt_id)
    if not p.exists():
        raise FileNotFoundError(p)
    return p.read_text(encoding="utf-8")


def update_prompt(prompt_id: str, content: str) -> None:
    """Overwrite a prompt file with new content."""
    if prompt_id not in PROMPT_IDS:
        raise ValueError(f"Unknown prompt id: '{prompt_id}'")
    _path(prompt_id).write_text(content, encoding="utf-8")
