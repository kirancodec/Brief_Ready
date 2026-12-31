# BriefReady

BriefReady turns a pasted project request into a draft brief that separates
evidence-backed requirements from unclear wording and missing decisions. The
original request is preserved; the generated draft is editable and can be copied.

## Run locally

1. Start the API:
   ```sh
   cd backend
   export GEMINI_API_KEY=your_api_key
   python -m pip install -r requirements.txt
   uvicorn main:app --reload
   ```
2. In a second terminal, start the frontend:
   ```sh
   cd forntend
   npm install
   npm run dev
   ```

The frontend expects the API at `http://127.0.0.1:8000` by default. Set
`VITE_API_URL` if the API is hosted elsewhere.

Run backend validation checks from the repository root with:

```sh
python -m unittest discover -s backend
```
