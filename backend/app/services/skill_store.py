import json
from typing import Any, Dict, List, Optional

from ..config import SKILLS_DIR


def _all_skill_paths():
    """Find all .json files under data/skills/."""
    return sorted(SKILLS_DIR.glob("*.json"))


def list_skills() -> List[Dict[str, Any]]:
    """Return all skill definitions."""
    result = []
    for p in _all_skill_paths():
        result.append(json.loads(p.read_text(encoding="utf-8")))
    return result


def get_skill(skill_id: str) -> Dict[str, Any]:
    """Find and return a single skill by id."""
    p = SKILLS_DIR / f"{skill_id}.json"
    if not p.exists():
        raise FileNotFoundError(f"Skill not found: '{skill_id}'")
    return json.loads(p.read_text(encoding="utf-8"))


def save_skill(data: Dict[str, Any]) -> None:
    """Write a skill to data/skills/{id}.json (create or overwrite)."""
    SKILLS_DIR.mkdir(parents=True, exist_ok=True)
    path = SKILLS_DIR / f"{data['id']}.json"
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def delete_skill(skill_id: str) -> None:
    """Delete a skill file by id."""
    p = SKILLS_DIR / f"{skill_id}.json"
    if not p.exists():
        raise FileNotFoundError(f"Skill not found: '{skill_id}'")
    p.unlink()
