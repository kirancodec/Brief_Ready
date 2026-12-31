# Brief_Ready
Transforming vague project requests into clear briefs, missing details and client questions.
1. A brief overview of Brief Ready: turning vague client project requests into quote-backed briefs, readiness scores, deliverables checklists, client questions, and a reply-resolution loop, using a Python referee to downgrade unverified claims to Assumed.
2. Repository layout showing the backend/ and frontend/ folders.
3. Environment variables section:
   - Backend (backend/.env): GEMINI_API_KEY (required)
   - Frontend (frontend/.env.local): VITE_API_URL (e.g., http://127.0.0.1:8000 for local dev, or the deployed backend URL)
4. Exact copy-paste Local Setup & Run commands:
   - Backend: create/activate venv, install requirements, and run:
     uvicorn main:app --reload --port 8000
     Also note the Swagger docs URL (http://127.0.0.1:8000/docs).
   - Frontend: install dependencies and run:
     npm run dev
5. API endpoints summary (POST /api/analyze, POST /api/resolve).
6. Deployment notes (Render for backend, Vercel for frontend) and a reminder never to commit .env files or API keys.

## Deploy the backend to Render

The root `render.yaml` defines the Python API service. Create or update a Render
Blueprint connected to this repository to apply it. For an existing service that
is not managed as a Blueprint, use these settings:

- Root Directory: `backend`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Health Check Path: `/health`

Set `GEMINI_API_KEY` in the Render service's environment variables. Do not commit
the key to the repository.

The root `package.json` also supports a Render service still using `yarn install`
and `yarn start`: it installs the Python requirements and launches the API.
Prefer the Python Blueprint configuration above for new services.
