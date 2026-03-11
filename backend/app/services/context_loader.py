from typing import Dict, List

from ..config import CONTEXT_DIR


def _load_file(filename: str) -> str:
    """Read a context file by name from the context directory."""
    path = CONTEXT_DIR / filename
    if not path.exists():
        raise FileNotFoundError(path)
    return path.read_text(encoding="utf-8")


def get_layer0_system_prompt() -> str:
    return _load_file("layer0_system_prompt.txt")


def get_layer0_integration_guide() -> str:
    return _load_file("layer0_integration_guide.txt")


def get_mortgage_snippet() -> str:
    return _load_file("mortgage_specialist_snippet.txt")


def get_all_context_info() -> List[Dict]:
    """Return name, character-count, and a short preview for each context file."""
    files = [
        ("layer0_system_prompt", "layer0_system_prompt.txt"),
        ("layer0_integration_guide", "layer0_integration_guide.txt"),
        ("mortgage_specialist_snippet", "mortgage_specialist_snippet.txt"),
    ]
    result = []
    for name, filename in files:
        content = _load_file(filename)
        preview = content[:300] + "..." if len(content) > 300 else content
        result.append({"name": name, "preview": preview, "length": len(content)})
    return result
