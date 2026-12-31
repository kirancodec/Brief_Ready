import { useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const MAX_REQUEST_LENGTH = 10000;

function createDraftBrief(result) {
  const confirmed = result.confirmed.map((item) => `- ${item.text}`);
  const deliverables = result.deliverables.map((item) => `- ${item.text}`);
  const openItems = [
    ...result.unclear.map((item) => `- ${item.text} (To be confirmed)`),
    ...result.missing.map((item) => `- ${item} (To be confirmed)`),
  ];

  return [
    "Project brief",
    "",
    "Confirmed requirements",
    ...(confirmed.length ? confirmed : ["- None identified yet."]),
    "",
    "Deliverables",
    ...(deliverables.length ? deliverables : ["- To be confirmed"]),
    "",
    "Open decisions",
    ...(openItems.length ? openItems : ["- None identified."]),
  ].join("\n");
}

function createChecklist(result) {
  const confirmed = result.deliverables.map((item) => ({
    text: item.text,
    status: "Confirmed",
    quote: item.quote,
  }));
  const unresolved = [
    ...result.unclear.map((item) => ({
      text: item.text,
      status: "To be confirmed",
      quote: item.quote,
    })),
    ...result.missing.map((item) => ({
      text: item,
      status: "To be confirmed",
      quote: "",
    })),
  ];

  return [...confirmed, ...unresolved];
}

export default function App() {
  const [text, setText] = useState("");
  const [focus, setFocus] = useState("general");
  const [result, setResult] = useState(null);
  const [draftBrief, setDraftBrief] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  function clearReview() {
    setResult(null);
    setDraftBrief("");
    setCopied("");
  }

  async function handleAnalyze() {
    if (!text.trim()) {
      setError("Paste a project request before analyzing it.");
      return;
    }

    setLoading(true);
    setError("");
    setCopied("");
    setResult(null);
    setDraftBrief("");

    try {
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ document_text: text, focus }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = typeof data.detail === "string" ? data.detail : "";
        throw new Error(detail || `Analysis failed (${response.status}). Please try again.`);
      }

      setResult(data);
      setDraftBrief(createDraftBrief(data));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copyText(value, label) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setError("");
    } catch {
      setError("Could not access the clipboard. Select and copy the text instead.");
    }
  }

  const checklist = result ? createChecklist(result) : [];

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="BriefReady home">
          <span className="brand-mark" aria-hidden="true">B</span>
          BriefReady
        </a>
        <span className="topbar-note">Clear expectations start here</span>
      </header>

      <section className="intro">
        <p className="eyebrow">PROJECT REQUEST REVIEW</p>
        <h1>Turn a vague ask into a clear brief.</h1>
        <p className="intro-copy">
          Separate what the client said from what still needs an answer. Your
          original request stays untouched.
        </p>
      </section>

      <section className="workspace" aria-label="Brief review workspace">
        <section className="panel request-panel">
          <div className="panel-heading">
            <div>
              <p className="step-label">STEP 1</p>
              <h2>Client request</h2>
            </div>
            <span className="private-note">Your original wording</span>
          </div>
          <label className="sr-only" htmlFor="request-text">
            Paste the project request
          </label>
          <textarea
            id="request-text"
            className="request-input"
            value={text}
            maxLength={MAX_REQUEST_LENGTH}
            onChange={(event) => {
              setText(event.target.value);
              clearReview();
              setError("");
            }}
            placeholder={'Paste the project request here. For example: "Build a modern website quickly."'}
          />
          <div className="input-footer">
            <span>{text.length.toLocaleString()} / {MAX_REQUEST_LENGTH.toLocaleString()}</span>
            <span>Keep the client's exact wording for better evidence.</span>
          </div>
          <div className="controls">
            <label className="sr-only" htmlFor="review-focus">Review focus</label>
            <select
              id="review-focus"
              value={focus}
              onChange={(event) => {
                setFocus(event.target.value);
                clearReview();
              }}
            >
              <option value="general">General review</option>
              <option value="risks">Risks &amp; ambiguity</option>
              <option value="metrics">Metrics &amp; scope</option>
            </select>
            <button
              className="primary-button"
              onClick={handleAnalyze}
              disabled={loading || !text.trim()}
            >
              {loading ? "Reviewing request..." : "Create my brief"}
              {!loading && <span aria-hidden="true">&gt;</span>}
            </button>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
        </section>

        <section className="panel results-panel" aria-live="polite">
          <div className="panel-heading">
            <div>
              <p className="step-label">STEP 2</p>
              <h2>Brief review</h2>
            </div>
            {result && <span className="review-ready">Review ready</span>}
          </div>

          {!result && (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">BR</span>
              <h3>{loading ? "Reviewing your request" : "Your clearer brief starts here"}</h3>
              <p>
                {loading
                  ? "We're checking each detail against the wording you provided."
                  : "Paste a client request and we'll highlight confirmed details, open questions, and decisions to confirm."}
              </p>
            </div>
          )}

          {result && (
            <div className="results-content">
              <p className="summary">{result.summary}</p>

              <section className="result-section">
                <div className="section-title">
                  <h3>Confirmed</h3>
                  <span className="status-pill confirmed-pill">{result.confirmed.length}</span>
                </div>
                {result.confirmed.length ? (
                  <ul className="finding-list">
                    {result.confirmed.map((item, index) => (
                      <li className="finding-card" key={`${item.quote}-${index}`}>
                        <p>{item.text}</p>
                        <blockquote>"{item.quote}"</blockquote>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="section-empty">No details could be confirmed from this request.</p>
                )}
              </section>

              <section className="result-section">
                <div className="section-title">
                  <h3>Unclear</h3>
                  <span className="status-pill unclear-pill">{result.unclear.length}</span>
                </div>
                {result.unclear.length ? (
                  <ul className="finding-list">
                    {result.unclear.map((item, index) => (
                      <li className="finding-card" key={`${item.text}-${index}`}>
                        <p>{item.text}</p>
                        {item.quote && <blockquote>"{item.quote}"</blockquote>}
                        <span className="finding-note">{item.reason}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="section-empty">No unclear wording was identified.</p>
                )}
              </section>

              <section className="result-section">
                <div className="section-title">
                  <h3>Missing decisions</h3>
                  <span className="status-pill missing-pill">{result.missing.length}</span>
                </div>
                {result.missing.length ? (
                  <ul className="plain-list">
                    {result.missing.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
                  </ul>
                ) : (
                  <p className="section-empty">No missing decisions were identified.</p>
                )}
              </section>

              <section className="result-section">
                <div className="section-title">
                  <h3>Deliverables checklist</h3>
                </div>
                {checklist.length ? (
                  <ul className="checklist">
                    {checklist.map((item, index) => (
                      <li key={`${item.text}-${item.status}-${index}`}>
                        <span className={item.status === "Confirmed" ? "check-box done" : "check-box"} aria-hidden="true">
                          {item.status === "Confirmed" ? "x" : ""}
                        </span>
                        <span className="checklist-text">
                          {item.text}
                          {item.quote && <small>Evidence: "{item.quote}"</small>}
                        </span>
                        <span className={`checklist-status ${item.status === "Confirmed" ? "status-confirmed" : ""}`}>
                          {item.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="section-empty">Deliverables are to be confirmed.</p>
                )}
              </section>

              <section className="result-section">
                <div className="section-title">
                  <h3>Questions for the client</h3>
                  <button
                    className="text-button"
                    onClick={() => copyText(result.questions.join("\n"), "questions")}
                    disabled={!result.questions.length}
                  >
                    {copied === "questions" ? "Copied" : "Copy questions"}
                  </button>
                </div>
                {result.questions.length ? (
                  <ol className="question-list">
                    {result.questions.map((question, index) => <li key={`${question}-${index}`}>{question}</li>)}
                  </ol>
                ) : (
                  <p className="section-empty">No follow-up questions were generated.</p>
                )}
              </section>

              <section className="result-section brief-section">
                <div className="section-title">
                  <h3>Editable draft brief</h3>
                  <button className="text-button" onClick={() => copyText(draftBrief, "brief")}>
                    {copied === "brief" ? "Copied" : "Copy brief"}
                  </button>
                </div>
                <label className="sr-only" htmlFor="draft-brief">Edit your draft brief</label>
                <textarea
                  id="draft-brief"
                  className="brief-input"
                  value={draftBrief}
                  onChange={(event) => {
                    setDraftBrief(event.target.value);
                    setCopied("");
                  }}
                />
              </section>
              <p className="safety-note">
                Only cited details are marked confirmed. Review the draft before sharing it.
              </p>
            </div>
          )}
        </section>
      </section>
      <footer className="page-footer">BriefReady - Make the work clear before it begins.</footer>
    </main>
  );
}
