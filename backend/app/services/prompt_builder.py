from typing import Any, Dict, List, Optional, Tuple


def build_prompt(
    mode: str,
    user_prompt: str,
    # Prompt file contents loaded by the caller
    layer0_system_prompt: str,
    layer0_integration_guide: str,
    mortgage_mode_prompt: str,
    combined_mode_prompt: str,
    # Optional skill and snippets for dynamic context
    skill: Optional[Dict[str, Any]] = None,
    snippets: Optional[List[Dict[str, Any]]] = None,
) -> Tuple[str, str, str, List[str], List[str]]:
    """
    Assemble system + user messages for a given mode.

    Returns:
        system_message   — passed as the Claude `system` parameter
        user_message     — passed as the Claude user turn
        assembled_prompt — human-readable full prompt for the TracePanel
        layers_used      — prompt file names included
        snippets_used    — snippet ids included
    """
    snippets = snippets or []
    snippet_block = _snippet_block(snippets)
    snippets_used = [s["id"] for s in snippets]

    if mode == "layer0_only":
        # Layer 0 base context only — no skill, no snippets
        system_message = (
            f"{layer0_system_prompt.strip()}\n\n"
            f"INTEGRATION GUIDE:\n{layer0_integration_guide.strip()}"
        )
        layers_used = ["layer0_system_prompt", "layer0_integration_guide"]

    elif mode == "mortgage_only":
        # Mortgage mode prompt + optional skill + optional snippets
        parts = [mortgage_mode_prompt.strip()]
        if skill:
            parts.append(f"SKILL: {skill['name']}\nINSTRUCTIONS:\n{skill['instructions'].strip()}")
        if snippet_block:
            parts.append(f"CONTEXT SNIPPETS:\n{snippet_block}")
        system_message = "\n\n".join(parts)
        layers_used = ["mortgage_mode_prompt"]

    elif mode == "combined":
        # Layer 0 base + combined bridge prompt + optional skill + optional snippets
        parts = [
            f"{layer0_system_prompt.strip()}\n\nINTEGRATION GUIDE:\n{layer0_integration_guide.strip()}",
            combined_mode_prompt.strip(),
        ]
        if skill:
            parts.append(f"SKILL: {skill['name']}\nINSTRUCTIONS:\n{skill['instructions'].strip()}")
        if snippet_block:
            parts.append(f"ADDITIONAL CONTEXT SNIPPETS:\n{snippet_block}")
        system_message = "\n\n".join(parts)
        layers_used = [
            "layer0_system_prompt",
            "layer0_integration_guide",
            "combined_mode_prompt",
        ]

    else:
        raise ValueError(f"Unknown mode: {mode}")

    if skill:
        layers_used.append(f"skill:{skill['id']}")

    user_message = f"USER QUESTION:\n{user_prompt}"
    assembled_prompt = f"--- SYSTEM ---\n{system_message}\n\n--- USER ---\n{user_message}"

    return system_message, user_message, assembled_prompt, layers_used, snippets_used


def _snippet_block(snippets: List[Dict[str, Any]]) -> str:
    """Format a list of snippet dicts into a readable block."""
    if not snippets:
        return ""
    parts = []
    for s in snippets:
        parts.append(f"--- {s.get('title', s['id'])} ---\n{s['content'].strip()}")
    return "\n\n".join(parts)
