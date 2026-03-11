import json
from typing import Any, Dict, List, Optional

from ..config import SNIPPETS_DIR


def _all_snippet_paths():
    """Recursively find all .json files under data/snippets/."""
    return sorted(SNIPPETS_DIR.rglob("*.json"))


def list_snippets(domain: Optional[str] = None) -> List[Dict[str, Any]]:
    """Return all snippets, optionally filtered by domain."""
    result = []
    for p in _all_snippet_paths():
        data = json.loads(p.read_text(encoding="utf-8"))
        if domain is None or data.get("domain") == domain:
            result.append(data)
    return result


def get_snippet(snippet_id: str) -> Dict[str, Any]:
    """Find and return a single snippet by id."""
    for p in _all_snippet_paths():
        data = json.loads(p.read_text(encoding="utf-8"))
        if data["id"] == snippet_id:
            return data
    raise FileNotFoundError(f"Snippet not found: '{snippet_id}'")


def save_snippet(data: Dict[str, Any]) -> None:
    """Write a snippet to data/snippets/{domain}/{id}.json (create or overwrite)."""
    domain = data.get("domain", "general")
    domain_dir = SNIPPETS_DIR / domain
    domain_dir.mkdir(parents=True, exist_ok=True)
    path = domain_dir / f"{data['id']}.json"
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def delete_snippet(snippet_id: str) -> None:
    """Delete a snippet file by id."""
    for p in _all_snippet_paths():
        data = json.loads(p.read_text(encoding="utf-8"))
        if data["id"] == snippet_id:
            p.unlink()
            return
    raise FileNotFoundError(f"Snippet not found: '{snippet_id}'")
