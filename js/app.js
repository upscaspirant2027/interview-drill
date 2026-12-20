/* Interview Drill — client-side logic. No build step, no server. */
"use strict";

const $ = (id) => document.getElementById(id);
const state = {
  track: "job", questions: [], qi: 0, results: [],
  listening: false, recog: null, key: localStorage.getItem("id_gemini_key") || "",
  model: "gemini-2.0-flash",
};

/* ---------- setup ---------- */
const TRACKS = [
  { id: "job", label: "Job interview" },
  { id: "hr", label: "HR & behavioral" },
  { id: "upsc", label: "UPSC / civil services" },
];
function renderChips() {
  $("trackChips").innerHTML = TRACKS.map(t =>
    `<div class="chip ${state.track === t.id ? "on" : ""}" data-t="${t.id}">${t.label}</div>`).join("");
  [...$("trackChips").children].forEach(c =>
    c.onclick = () => { state.track = c.dataset.t; renderChips(); });
}
renderChips();
if (state.key) $("apikey").value = state.key;

$("startBtn").onclick = async () => {
  state.key = $("apikey").value.trim();
  if (state.key) localStorage.setItem("id_gemini_key", state.key);
  const role = $("role").value.trim();
  const n = parseInt($("qcount").value, 10);
  const bank = window.BANKS[state.track] || window.BANKS.job;
  let qs;
  if (state.key) {
    setStart("Generating your interview…");
    try { qs = await aiQuestions(state.track, role, n); }
    catch (e) { qs = null; $("micStatus").textContent = "AI generation failed, using built-in bank."; }
  }
  if (!qs) qs = pick(bank, n);
  state.questions = qs; state.qi = 0; state.results = [];
  $("setup").classList.add("hidden");
  $("interview").classList.remove("hidden");
  showQuestion();
};
function setStart(t){ $("micStatus").textContent = t; }
function pick(arr, n) {
  const a = [...arr]; const out = [];
  while (out.length < n && a.length) out.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]);
  return out;
}

/* ---------- interview ---------- */
function showQuestion() {
  const q = state.questions[state.qi];
  $("qnum").textContent = `Question ${state.qi + 1} of ${state.questions.length}`;
  $("question").textContent = q;
  $("answer").value = ""; $("eval").classList.add("hidden"); $("eval").innerHTML = "";
  $("nextBtn").classList.add("hidden"); $("submitBtn").disabled = false; $("skipBtn").disabled = false;
  if ($("voice").value === "on") speak(q);
}

$("repeatBtn").onclick = () => speak($("question").textContent);

$("skipBtn").onclick = () => record({ q: $("question").textContent, text: "", skipped: true });

$("micBtn").onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { $("micStatus").textContent = "This browser has no speech recognition. Type your answer instead (Chrome on desktop supports the mic)."; return; }
  if (state.listening) { stopListen(); return; }
  const r = new SR();
  r.lang = "en-IN"; r.continuous = true; r.interimResults = true;
  let base = $("answer").value ? $("answer").value + " " : "";
  r.onresult = (ev) => {
    let fin = "", tmp = "";
    for (let i = 0; i < ev.results.length; i++) {
      if (ev.results[i].isFinal) fin += ev.results[i][0].transcript + " ";
      else tmp += ev.results[i][0].transcript;
    }
    $("answer").value = base + fin + tmp;
    $("micStatus").textContent = "Listening… tap again to stop.";
  };
  r.onend = () => { state.listening = false; $("micdot").classList.remove("rec"); $("micBtn").textContent = "Start answering"; $("micStatus").textContent = "Stopped. Add more or submit."; };
  r.onerror = (e) => { $("micStatus").textContent = e.error === "not-allowed" ? "Mic permission denied. Type your answer instead." : "Mic error: " + e.error; };
  state.recog = r;
  try { r.start(); state.listening = true; $("micdot").classList.add("rec"); $("micBtn").textContent = "Stop"; $("micStatus").textContent = "Listening… answer out loud."; }
  catch (e) { $("micStatus").textContent = "Could not start the mic. Type your answer instead."; }
};
function stopListen(){ if (state.recog) { try { state.recog.stop(); } catch (e) {} } }

$("submitBtn").onclick = async () => {
  const text = $("answer").value.trim();
  if (!text) { $("micStatus").textContent = "Say or type something first, or skip."; return; }
  $("submitBtn").disabled = true; $("skipBtn").disabled = true; $("micBtn").disabled = true;
  setStart(state.key ? "The interviewer is reading your answer…" : "Scoring…");
  let ev;
  if (state.key) { try { ev = await aiEvaluate($("question").textContent, text); } catch (e) { ev = null; } }
  if (!ev) ev = heuristicEvaluate(text);
  setStart("");
  $("micBtn").disabled = false;
  record({ q: $("question").textContent, text, ev });
};

function record(r) {
  stopListen();
  state.results.push(r);
  if (r.ev) renderEval(r.ev);
  if (state.qi + 1 < state.questions.length) {
    $("nextBtn").classList.remove("hidden");
    $("nextBtn").textContent = `Next question (${state.qi + 2} of ${state.questions.length})`;
  } else finish();
}
$("nextBtn").onclick = () => { state.qi++; showQuestion(); };

function renderEval(ev) {
  const cls = ev.score >= 7 ? "good" : ev.score >= 5 ? "warn" : "bad";
  $("eval").innerHTML = `
    <div style="display:flex;align-items:center;gap:12px">
      <span class="scorebig">${ev.score}</span><span style="color:var(--muted)">/ 10</span>
      <span class="tag ${cls}">${ev.score >= 7 ? "strong" : ev.score >= 5 ? "workable" : "needs work"}</span>
    </div>
    <div class="eval-grid">
      <span class="k">What worked</span><span>${esc(ev.good)}</span>
      <span class="k">What to fix</span><span>${esc(ev.fix)}</span>
      <span class="k">Model point</span><span>${esc(ev.model)}</span>
    </div>`;
  $("eval").classList.remove("hidden");
}

/* ---------- report ---------- */
function finish() {
  $("interview").classList.add("hidden");
  $("report").classList.remove("hidden");
  const scored = state.results.filter(r => r.ev);
  const overall = scored.length ? (scored.reduce((s, r) => s + r.ev.score, 0) / scored.length).toFixed(1) : "—";
  $("overall").textContent = overall;
  const tbody = $("qtable").querySelector("tbody"); tbody.innerHTML = "";
  state.results.forEach((r, i) => {
    const tr = document.createElement("tr");
    const score = r.skipped ? "—" : r.ev ? `${r.ev.score}/10` : "—";
    const note = r.skipped ? "skipped" : r.ev ? esc(r.ev.oneLine || r.ev.fix) : "";
    tr.innerHTML = `<td>${i + 1}</td><td>${esc(r.q)}</td><td>${score}</td><td>${note}</td>`;
    tbody.appendChild(tr);
  });
  $("summary").innerHTML = state.key
    ? `<p>Every answer was graded by the AI interviewer on the rubric: structure, specificity, and delivery.</p>`
    : `<p>Graded by the offline scorer (no API key set). Add a Gemini key for interviewer-style feedback.</p>`;
  $("fullTranscript").textContent = state.results
    .map((r, i) => `Q${i + 1}: ${r.q}\nA: ${r.text || "(skipped)"}\n${r.ev ? `Score ${r.ev.score}/10 — ${r.ev.oneLine || r.ev.fix}` : ""}`)
    .join("\n\n");
}
$("downloadBtn").onclick = () => {
  const blob = new Blob([$("fullTranscript").textContent], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "interview-drill-report.txt"; a.click();
};
$("againBtn").onclick = () => location.reload();

/* ---------- speech ---------- */
function speak(t) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.rate = 1; u.pitch = 1;
  const v = speechSynthesis.getVoices().find(v => /en(-|_)(IN|GB)/i.test(v.lang)) || speechSynthesis.getVoices()[0];
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

/* ---------- offline scorer ---------- */
const FILLERS = ["um","uh","like","actually","basically","you know","sort of","kind of","i mean","literally"];
function heuristicEvaluate(text) {
  const words = text.split(/\s+/).filter(Boolean);
  const n = words.length;
  const low = text.toLowerCase();
  const fill = FILLERS.reduce((s, f) => s + (low.split(f).length - 1), 0);
  const fillRatio = fill / Math.max(1, n);
  const star = ["situation","task","action","result","because","so that","finally","in the end"].filter(w => low.includes(w)).length;
  const numbers = (text.match(/\b\d+\b/g) || []).length;
  let score = 5;
  if (n >= 60) score += 1; if (n >= 120) score += 1; if (n < 40) score -= 2;
  if (fillRatio > 0.06) score -= 1;
  if (star >= 2) score += 1;
  if (numbers >= 2) score += 1;
  score = Math.max(1, Math.min(10, score));
  const good = star >= 2 ? "You framed the answer around situation and result." : n >= 60 ? "Enough substance to work with." : "You kept it concise.";
  const fix = n < 60 ? "Give a concrete example with a real outcome; aim for 60–150 words."
    : fillRatio > 0.06 ? `Cut filler words (${fill} detected); they read as hesitation.`
    : star < 2 ? "Structure it: situation → what you did → result." : numbers < 2 ? "Add one more number or specific detail to make it land." : "Tighten it: cut filler and land the result line.";
  const model = "Strong answers name one specific example, quantify the result, and close with what you learned or would repeat.";
  const oneLine = n < 60 ? "Too thin; add a concrete example." : star >= 2 ? "Structured; tighten filler." : "Add structure and one specific example.";
  return { score, good, fix, model, oneLine };
}

/* ---------- Gemini ---------- */
async function gemini(prompt, schema) {
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.7, responseMimeType: "application/json", responseSchema: schema },
  };
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${state.model}:generateContent?key=${encodeURIComponent(state.key)}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Gemini HTTP " + res.status);
  const data = await res.json();
  return JSON.parse(data.candidates[0].content.parts[0].text);
}
async function aiQuestions(track, role, n) {
  const labels = { job: "job interviews", hr: "HR and behavioral interviews", upsc: "UPSC civil services personality test (India)" };
  return gemini(
    `You are an experienced interviewer for ${labels[track]}${role ? ` for a candidate in: ${role}` : ""}. ` +
    `Generate ${n} distinct, realistic interview questions. Vary difficulty. Return JSON.`,
    { type: "OBJECT", properties: { questions: { type: "ARRAY", items: { type: "STRING" } } }, required: ["questions"] }
  ).then(d => d.questions.slice(0, n));
}
async function aiEvaluate(question, answer) {
  return gemini(
    `You are a strict but fair interviewer. The candidate was asked: "${question}"\n\nThey answered: "${answer}"\n\n` +
    `Grade the answer 1-10. In 'good' name one thing that worked. In 'fix' name the single most valuable improvement. ` +
    `In 'model' give a 1-2 sentence model answer sketch. In 'oneLine' give a 10-word verdict. Return JSON.`,
    { type: "OBJECT", properties: {
        score: { type: "INTEGER" }, good: { type: "STRING" }, fix: { type: "STRING" },
        model: { type: "STRING" }, oneLine: { type: "STRING" },
      }, required: ["score", "good", "fix", "model", "oneLine"] }
  );
}
function esc(s){ const d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML; }
