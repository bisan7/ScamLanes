# ScamLens

Explainable scam detection for messages, URLs and QR codes.

- `src/` React + Vite frontend
- `backend/` FastAPI backend (see `backend/README.md`)

## Run both (two terminals)

Backend:
```
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1        # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Frontend (project root):
```
npm install
npm run dev
```
Open http://localhost:5173. API docs: http://127.0.0.1:8000/docs

The backend address is set by `VITE_API_BASE_URL` (see `.env.example`).
All API calls live in `src/utils/mockAnalysis.js`.
