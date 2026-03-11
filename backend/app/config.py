import os
from pathlib import Path

from dotenv import load_dotenv

# Load .env from backend/ directory (one level up from this file's parent)
load_dotenv(Path(__file__).parent.parent / ".env")

ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
CLAUDE_MODEL: str = os.getenv("CLAUDE_MODEL", "claude-3-5-sonnet-latest")
BACKEND_CORS_ORIGINS: list[str] = os.getenv(
    "BACKEND_CORS_ORIGINS", "http://localhost:5173"
).split(",")

# Root of the project (layered-context-experiment/)
PROJECT_ROOT: Path = Path(__file__).parent.parent.parent

# Legacy context/ dir — kept for the sidebar ContextEditor in the original UI
CONTEXT_DIR: Path = PROJECT_ROOT / "context"

# File-based data store — prompts, snippets, skills
DATA_DIR: Path = PROJECT_ROOT / "data"
PROMPTS_DIR: Path = DATA_DIR / "prompts"
SNIPPETS_DIR: Path = DATA_DIR / "snippets"
SKILLS_DIR: Path = DATA_DIR / "skills"
