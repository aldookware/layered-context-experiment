# Layered Context Experiment

A lightweight proof-of-concept app for testing Claude's responses across three context injection modes. Enter a prompt, pick a mode, and compare how the presence or absence of layered context shapes the model's output.

---

## Purpose

This tool tests the efficacy of **layered context injection** by running the same user prompt through three distinct context configurations and displaying the results side by side.

| Mode | Context Injected |
|---|---|
| `layer0_only` | GPB base system prompt + integration guide |
| `mortgage_only` | Mortgage specialist snippet only |
| `combined` | Layer 0 base + mortgage specialist snippet |

---

## Project Structure

```
layered-context-experiment/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes.py          # GET /health, GET /context, POST /run, POST /compare
│   │   ├── services/
│   │   │   ├── context_loader.py  # Reads .txt files from context/
│   │   │   ├── prompt_builder.py  # Assembles prompts per mode
│   │   │   ├── claude_client.py   # Anthropic API wrapper
│   │   │   └── experiment_runner.py # Orchestrates load → build → call → return
│   │   ├── config.py              # Env vars + context directory path
│   │   ├── schemas.py             # Pydantic request/response models
│   │   └── main.py                # FastAPI app + CORS
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PromptInput.jsx
│   │   │   ├── ModeSelector.jsx
│   │   │   ├── RunButton.jsx
│   │   │   ├── CompareButton.jsx
│   │   │   ├── ResponsePanel.jsx
│   │   │   ├── TracePanel.jsx
│   │   │   └── CompareResultsPanel.jsx
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── context/
│   ├── layer0_system_prompt.txt       ← replace with real content
│   ├── layer0_integration_guide.txt   ← replace with real content
│   └── mortgage_specialist_snippet.txt ← replace with real content
└── README.md
```

---

## Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

---

### 1 — Add your context content

Open the three files in `context/` and replace the placeholder content with your actual source material:

| File | Source |
|---|---|
| `context/layer0_system_prompt.txt` | GPB Layer 0 System Prompt (PDF/DOCX) |
| `context/layer0_integration_guide.txt` | GPB Layer 0 Integration Guide (PDF/DOCX) |
| `context/mortgage_specialist_snippet.txt` | Mortgage Specialist context document |

Each file has a `TODO` comment at the top explaining what to paste and where.

---

### 2 — Configure the backend

```bash
cd layered-context-experiment/backend

# Create your .env file from the example
cp .env.example .env

# Open .env and add your Anthropic API key
# ANTHROPIC_API_KEY=sk-ant-...
```

---

### 3 — Run the backend

```bash
cd layered-context-experiment/backend

# Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate        # macOS / Linux
# .venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Start the server (reload on file changes)
uvicorn app.main:app --reload
```

The API will be available at **http://localhost:8000**.  
Interactive docs at **http://localhost:8000/docs**.

---

### 4 — Run the frontend

In a separate terminal:

```bash
cd layered-context-experiment/frontend

npm install
npm run dev
```

The UI will be available at **http://localhost:5173**.

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/context` | Preview loaded context files |
| `POST` | `/run` | Run a single mode |
| `POST` | `/compare` | Run all 3 modes |

### POST /run

```json
// Request
{ "mode": "layer0_only", "prompt": "What documents are needed for pre-approval?" }

// Response
{
  "mode": "layer0_only",
  "layers_used": ["layer0_system_prompt", "layer0_integration_guide"],
  "assembled_prompt": "--- SYSTEM ---\n...\n\n--- USER ---\n...",
  "response": "..."
}
```

### POST /compare

```json
// Request
{ "prompt": "What documents are needed for pre-approval?" }

// Response
{
  "results": [
    { "mode": "layer0_only",   "layers_used": [...], "assembled_prompt": "...", "response": "..." },
    { "mode": "mortgage_only", "layers_used": [...], "assembled_prompt": "...", "response": "..." },
    { "mode": "combined",      "layers_used": [...], "assembled_prompt": "...", "response": "..." }
  ]
}
```

---

## Testing the 3 Modes

1. Open **http://localhost:5173**
2. Enter a mortgage-related question, e.g.:
   - *"What documents are required for mortgage pre-approval?"*
   - *"What is a debt-to-income ratio and why does it matter?"*
   - *"How do I know if I qualify for an FHA loan?"*
3. Select a mode from the left panel and click **Run** to get a single response.
4. Click **Compare All Modes** to run the same prompt through all 3 modes and view the results side by side.
5. Use the **Assembled Prompt Trace** toggle in the right panel to inspect the full prompt sent to Claude.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | *(required)* | Your Anthropic API key |
| `CLAUDE_MODEL` | `claude-3-5-sonnet-latest` | Claude model identifier |
| `BACKEND_CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed origins |

---

## Notes

- Context files are read from disk on **every request** — no restart needed after editing them.
- No database, no auth, no persistence. This is purely a stateless request/response experiment tool.
- The `assembled_prompt` field in every response shows the exact full prompt sent to Claude, enabling transparent inspection of what each mode injects.
