// Runs the page: scrolling, the lamp (dark mode), the menu and the buttons.
(() => {
  const $ = (s) => document.querySelector(s), root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Copy button
  $("#copy").addEventListener("click", async (e) => {
    try { await navigator.clipboard.writeText("shihab2004s@gmail.com"); e.target.textContent = "Email address copied"; }
    catch { e.target.textContent = "Please copy the address above"; }
  });

  // ---------- Menu on phones
  const menu = $(".menu"), links = $("#links"), openMenu = (on) => { links.classList.toggle("open", on); menu.setAttribute("aria-expanded", on); menu.textContent = on ? "Close" : "Menu"; };
  menu.addEventListener("click", () => openMenu(!links.classList.contains("open")));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) openMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") openMenu(false); });

  // ---------- The lamp turns dark mode on and off
  const lamp = $(".lamp"), bar = $('meta[name="theme-color"]'); let desk = null;
  function setMode(dark, now) {
    if (dark) root.dataset.mode = "dark"; else delete root.dataset.mode;
    lamp.setAttribute("aria-pressed", dark); lamp.setAttribute("aria-label", "Dark mode"); lamp.querySelector("span").textContent = dark ? "Light mode" : "Dark mode"; bar.content = dark ? "#16191a" : "#e7eae9"; desk?.night(dark, now);
  }
  lamp.addEventListener("click", () => { const dark = root.dataset.mode !== "dark"; setMode(dark); try { localStorage.setItem("mode", dark ? "dark" : "light"); } catch {} });
  setMode(root.dataset.mode === "dark", true);

  // ---------- The desk
  const stage = $(".stage"), canvas = $("#scene"), hero = $(".hero"), stops = [...document.querySelectorAll(".stop")], ids = ["hero", ...stops.map(s => s.id)], small = matchMedia("(max-width: 860px)");
  const label = (id, text) => { const b = document.getElementById(id)?.querySelector(".play"); if (b) b.textContent = text; };
  const say = (id, text) => { const p = document.getElementById(id)?.querySelector(".say"); if (p && typeof text === "string") p.textContent = text; };
  const stop = (id, grab) => stage.classList.toggle("grab", grab);           // games and the squat use the finger, so the page does not scroll there
  // ---------- Walk with me: arrow keys, click or drag on the picture
  const bubble = $("#bubble"), walkBox = $(".walkbox"), startRow = $(".row.start"), walkButton = $("#walk"), openButton = $("#open"), tell = $("#tell"), touchy = matchMedia("(pointer: coarse)").matches; let bubbleOff = 0, nearNow = null;
  const how = touchy ? "Drag on the picture to walk with me, or tap where I should go." : "Use the arrow keys, or click where I should go. Click a thing and I will show it to you.";
  function speak(text, seconds = 5) { clearTimeout(bubbleOff); bubble.textContent = text; bubble.classList.toggle("on", !!text); desk.talk(!!text); if (text && seconds) bubbleOff = setTimeout(() => speak(""), seconds * 1000); }
  function setWalk(on) { walkBox.hidden = !on; startRow.hidden = on; hero.classList.toggle("walking", on); stage.classList.toggle("grab", on); openButton.hidden = true; nearNow = null; if (on) tell.textContent = how; else speak(""); }
  const near = (id) => { nearNow = id; openButton.hidden = !id; if (id) { openButton.textContent = `Open ${titles[id]}`; tell.textContent = `Next to me: ${titles[id]}. ` + (touchy ? "Tap the button to open it." : "Press Enter to open it."); speak(titles[id], 0); } else { tell.textContent = how; speak(""); } };
  const openNear = () => { if (nearNow) document.getElementById(nearNow).scrollIntoView({ behavior: calm ? "auto" : "smooth", block: small.matches ? "start" : "center" }); };
  const place = (x, y) => { bubble.style.transform = `translate(${Math.round(Math.max(90, Math.min(innerWidth - 90, x)))}px, ${Math.round(Math.max(44, y))}px) translate(-50%, -100%)`; };
  const hello = () => { walkButton.hidden = false; speak("Hi, I am Shihab. Welcome!", 6); };
  desk = window.THREE && window.DESK && window.HANDS && makeDesk(canvas, { ids, calm, label, say, stop, near, place, hello, walk: setWalk, full: location.hash === "#full", left: (w) => small.matches ? 0 : Math.round(w * .43) });
  if (!desk) { root.classList.add("no3d"); return; }
  setMode(root.dataset.mode === "dark", true);

  // Where is the middle of each project on the page? Measured once, and again only if the layout changes.
  let middle = [];
  function measure() {
    const y = scrollY, view = innerHeight, top = small.matches ? 56 + stage.offsetHeight : 60, read = (top + view) / 2;
    middle = [0, ...stops.map(s => { const r = s.getBoundingClientRect(); return r.top + y + r.height / 2 - read; })]; desk.resize(); follow();
  }
  function follow() {
    const y = scrollY; let i = 0; while (i < middle.length - 1 && y >= middle[i + 1]) i++;
    desk.scroll(i >= middle.length - 1 ? middle.length - 1 : i + Math.max(0, (y - middle[i]) / Math.max(1, middle[i + 1] - middle[i])));
  }
  addEventListener("scroll", follow, { passive: true });
  const watch = new ResizeObserver(measure); watch.observe(document.body); watch.observe(stage); document.fonts?.ready.then(measure);
  new IntersectionObserver(([e]) => desk.show(e.isIntersecting)).observe(stage);

  // Buttons under each project
  document.querySelectorAll(".play").forEach(b => { b.hidden = false; const id = b.closest(".stop").id; b.addEventListener("click", () => say(id, desk.play(id, b.dataset.play))); });

  // SMS spam: the team's model runs here in the browser. It loads only when someone needs it.
  const form = $(".try"), sms = $("#sms"); form.hidden = false; let model = null;
  const loadModel = () => model = model || new Promise((done, fail) => { const s = document.createElement("script"); s.src = "js/spam-model.js?v=5"; s.onload = () => { const words = new Map(); window.SPAM.words.trim().split("\n").forEach(l => { const [n, ...list] = l.split(" "), [rare, spam] = n.split(",").map(Number); list.forEach(w => words.set(w, [rare, spam])); }); done({ bias: window.SPAM.bias, words }); }; s.onerror = () => { model = null; fail(); }; document.head.append(s); });
  async function isSpam(text) {
    const { bias, words } = await loadModel(), count = new Map(); for (const w of text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) || []) if (words.has(w)) count.set(w, (count.get(w) || 0) + 1);
    let long = 0, sum = 0; count.forEach((n, w) => { const [rare, spam] = words.get(w), v = n * rare; long += v * v; sum += v * spam; }); return { spam: bias + (long ? sum / Math.sqrt(long) : 0) > 0, known: count.size };
  }
  window.isSpam = isSpam;
  // The notebook also has a rule check for obvious spam. It runs first, as in the notebook.
  function byRule(text) { const m = text.toLowerCase(); if (/(urgent|verify|suspended|account|bank|login)/.test(m) && /(http[s]?:\/\/|www\.|bit\.ly|\.com|\.net)/.test(m)) return true; let n = ["win", "free", "prize", "cash", "offer", "click", "buy", "claim", "reward"].filter(w => m.includes(w)).length; if (m.includes("!")) n++; if (m.includes("$")) n++; if (/\d/.test(m)) n++; if (m.includes("http")) n += 2; return n >= 2; }
  async function send(text) {
    try { const rule = byRule(text), r = await isSpam(text), spam = rule || r.spam; desk.send(spam); const short = text.length > 60 ? text.slice(0, 57) + "..." : text; say("spam", `"${short}" goes to ${spam ? "spam" : "the inbox"}. ` + (rule ? "The rule check for obvious spam found it." : r.known ? "The model decided from the words." : "The model knows none of these words, so it treats the message as normal.")); }
    catch { say("spam", "The model could not load. Check your internet and send it again."); }
  }
  sms.addEventListener("focus", () => loadModel().catch(() => {}), { once: true });
  form.addEventListener("submit", (e) => { e.preventDefault(); const text = sms.value.trim(); if (!text) { say("spam", "Type a message first."); sms.focus(); return; } send(text); sms.select(); });
  const examples = [["See you at the library after class", "Can you send me the lab report tonight", "Mum says dinner is ready"], ["Free entry! Text WIN to claim your cash prize", "Urgent! Your mobile number has won a prize, call now", "Click the link to claim your free ringtone offer"]];

  // Malware study: a file of the visitor, read only in the browser
  const pick = $("#pick"), file = $("#file"); pick.hidden = false; pick.addEventListener("click", () => file.click());
  file.addEventListener("change", async () => { const f = file.files[0]; file.value = ""; if (!f) return; if (!f.size) { say("malware-study", "This file is empty. Choose another one."); return; } say("malware-study", await desk.file(f)); });

  // Pointer: a small turn of the camera, names of the things on the desk, and clicks on them
  walkButton.addEventListener("click", () => { if (desk.walk(true)) { setWalk(true); speak("Let's go!", 2); if (small.matches) scrollTo({ top: 0 }); } });
  $("#sit").addEventListener("click", () => { desk.walk(false); leave(); }); $("#wave").addEventListener("click", () => desk.wave()); openButton.addEventListener("click", openNear);
  function leave() { setWalk(false); const wait = setInterval(() => { if (!desk.person?.up) { clearInterval(wait); desk.seated(); } else if (!walkBox.hidden) clearInterval(wait); }, 200); }
  const name = $("#name"), titles = Object.fromEntries(stops.map(s => [s.id, s.querySelector("h3").textContent.split(":")[0]])); titles["malware-study"] = "Malware study"; titles.bmrev = "BMRev"; let over = null, held = false;
  const spot = (e) => { const r = stage.getBoundingClientRect(); return e.target.closest?.("a, button, input, label, .panel, nav, .plain") || e.clientY < r.top || e.clientY > r.bottom ? null : [e.clientX - r.left, e.clientY - r.top]; };
  addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect(); if (r.bottom < 0) return; const mouse = e.pointerType === "mouse", q = spot(e), home = desk.current === "hero";
    if (mouse && !held) desk.pointer(e.clientX / innerWidth - .5, (e.clientY - r.top) / r.height - .5);
    if (home && mouse) desk.watch(...(q || [])); if (q && !home) { desk.move(...q); if (mouse) desk.follow(...q); } else if (mouse) desk.unfollow(); if (!mouse) return;
    const me = home && q && desk.onPerson(...q), id = home && q && !me ? desk.pick(...q) : null; if (id !== over) { over = id; name.classList.toggle("on", !!id); if (id) name.textContent = titles[id]; }
    root.style.cursor = id || me || (home && q && desk.walking) || (!home && q && desk.over(...q)) ? "pointer" : ""; if (id) name.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 190)}px, ${e.clientY - r.top - 44}px)`;
  }, { passive: true });
  // On a touch screen, drag to walk: the finger is a joystick
  let stick = null, dragged = false;
  addEventListener("pointerdown", (e) => { dragged = false; const q = spot(e); if (q && desk.walking && desk.current === "hero" && e.pointerType !== "mouse") stick = [e.clientX, e.clientY]; });
  addEventListener("pointermove", (e) => { if (!stick) return; const x = e.clientX - stick[0], z = e.clientY - stick[1], r = Math.hypot(x, z); if (r < 12) { if (dragged) desk.steer(0, 0); return; } dragged = true; const k = Math.min(1, r / 60) / r; desk.steer(x * k, z * k); }, { passive: true });
  ["pointerup", "pointercancel", "blur"].forEach(n => addEventListener(n, () => { if (stick) { stick = null; if (dragged) desk.steer(0, 0); } }));
  addEventListener("pointerdown", (e) => { const q = spot(e); if (!q || desk.current === "hero" || e.button) return; const text = desk.down(...q); if (text) { held = true; say(desk.current, text); } });
  ["pointerup", "pointercancel", "blur"].forEach(n => addEventListener(n, () => { if (held) { held = false; desk.up(); } }));
  addEventListener("click", (e) => {
    const q = spot(e); if (!q) return;
    if (desk.current === "hero" && dragged) { dragged = false; return; }
    if (desk.current === "hero" && desk.onPerson(...q)) { desk.wave(); speak(desk.walking ? "Hello!" : "Hello! Press \"Walk with me\" to look around.", 4); return; }
    if (desk.current === "hero" && desk.walking) { const id = desk.pick(...q); if (id) desk.visit(id); else desk.ground(...q); return; }
    if (desk.current === "hero") { const id = desk.pick(...q); if (id) { name.classList.remove("on"); document.getElementById(id).scrollIntoView({ behavior: calm ? "auto" : "smooth", block: small.matches ? "start" : "center" }); } return; }
    desk.touch(...q, (r) => { if (!r) return; if (typeof r === "string") say(desk.current, r); else if (r.file) file.click(); else send(examples[r.example][r.number % 3]); });
  });
  // Arrow keys move the player only after someone started a game. Escape gives them back to the page.
  const typing = (e) => e.target.closest?.("input, textarea") || e.ctrlKey || e.metaKey || e.altKey;
  const ways = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }, heldKeys = new Set(), steerKeys = () => { let x = 0, z = 0; heldKeys.forEach(k => { x += ways[k][0]; z += ways[k][1]; }); const r = Math.hypot(x, z) || 1; desk.steer(x / r, z / r); };
  addEventListener("keydown", (e) => { if (!desk.walking || desk.current !== "hero" || typing(e)) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, onButton = e.target.closest?.("button, a"); if (ways[k]) { e.preventDefault(); if (!heldKeys.has(k)) { heldKeys.add(k); steerKeys(); } } else if (k === "Escape") { desk.walk(false); leave(); } else if (k === "Enter" && !onButton && nearNow) { e.preventDefault(); openNear(); } else if (k === " " && !onButton) { e.preventDefault(); desk.wave(); } });
  addEventListener("keyup", (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (heldKeys.delete(k)) steerKeys(); }); addEventListener("blur", () => { if (heldKeys.size) { heldKeys.clear(); desk.steer(0, 0); } });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { desk.quiet(); return; } if (!typing(e) && desk.key(e.key, true)) e.preventDefault(); });
  addEventListener("keyup", (e) => { desk.key(e.key, false); });

  measure();
  desk.start().then(() => { stage.classList.add("ready"); follow(); }).catch((err) => { console.error(err); root.classList.add("no3d"); });
  window.desk = desk;
})();
