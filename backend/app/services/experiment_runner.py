from typing import Any, Dict, List, Optional

from .claude_client import call_claude
from .prompt_builder import build_prompt
from .prompt_store import get_prompt
from .skill_store import get_skill
from .snippet_store import get_snippet

MODES = ["layer0_only", "mortgage_only", "combined"]


def run_experiment(
    mode: str,
    user_prompt: str,
    skill_id: Optional[str] = None,
    snippet_ids: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """
    Orchestrate a single experiment run:
      1. Load prompt files from data/prompts/
      2. Optionally load skill + snippets
      3. Assemble the prompt for the given mode
      4. Call Claude
      5. Return a structured result dict
    """
    # 1. Load all prompt files
    layer0_system_prompt = get_prompt("layer0_system_prompt")
    layer0_integration_guide = get_prompt("layer0_integration_guide")
    mortgage_mode_prompt = get_prompt("mortgage_mode_prompt")
    combined_mode_prompt = get_prompt("combined_mode_prompt")

    # 2. Optionally load skill and snippets
    skill = get_skill(skill_id) if skill_id else None
    snippets = [get_snippet(sid) for sid in (snippet_ids or [])]

    # 3. Assemble prompt
    system_message, user_message, assembled_prompt, layers_used, snippets_used = build_prompt(
        mode=mode,
        user_prompt=user_prompt,
        layer0_system_prompt=layer0_system_prompt,
        layer0_integration_guide=layer0_integration_guide,
        mortgage_mode_prompt=mortgage_mode_prompt,
        combined_mode_prompt=combined_mode_prompt,
        skill=skill,
        snippets=snippets,
    )

    # 4. Call Claude
    response_text = call_claude(system_message, user_message)

    return {
        "mode": mode,
        "layers_used": layers_used,
        "snippets_used": snippets_used,
        "assembled_prompt": assembled_prompt,
        "response": response_text,
    }


def run_compare(
    user_prompt: str,
    skill_id: Optional[str] = None,
    snippet_ids: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """Run the same prompt through all 3 modes and return all results."""
    results = [
        run_experiment(mode, user_prompt, skill_id=skill_id, snippet_ids=snippet_ids)
        for mode in MODES
    ]
    return {"results": results}


def build_preview(
    mode: str,
    user_prompt: str,
    skill_id: Optional[str] = None,
    snippet_ids: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """Same as run_experiment but skips the Claude call — returns assembled prompt only."""
    layer0_system_prompt = get_prompt("layer0_system_prompt")
    layer0_integration_guide = get_prompt("layer0_integration_guide")
    mortgage_mode_prompt = get_prompt("mortgage_mode_prompt")
    combined_mode_prompt = get_prompt("combined_mode_prompt")

    skill = get_skill(skill_id) if skill_id else None
    snippets = [get_snippet(sid) for sid in (snippet_ids or [])]

    _, _, assembled_prompt, layers_used, snippets_used = build_prompt(
        mode=mode,
        user_prompt=user_prompt,
        layer0_system_prompt=layer0_system_prompt,
        layer0_integration_guide=layer0_integration_guide,
        mortgage_mode_prompt=mortgage_mode_prompt,
        combined_mode_prompt=combined_mode_prompt,
        skill=skill,
        snippets=snippets,
    )

    return {
        "mode": mode,
        "prompts_used": [l for l in layers_used if not l.startswith("skill:")],
        "skill_used": skill["name"] if skill else None,
        "snippets_used": snippets_used,
        "assembled_prompt": assembled_prompt,
    }
