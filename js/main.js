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
  desk = window.THREE && window.DESK && makeDesk(canvas, { ids, calm, label, full: location.hash === "#full", left: (w) => small.matches ? 0 : Math.round(w * .43) });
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

  // Buttons play the small animation again
  stops.forEach(s => { const b = s.querySelector(".play"); if (!b) return; b.hidden = false; b.addEventListener("click", () => { const text = desk.play(s.id); if (typeof text === "string") b.textContent = text; }); });

  // Pointer: a small turn of the camera, the game, and names of the things on the desk
  const name = $("#name"), titles = Object.fromEntries(stops.map(s => [s.id, s.querySelector("h3").textContent.split(":")[0]])); titles["malware-study"] = "Research"; let over = null;
  function find(e) { const r = stage.getBoundingClientRect(); return e.target.closest("a, button, .panel, nav, .plain") || e.clientY < r.top || e.clientY > r.bottom ? null : desk.pick(e.clientX - r.left, e.clientY - r.top); }
  addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect(); if (r.bottom < 0) return;
    if (e.pointerType === "mouse" || stage.contains(e.target)) desk.pointer(e.pointerType === "mouse" ? e.clientX / innerWidth - .5 : e.clientX / innerWidth - .5, e.pointerType === "mouse" ? (e.clientY - r.top) / r.height - .5 : 0);
    if (e.pointerType !== "mouse") return;
    const id = desk.current === "hero" ? find(e) : null; if (id !== over) { over = id; name.classList.toggle("on", !!id); if (id) name.textContent = titles[id]; root.style.cursor = id ? "pointer" : ""; }
    if (id) name.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 190)}px, ${e.clientY - r.top - 44}px)`;
  }, { passive: true });
  addEventListener("click", (e) => { if (desk.current !== "hero") return; const id = find(e); if (id) { name.classList.remove("on"); document.getElementById(id).scrollIntoView({ behavior: calm ? "auto" : "smooth", block: small.matches ? "start" : "center" }); } });
  // On a phone a finger on the console moves the paddle instead of the page
  stage.addEventListener("touchmove", (e) => { if (desk.current === "game-hive" && e.cancelable) e.preventDefault(); }, { passive: false });

  measure();
  desk.start().then(() => { stage.classList.add("ready"); follow(); }).catch((err) => { console.error(err); root.classList.add("no3d"); });
  window.desk = desk;
})();
