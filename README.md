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