// ================= THE FORMULA (copied by the button) =================
const PROMPT = `Make me a study lesson. TOPIC: (write your topic here, e.g. HTML basics)

Reply with ONLY valid JSON. No markdown, no extra words. Use exactly this shape:

{
  "title": "lesson title",
  "notes": [
    {
      "title": "short title",
      "text": "2-3 simple sentences, easy to read out loud",
      "emoji": "one emoji that matches the idea",
      "image": "",
      "code": "",
      "demo": "",
      "tip": "one short friendly tip"
    }
  ],
  "quiz": [
    {
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "answer": 0,
      "explain": "one sentence why"
    }
  ]
}

Rules:
- Make 15 notes and 15 quiz questions.
- Explain like I'm a beginner with a short attention span.
- "emoji": always fill it in. It pops up on screen.
- "image": a direct image link ending in .jpg or .png. Leave "" if you are not sure it exists.
- "code": an example to show as text (code, formula, or steps). Leave "" if not needed.
- "demo": if the topic is HTML/CSS, put a tiny working HTML snippet here and it will run live. Otherwise "".
- "answer" is the position of the correct option, starting from 0.
- The quiz may only test things taught in the notes.`;

const $ = id => document.getElementById(id);

// ================= MOMMY VOICE =================
const praise = ["That's my smart baby!", "See? I knew you had it.", "Correct, sweetie. Proud of you.", "Yes! Gold star for you.", "Look at you go, honey."];
const roasts = ["Oh sweetie, no. We literally just read that.", "Honey... were you even listening?", "Wrong. Deep breath. Focus, baby.", "I'm not mad, just disappointed.", "Did your brain buffer? It's okay, we'll fix it."];
const verdicts = [
  [100, "Perfect score. I'm crying proud tears."],
  [80,  "So good, baby. A few slips, but you're doing great."],
  [50,  "Not bad, not great. Read the notes again and come back."],
  [20,  "Sweetie. I love you, but we need to go over the notes again."],
  [0,   "Were you on your phone the whole time? Back to the notes, young one."]
];
const pick = a => a[Math.floor(Math.random() * a.length)];

let voice = null;
const BEST = /natural|neural|online|aria|jenny|samantha|ava|allison|karen|serena|zira|google uk english female|google us english/i;

function loadVoices() {
  const list = speechSynthesis.getVoices().filter(v => v.lang.startsWith("en"));
  const sel = $("voice-select");
  sel.innerHTML = "";
  list.forEach((v, i) => {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = `${v.name} (${v.lang})`;
    sel.appendChild(o);
  });
  const best = list.findIndex(v => BEST.test(v.name));
  sel.value = best >= 0 ? best : 0;
  voice = list[sel.value] || null;
  sel.onchange = () => { voice = list[sel.value]; };
}
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

function say(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.pitch = Number($("pitch").value);
  u.rate = Number($("rate").value);
  speechSynthesis.speak(u);
}
$("test-voice").onclick = () => say("Hi baby. Come sit down, let's learn something today.");

// ================= HELPERS =================
function show(name) {
  ["setup", "notes", "quiz", "result"].forEach(s => $(s).classList.toggle("hidden", s !== name));
  window.scrollTo(0, 0);
}
function youtubeId(url) {
  const m = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}
function parseLesson(raw) {
  const data = JSON.parse(raw.replace(/```json|```/g, "").trim());
  if (!Array.isArray(data.notes) || !data.notes.length) throw new Error('no "notes" found');
  if (!Array.isArray(data.quiz) || !data.quiz.length) throw new Error('no "quiz" found');
  data.quiz.forEach((q, i) => {
    if (!q.question || !Array.isArray(q.options) || !q.options[q.answer])
      throw new Error(`quiz question ${i + 1} has a bad "options" or "answer"`);
  });
  return data;
}
function setOptional(el, value, fn) {
  if (value) { fn(el, value); el.classList.remove("hidden"); }
  else el.classList.add("hidden");
}

let lesson, noteIdx = 0, qIdx = 0, score = 0;

// ================= SETUP =================
$("copy-prompt").onclick = async () => {
  try {
    await navigator.clipboard.writeText(PROMPT);
    $("copy-prompt").textContent = "Copied!";
  } catch {
    $("json-input").value = PROMPT;
    $("copy-prompt").textContent = "Copy it from the box below";
  }
  setTimeout(() => $("copy-prompt").textContent = "Copy prompt", 2500);
};

$("start").onclick = () => {
  $("error").textContent = "";
  try { lesson = parseLesson($("json-input").value); }
  catch (e) { $("error").textContent = "Can't read it: " + e.message + ". Ask the AI to fix the JSON."; return; }

  const id = youtubeId($("yt-url").value);
  if (id) {
    $("yt").src = "https://www.youtube-nocookie.com/embed/" + id;
    $("video-bar").classList.remove("hidden");
  }
  noteIdx = 0;
  showNote();
  show("notes");
};

// ================= NOTES =================
function showNote() {
  const n = lesson.notes[noteIdx];
  $("note-progress").textContent = `Note ${noteIdx + 1} of ${lesson.notes.length}`;
  $("note-title").textContent = n.title || "";
  $("note-text").textContent = n.text || "";

  // emoji pops every time
  const em = $("note-emoji");
  em.textContent = n.emoji || "";
  em.classList.remove("pop");
  void em.offsetWidth;
  em.classList.add("pop");

  setOptional($("note-img"), n.image, (el, v) => { el.src = v; el.onerror = () => el.classList.add("hidden"); });
  setOptional($("note-code"), n.code, (el, v) => el.textContent = v);
  setOptional($("note-demo"), n.demo, (el, v) => el.srcdoc = v);
  setOptional($("note-tip"), n.tip, (el, v) => el.textContent = "Tip: " + v);

  $("note-prev").disabled = noteIdx === 0;
  $("note-next").textContent = noteIdx === lesson.notes.length - 1 ? "Start quiz" : "Next";
  readNote();
}
function readNote() {
  const n = lesson.notes[noteIdx];
  say(`${n.title || ""}. ${n.text || ""} ${n.tip || ""}`);
}
$("note-read").onclick = readNote;
$("note-prev").onclick = () => { noteIdx--; showNote(); };
$("note-next").onclick = () => {
  if (noteIdx < lesson.notes.length - 1) { noteIdx++; showNote(); }
  else startQuiz();
};

// ================= QUIZ =================
function startQuiz() {
  qIdx = 0; score = 0;
  say("Okay baby, quiz time. No peeking.");
  showQuestion();
  show("quiz");
}
function showQuestion() {
  const q = lesson.quiz[qIdx];
  $("quiz-progress").textContent = `Question ${qIdx + 1} of ${lesson.quiz.length}`;
  $("q-text").textContent = q.question;
  $("q-feedback").textContent = "";
  $("q-feedback").className = "feedback";
  $("q-next").classList.add("hidden");
  $("q-options").innerHTML = "";
  q.options.forEach((opt, i) => {
    const b = document.createElement("button");
    b.textContent = opt;
    b.onclick = () => answer(i);
    $("q-options").appendChild(b);
  });
}
function answer(i) {
  const q = lesson.quiz[qIdx];
  const ok = i === q.answer;
  [...$("q-options").children].forEach((b, idx) => {
    b.disabled = true;
    if (idx === q.answer) b.classList.add("correct");
    else if (idx === i) b.classList.add("wrong");
  });
  if (ok) score++;
  const line = ok ? pick(praise) : pick(roasts);
  $("q-feedback").textContent = line + " " + (q.explain || "");
  $("q-feedback").classList.add(ok ? "good" : "bad");
  say(line + " " + (q.explain || ""));
  $("q-next").textContent = qIdx === lesson.quiz.length - 1 ? "See result" : "Next";
  $("q-next").classList.remove("hidden");
}
$("q-next").onclick = () => {
  if (qIdx < lesson.quiz.length - 1) { qIdx++; showQuestion(); }
  else showResult();
};

// ================= RESULT =================
function showResult() {
  const pct = Math.round(score / lesson.quiz.length * 100);
  const v = verdicts.find(([min]) => pct >= min)[1];
  $("score").textContent = `${score} / ${lesson.quiz.length}`;
  $("verdict").textContent = v;
  say(v);
  show("result");
}
$("retry").onclick = startQuiz;
$("restart").onclick = () => { speechSynthesis.cancel(); show("setup"); };
