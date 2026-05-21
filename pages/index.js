import { useState, useRef } from "react";

const STEPS = [
  { id: "intro", type: "intro" },
  {
    id: "q1", type: "input", section: "CLARITY", label: "What You Say About Yourself",
    question: "Copy and paste your website's main headline or value proposition.",
    hint: "What's the primary thing your homepage says you do? Paste the exact words.",
    placeholder: "e.g. 'We help B2B SaaS companies reduce customer acquisition costs by 30%...'",
  },
  {
    id: "q2", type: "input", section: "CLARITY", label: "What You Tell Others",
    question: "How do you describe your company in a sales call or pitch?",
    hint: "Not the polished version — the real one. What do you actually say in the first 60 seconds?",
    placeholder: "e.g. 'So what we do is we work with founders who are struggling to...'",
  },
  {
    id: "q3", type: "input", section: "CLARITY", label: "What You Actually Do",
    question: "Describe your actual process. What does a customer experience in the first 30 days?",
    hint: "Be specific. What are the actual steps? What happens, in order?",
    placeholder: "e.g. 'Week 1 we do a 90 minute extraction call, then we build the document...'",
  },
  {
    id: "q4", type: "multi", section: "CONSISTENCY", label: "How You Show Up Across Channels",
    question: "Give us three touchpoints where people encounter your company.",
    hint: "For each one, paste a few sentences of what they actually hear.",
    fields: [
      { key: "linkedin", label: "LinkedIn (headline or About section)", placeholder: "Paste your LinkedIn headline or a key section..." },
      { key: "email", label: "Email (signature or outreach email)", placeholder: "Paste your email signature line or a recent outreach opening..." },
      { key: "pitch", label: "Sales call or pitch deck", placeholder: "Paste a line from your pitch or describe your opening..." },
    ],
  },
  {
    id: "q5", type: "input", section: "CONSISTENCY", label: "What Your Team Says",
    question: "Ask a team member: 'In one sentence, what does our company do?' Paste their answer.",
    hint: "This is the most revealing question. Write exactly what they said — not what you wish they'd said.",
    placeholder: "e.g. 'We do marketing stuff for companies...'",
  },
  { id: "email", type: "email" },
  { id: "result", type: "result" },
];

const C = {
  bg: "#0e0c0a", surface: "#1a1714", border: "#2e2a25",
  gold: "#c9a84c", goldDim: "#8a6f34", text: "#f5f0e8",
  textMuted: "#8a8075", textDim: "#5a5550",
};

const getBucketColor = (bucket) => {
  if (!bucket) return C.gold;
  if (bucket === "Aligned & Clear") return "#4caf7d";
  if (bucket === "Mostly Aligned") return "#c9a84c";
  if (bucket === "Scattered Message") return "#d4834a";
  return "#c0504a";
};

export default function App() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [currentText, setCurrentText] = useState("");
  const [multiAnswers, setMultiAnswers] = useState({});
  const textareaRef = useRef(null);

  const currentStep = STEPS[step];
  const totalQ = STEPS.filter(s => s.type === "input" || s.type === "multi").length;
  const progress = step / (STEPS.length - 1);

  const canProceed = () => {
    if (currentStep.type === "intro") return true;
    if (currentStep.type === "input") return currentText.trim().length > 20;
    if (currentStep.type === "multi") {
      return currentStep.fields.every(f => (multiAnswers[f.key] || "").trim().length > 10);
    }
    if (currentStep.type === "email") return email.includes("@") && email.includes(".");
    return false;
  };

  const handleNext = async () => {
    if (currentStep.type === "input") setAnswers(p => ({ ...p, [currentStep.id]: currentText }));
    if (currentStep.type === "multi") setAnswers(p => ({ ...p, [currentStep.id]: multiAnswers }));
    if (currentStep.type === "email") { await runAnalysis(); return; }
    const next = step + 1;
    setStep(next);
    const nextStep = STEPS[next];
    if (nextStep?.type === "input") setCurrentText(answers[nextStep.id] || "");
    if (nextStep?.type === "multi") setMultiAnswers(answers[nextStep.id] || {});
  };

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    const allAnswers = { ...answers };
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: allAnswers, email, name }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
      setStep(STEPS.findIndex(s => s.id === "result"));
    } catch (err) {
      setError("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const s = {
    wrap: { minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px", fontFamily: "Georgia, serif" },
    card: { width: "100%", maxWidth: "640px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: "2px" },
    bar: { height: "2px", background: C.border },
    fill: { height: "100%", width: `${progress * 100}%`, background: C.gold, transition: "width 0.4s ease" },
    body: { padding: "48px 40px" },
    sec: { fontSize: "10px", letterSpacing: "0.2em", textTransform: "uppercase", color: C.goldDim, marginBottom: "12px" },
    q: { fontSize: "22px", color: C.text, lineHeight: "1.4", marginBottom: "12px", fontWeight: "normal" },
    hint: { fontSize: "14px", color: C.textMuted, lineHeight: "1.6", marginBottom: "24px" },
    ta: { width: "100%", minHeight: "120px", background: "#120f0d", border: `1px solid ${C.border}`, borderRadius: "2px", color: C.text, fontSize: "14px", lineHeight: "1.7", padding: "16px", resize: "vertical", outline: "none", fontFamily: "inherit", boxSizing: "border-box" },
    btn: (disabled) => ({ display: "inline-flex", alignItems: "center", gap: "8px", background: C.gold, color: "#0e0c0a", border: "none", borderRadius: "2px", padding: "14px 28px", fontSize: "13px", letterSpacing: "0.08em", textTransform: "uppercase", cursor: disabled ? "not-allowed" : "pointer", fontFamily: "Georgia, serif", fontWeight: "bold", marginTop: "24px", opacity: disabled ? 0.3 : 1 }),
    inp: { width: "100%", background: "#120f0d", border: `1px solid ${C.border}`, borderRadius: "2px", color: C.text, fontSize: "15px", padding: "14px 16px", outline: "none", fontFamily: "inherit", boxSizing: "border-box", marginBottom: "12px" },
  };

  if (loading) return (
    <div style={s.wrap}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: "40px", height: "40px", border: `2px solid ${C.border}`, borderTop: `2px solid ${C.gold}`, borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 24px" }} />
        <p style={{ color: C.textMuted, fontSize: "14px", letterSpacing: "0.1em", textTransform: "uppercase" }}>Analysing your messaging...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );

  if (currentStep.id === "result" && result) {
    const bc = getBucketColor(result.bucket);
    const ScoreBar = ({ score, max, label }) => (
      <div style={{ marginBottom: "16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
          <span style={{ color: C.textMuted, fontSize: "12px", letterSpacing: "0.08em", textTransform: "uppercase" }}>{label}</span>
          <span style={{ color: C.gold, fontSize: "13px", fontFamily: "monospace" }}>{score}/{max}</span>
        </div>
        <div style={{ height: "4px", background: C.border, borderRadius: "2px" }}>
          <div style={{ height: "100%", width: `${(score / max) * 100}%`, background: `linear-gradient(90deg, ${C.gold}, ${bc})`, borderRadius: "2px" }} />
        </div>
      </div>
    );
    return (
      <div style={s.wrap}>
        <div style={{ ...s.card, maxWidth: "680px" }}>
          <div style={{ height: "3px", background: bc }} />
          <div style={s.body}>
            <div style={{ ...s.sec, color: bc }}>Your Diagnostic Report</div>
            <h1 style={{ ...s.q, fontSize: "28px", marginBottom: "8px" }}>{result.bucket}</h1>
            <p style={s.hint}>{result.bucketDescription}</p>
            <div style={{ marginBottom: "32px" }}>
              <ScoreBar score={result.clarityScore} max={3} label="Clarity Score" />
              <ScoreBar score={result.consistencyScore} max={2} label="Consistency Score" />
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "12px", borderTop: `1px solid ${C.border}` }}>
                <span style={{ color: C.textMuted, fontSize: "12px", letterSpacing: "0.08em", textTransform: "uppercase" }}>Total Score</span>
                <span style={{ color: bc, fontSize: "18px", fontFamily: "monospace" }}>{result.totalScore}/5</span>
              </div>
            </div>
            <div style={{ display: "grid", gap: "16px", marginBottom: "32px" }}>
              {[
                { label: "A vs B vs C — Are they aligned?", content: result.abcAnalysis },
                { label: "Your team vs. you", content: result.teamGap },
                { label: "What's working", content: result.strongestPoint },
                { label: "Biggest gap", content: result.biggestGap },
                { label: "What this costs you", content: result.businessCost },
              ].map(({ label, content }) => (
                <div key={label} style={{ padding: "20px", background: "#120f0d", border: `1px solid ${C.border}`, borderRadius: "2px" }}>
                  <div style={{ fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: C.goldDim, marginBottom: "8px" }}>{label}</div>
                  <p style={{ color: C.text, fontSize: "14px", lineHeight: "1.7", margin: 0 }}>{content}</p>
                </div>
              ))}
            </div>
            <div style={{ padding: "24px", border: `1px solid ${C.gold}`, borderRadius: "2px", marginBottom: "24px" }}>
              <p style={{ color: C.gold, fontSize: "16px", lineHeight: "1.6", margin: "0 0 16px", fontStyle: "italic" }}>"{result.urgencyStatement}"</p>
              <p style={{ color: C.textMuted, fontSize: "13px", lineHeight: "1.6", margin: 0 }}>A 90-minute Narrative Extraction Session rebuilds this from the ground up. You leave with one coherent message your entire team can deploy.</p>
            </div>
            <button style={s.btn(false)} onClick={() => window.open("https://calendly.com", "_blank")}>Book a Clarity Call →</button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep.id === "intro") return (
    <div style={s.wrap}>
      <div style={s.card}>
        <div style={s.bar}><div style={s.fill} /></div>
        <div style={s.body}>
          <div style={s.sec}>Narrative Alignment</div>
          <h1 style={{ ...s.q, fontSize: "26px", marginBottom: "20px" }}>Is your message consistent — or are you telling different stories to different people?</h1>
          <p style={s.hint}>Most founders think they're clear. Most aren't. This diagnostic takes 5 minutes and shows you exactly where your message breaks down — and what it's costing you.</p>
          {["5 questions about your actual messaging", "Instant analysis of A vs B vs C alignment", "Personalised diagnostic report with specific gaps"].map(item => (
            <div key={item} style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
              <div style={{ width: "4px", height: "4px", background: C.gold, borderRadius: "50%", flexShrink: 0 }} />
              <span style={{ color: C.textMuted, fontSize: "14px" }}>{item}</span>
            </div>
          ))}
          <button style={s.btn(false)} onClick={() => setStep(1)}>Start the Diagnostic →</button>
        </div>
      </div>
    </div>
  );

  if (currentStep.id === "email") return (
    <div style={s.wrap}>
      <div style={s.card}>
        <div style={s.bar}><div style={s.fill} /></div>
        <div style={s.body}>
          <div style={s.sec}>Almost there</div>
          <h2 style={{ ...s.q, fontSize: "22px" }}>Where should we send your diagnostic report?</h2>
          <p style={s.hint}>Your personalised analysis is ready. Enter your email to see it.</p>
          <input style={s.inp} type="text" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
          <input style={s.inp} type="email" placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)} />
          <p style={{ color: C.textDim, fontSize: "12px", margin: "4px 0 0" }}>No spam. Just your report and a Clarity Call invite if you want one.</p>
          <button style={s.btn(!canProceed())} onClick={canProceed() ? handleNext : undefined}>See My Report →</button>
          {error && <p style={{ color: "#c0504a", fontSize: "13px", marginTop: "12px" }}>{error}</p>}
        </div>
      </div>
    </div>
  );

  if (currentStep.type === "multi") return (
    <div style={s.wrap}>
      <div style={s.card}>
        <div style={s.bar}><div style={s.fill} /></div>
        <div style={s.body}>
          <div style={s.sec}>{currentStep.section}</div>
          <h2 style={s.q}>{currentStep.question}</h2>
          <p style={s.hint}>{currentStep.hint}</p>
          {currentStep.fields.map(field => (
            <div key={field.key} style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontSize: "11px", letterSpacing: "0.12em", textTransform: "uppercase", color: C.goldDim, marginBottom: "8px" }}>{field.label}</label>
              <textarea style={s.ta} placeholder={field.placeholder} value={multiAnswers[field.key] || ""} onChange={e => setMultiAnswers(p => ({ ...p, [field.key]: e.target.value }))} />
            </div>
          ))}
          <button style={s.btn(!canProceed())} onClick={canProceed() ? handleNext : undefined}>Continue →</button>
        </div>
      </div>
    </div>
  );

  const qIndex = STEPS.filter(s => s.type === "input" || s.type === "multi").findIndex(s => s.id === currentStep.id) + 1;
  return (
    <div style={s.wrap}>
      <div style={s.card}>
        <div style={s.bar}><div style={s.fill} /></div>
        <div style={s.body}>
          <div style={s.sec}>{currentStep.section}</div>
          <div style={{ fontSize: "11px", color: C.textDim, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "16px" }}>{currentStep.label}</div>
          <h2 style={s.q}>{currentStep.question}</h2>
          <p style={s.hint}>{currentStep.hint}</p>
          <textarea ref={textareaRef} style={s.ta} placeholder={currentStep.placeholder} value={currentText}
            onChange={e => setCurrentText(e.target.value)}
            onFocus={e => e.target.style.borderColor = C.gold}
            onBlur={e => e.target.style.borderColor = C.border}
          />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
            <span style={{ color: C.textDim, fontSize: "12px" }}>{currentText.length} characters</span>
            <span style={{ color: C.textDim, fontSize: "12px" }}>{qIndex} of {totalQ}</span>
          </div>
          <button style={s.btn(!canProceed())} onClick={canProceed() ? handleNext : undefined}>Continue →</button>
          {error && <p style={{ color: "#c0504a", fontSize: "13px", marginTop: "12px" }}>{error}</p>}
        </div>
      </div>
    </div>
  );
}
