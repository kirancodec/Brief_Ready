import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function App() {
  const [text, setText] = useState(
    "We want to launch the new onboarding flow soon and improve retention. Success will be measured later."
  );
  const [focus, setFocus] = useState("general");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ document_text: text, focus }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Request failed (${res.status})`);
      }
      setResult(await res.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResolve(issue) {
    try {
      const res = await fetch(`${API_URL}/api/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_text: text,
          quote: issue.quote,
          suggestion: issue.suggestion,
        }),
      });
      const data = await res.json();
      if (data.applied) {
        setText(data.updated_text);
        setResult((prev) => ({
          ...prev,
          issues: prev.issues.filter((i) => i.id !== issue.id),
        }));
      }
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div style={styles.container}>
      {/* Left Pane: Editor */}
      <div style={styles.pane}>
        <h2 style={styles.heading}>Brief Input</h2>
        <textarea
          style={styles.textarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your brief here..."
        />
        <div style={styles.controls}>
          <select
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            style={styles.select}
          >
            <option value="general">General review</option>
            <option value="risks">Risks & ambiguity</option>
            <option value="metrics">Metrics & scope</option>
          </select>
          <button
            onClick={handleAnalyze}
            disabled={loading || !text.trim()}
            style={styles.button}
          >
            {loading ? "Analyzing..." : "Analyze Brief"}
          </button>
        </div>
        {error && <p style={styles.error}>{error}</p>}
      </div>

      {/* Right Pane: Findings */}
      <div style={styles.pane}>
        <h2 style={styles.heading}>Review Findings</h2>
        {!result ? (
          <p style={styles.muted}>Run an analysis to see flagged quotes and fixes.</p>
        ) : (
          <>
            <p style={styles.summary}>{result.summary}</p>
            <div style={styles.list}>
              {result.issues.map((issue) => (
                <div key={issue.id} style={styles.card}>
                  <div style={styles.cardHeader}>
                    <span style={issue.verified ? styles.badgeOk : styles.badgeWarn}>
                      {issue.verified ? "Quote verified" : "Unverified quote"}
                    </span>
                  </div>
                  <blockquote style={styles.quote}>"{issue.quote}"</blockquote>
                  <p style={styles.text}><strong>Issue:</strong> {issue.issue}</p>
                  <p style={styles.text}><strong>Fix:</strong> {issue.suggestion}</p>
                  {issue.verified && (
                    <button
                      onClick={() => handleResolve(issue)}
                      style={styles.resolveBtn}
                    >
                      Apply Fix
                    </button>
                  )}
                </div>
              ))}
              {result.issues.length === 0 && (
                <p style={styles.muted}>No remaining issues. Ready to ship!</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { display: "flex", gap: "16px", padding: "20px", fontFamily: "system-ui, sans-serif", height: "100vh", boxSizing: "border-box" },
  pane: { flex: 1, display: "flex", flexDirection: "column", gap: "12px", overflowY: "auto" },
  heading: { margin: 0, fontSize: "1.2rem" },
  textarea: { flex: 1, minHeight: "300px", padding: "12px", fontSize: "0.95rem", borderRadius: "8px", border: "1px solid #ccc", resize: "none" },
  controls: { display: "flex", gap: "8px" },
  select: { padding: "8px 12px", borderRadius: "6px", border: "1px solid #ccc" },
  button: { padding: "8px 16px", borderRadius: "6px", border: "none", background: "#111", color: "#fff", cursor: "pointer" },
  resolveBtn: { padding: "6px 12px", borderRadius: "6px", border: "none", background: "#0b6e4f", color: "#fff", cursor: "pointer", marginTop: "6px" },
  error: { color: "#b91c1c", fontSize: "0.9rem" },
  muted: { color: "#666", fontSize: "0.95rem" },
  summary: { background: "#f3f4f6", padding: "10px 12px", borderRadius: "8px", margin: 0 },
  list: { display: "flex", flexDirection: "column", gap: "12px" },
  card: { border: "1px solid #e5e7eb", borderRadius: "8px", padding: "12px" },
  cardHeader: { marginBottom: "6px" },
  badgeOk: { fontSize: "0.75rem", background: "#dcfce7", color: "#166534", padding: "2px 8px", borderRadius: "999px" },
  badgeWarn: { fontSize: "0.75rem", background: "#fef3c7", color: "#92400e", padding: "2px 8px", borderRadius: "999px" },
  quote: { margin: "4px 0 8px", paddingLeft: "10px", borderLeft: "3px solid #9ca3af", color: "#374151", fontStyle: "italic" },
  text: { margin: "4px 0", fontSize: "0.9rem" },
};