const $ = id => document.getElementById(id);

// ================= THE FORMULA (copied by the button) =================
const PROMPT = `Make me a study lesson. TOPIC: (write your topic here, e.g. algebra basics)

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
      "visual": "",
      "tip": "one short friendly tip"
    }
  ],
  "quiz": [
    {
      "question": "...",
      "visual": "",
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
- "image": a direct image link ending in .jpg or .png. Leave "" if not sure it exists.
- "code": an example shown as text (code, formula, steps). "" if not needed.
- "demo": for HTML/CSS topics, a tiny working HTML snippet that runs live. Otherwise "".
- "visual": a small animated picture made with JavaScript. Use it for graphs, shapes, motion, physics, nature scenes, anything visual. Put the code on ONE line, use single quotes only inside it, no line breaks. Give a visual to at least half of the notes, and to quiz questions about graphs. "" if not needed.
- "answer" is the position of the correct option, starting from 0.
- The quiz may only test things taught in the notes.

How to write "visual" code. These helpers already exist:
setup({xmin:-5,xmax:5,ymin:-5,ymax:5})  sets the graph window
background('#140d24')  sets the background color
dotmatrix(true)  optional, turns the picture into glowing retro dots
animate(t => { ... })  REQUIRED. Draw everything inside it. t is seconds passed
axes()  draws grid and axes
plot(x => 2*x + 4, '#ff7a9c')  draws a function
dot(x, y, color, radius)
line(x1, y1, x2, y2, color)
label('text', x, y, color, size)
For free drawing use g (a normal canvas 2D context), W and H (640 wide, 360 tall).
Use bright colors on the dark background.

Example of a visual value:
setup({xmin:-5,xmax:5,ymin:-4,ymax:12});animate(t => {axes();plot(x => 2*x+4,'#ff7a9c');dot(Math.sin(t)*3,2*Math.sin(t)*3+4,'#ffe66d',10);label('y = 2x + 4',-4.5,10,'#fff',22);});`;

// ================= VISUAL RUNNER (runs inside a safe sandbox) =================
const VISUAL_LIB = `
const cv=document.getElementById('c'),out=cv.getContext('2d');
const W=cv.width=640,H=cv.height=360;
const scene=document.createElement('canvas');scene.width=W;scene.height=H;
const g=scene.getContext('2d');
const small=document.createElement('canvas');
let view={xmin:-5,xmax:5,ymin:-5,ymax:5},bg='#140d24',cell=0,loop=null;
function setup(v){Object.assign(view,v);}
function background(c){bg=c;}
function dotmatrix(on,size){cell=on===false?0:(size||5);}
function animate(f){loop=f;}
const X=x=>(x-view.xmin)/(view.xmax-view.xmin)*W;
const Y=y=>H-(y-view.ymin)/(view.ymax-view.ymin)*H;
function line(a,b,c,d,col,w){g.strokeStyle=col||'#fff';g.lineWidth=w||2;g.beginPath();g.moveTo(X(a),Y(b));g.lineTo(X(c),Y(d));g.stroke();}
function dot(x,y,col,r){g.fillStyle=col||'#fff';g.beginPath();g.arc(X(x),Y(y),r||6,0,7);g.fill();}
function label(s,x,y,col,size){g.fillStyle=col||'#fff';g.font=(size||18)+'px sans-serif';g.fillText(s,X(x),Y(y));}
function axes(){
  for(let i=Math.ceil(view.xmin);i<=view.xmax;i++)line(i,view.ymin,i,view.ymax,'rgba(255,255,255,.15)',1);
  for(let i=Math.ceil(view.ymin);i<=view.ymax;i++)line(view.xmin,i,view.xmax,i,'rgba(255,255,255,.15)',1);
  line(view.xmin,0,view.xmax,0,'#fff',2);line(0,view.ymin,0,view.ymax,'#fff',2);
}
function plot(f,col,w){
  g.strokeStyle=col||'#ff7a9c';g.lineWidth=w||3;g.beginPath();let on=false;
  for(let px=0;px<=W;px+=2){
    const x=view.xmin+px/W*(view.xmax-view.xmin);let y;
    try{y=f(x);}catch(e){y=NaN;}
    if(!isFinite(y)){on=false;continue;}
    if(on)g.lineTo(px,Y(y));else g.moveTo(px,Y(y));
    on=true;
  }
  g.stroke();
}
function render(ms){
  g.clearRect(0,0,W,H);g.fillStyle=bg;g.fillRect(0,0,W,H);
  if(loop)loop(ms/1000);
  if(!cell){out.drawImage(scene,0,0);return;}
  const w=Math.floor(W/cell),h=Math.floor(H/cell);
  if(small.width!==w)small.width=w;
  if(small.height!==h)small.height=h;
  const sc=small.getContext('2d');sc.drawImage(scene,0,0,w,h);
  const d=sc.getImageData(0,0,w,h).data;
  out.fillStyle='#0b0716';out.fillRect(0,0,W,H);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=(j*w+i)*4;
    out.fillStyle='rgb('+d[k]+','+d[k+1]+','+d[k+2]+')';
    out.beginPath();out.arc(i*cell+cell/2,j*cell+cell/2,cell*0.42,0,7);out.fill();
  }
}
function fail(m){document.body.innerHTML='<p style="color:#f88;font:14px sans-serif;padding:10px">Visual error: '+m+'</p>';}
window.onerror=function(m){fail(m);};
function tick(ms){try{render(ms);}catch(e){fail(e.message);return;}requestAnimationFrame(tick);}
requestAnimationFrame(tick);
`;

function showVisual(el, code) {
  if (!code) { el.classList.add("hidden"); el.srcdoc = ""; return; }
  el.srcdoc = '<body style="margin:0;background:#140d24"><canvas id="c" style="width:100%;display:block"></canvas>'
    + '<script>' + VISUAL_LIB + '<\/script><script>' + String(code).replace(/<\/script/gi, "") + '<\/script>';
  el.classList.remove("hidden");
}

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
let allVoices = [];
const BEST = /natural|neural|online|aria|jenny|samantha|ava|allison|karen|serena|zira|female/i;

function loadVoices() {
  allVoices = speechSynthesis.getVoices();
  // English first, then the rest
  allVoices.sort((a, b) => (b.lang.startsWith("en") ? 1 : 0) - (a.lang.startsWith("en") ? 1 : 0));
  const sel = $("voice-select");
  sel.innerHTML = "";
  allVoices.forEach((v, i) => {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = `${v.name} (${v.lang})`;
    sel.appendChild(o);
  });
  $("voice-count").textContent = allVoices.length
    ? `${allVoices.length} voices found on this device.`
    : "No voices found yet. Tap Test voice, or try Chrome/Edge/Safari.";
  const best = allVoices.findIndex(v => v.lang.startsWith("en") && BEST.test(v.name));
  sel.value = best >= 0 ? best : 0;
  voice = allVoices[sel.value] || null;
}
if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
  setTimeout(loadVoices, 600); // some phones load voices late
}
$("voice-select").onchange = () => {
  voice = allVoices[$("voice-select").value];
  say("Hi baby. Come sit down, let's learn something today.");
};

function say(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) { u.voice = voice; u.lang = voice.lang; }
  u.pitch = Number($("pitch").value);
  u.rate = Number($("rate").value);
  speechSynthesis.speak(u);
}
$("test-voice").onclick = () => say("Hi baby. Come sit down, let's learn something today.");
$("pitch").onchange = $("rate").onchange = () => say("Like this, sweetie?");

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

  showVisual($("note-visual"), n.visual);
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
  showVisual($("q-visual"), q.visual);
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
  
