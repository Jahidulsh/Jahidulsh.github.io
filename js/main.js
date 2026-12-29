// Runs the page: the 3D scenes, scrolling, the squat drawing and the copy button.
(async () => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);

  // ---------- Copy button
  $("#copy").addEventListener("click", async (e) => {
    try { await navigator.clipboard.writeText("shihab2004s@gmail.com"); e.target.textContent = "Email address copied"; }
    catch { e.target.textContent = "Please copy the address above"; }
  });

  // ---------- BMRev drawing
  {
    const cv = $("#pose"), x = cv.getContext("2d");
    let on = false;
    const draw = (time) => {
      const w = cv.clientWidth, h = w / 1.2, d = Math.min(devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(w * d)) { cv.width = w * d; cv.height = h * d; }
      x.setTransform(w / 600 * d, 0, 0, w / 600 * d, 0, 0); x.clearRect(0, 0, 600, 500);
      const k = calm ? .8 : (1 - Math.cos(time / 1500)) / 2;              // 0 = standing, 1 = deep squat
      const L = 108, rad = Math.PI / 180, shin = 30 * k * rad, thigh = 82 * k * rad, back = 38 * k * rad, arm = (12 + 78 * k) * rad;
      const ankle = [285, 440], knee = [ankle[0] + Math.sin(shin) * L, ankle[1] - Math.cos(shin) * L];
      const hip = [knee[0] - Math.sin(thigh) * L, knee[1] - Math.cos(thigh) * L];
      const neck = [hip[0] + Math.sin(back) * 128, hip[1] - Math.cos(back) * 128];
      const elbow = [neck[0] + Math.sin(arm) * 62, neck[1] + Math.cos(arm) * 62 + 6], wrist = [elbow[0] + Math.sin(arm + .15) * 58, elbow[1] + Math.cos(arm + .15) * 58];
      const head = [neck[0] + Math.sin(back * .5) * 46, neck[1] - Math.cos(back * .5) * 46], toe = [ankle[0] + 48, ankle[1] + 14], heel = [ankle[0] - 14, ankle[1] + 14];
      const path = (pts, width, color) => { x.strokeStyle = color; x.lineWidth = width; x.lineCap = x.lineJoin = "round"; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); };
      path([[110, 468], [500, 468]], 2, "rgba(255,243,214,.5)");
      const skin = "rgba(255,243,214,.17)";
      path([hip, neck], 62, skin); path([hip, knee, ankle], 44, skin); path([heel, toe], 24, skin); path([neck, elbow, wrist], 28, skin);
      x.fillStyle = skin; x.beginPath(); x.arc(...head, 34, 0, 7); x.fill();
      path([head, neck, hip, knee, ankle, heel, toe, ankle], 3.5, "#ffcf66"); path([neck, elbow, wrist], 3.5, "#ffcf66");
      const face = [[8, -6], [18, -8], [26, 2], [18, 14], [-14, -2]].map(f => [head[0] + f[0], head[1] + f[1]]);
      const hand = [[8, 8], [12, 0], [5, 12]].map(f => [wrist[0] + f[0], wrist[1] + f[1]]);
      x.fillStyle = "#fff6e0";
      [neck, hip, knee, ankle, heel, toe, elbow, wrist, ...face, ...hand].forEach(p => { x.beginPath(); x.arc(...p, 5.5, 0, 7); x.fill(); });
      const a1 = Math.atan2(hip[1] - knee[1], hip[0] - knee[0]), a2 = Math.atan2(ankle[1] - knee[1], ankle[0] - knee[0]);
      let deg = Math.abs(a1 - a2) / rad; if (deg > 180) deg = 360 - deg;
      x.strokeStyle = "#fff"; x.lineWidth = 5; x.beginPath(); x.arc(...knee, 36, a2, a1 < a2 ? a1 + Math.PI * 2 : a1); x.stroke();
      x.fillStyle = "#fff"; x.font = "700 34px Anek, sans-serif"; x.fillText(Math.round(deg) + "°", 440, 330);
      x.font = "500 20px Anek, sans-serif"; x.fillText("Knee angle", 440, 356);
      if (on && !calm) requestAnimationFrame(draw);
    };
    const watch = new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(draw); });
    watch.observe(cv); draw(0); addEventListener("resize", () => draw(performance.now()));
  }

  // ---------- 3D: a shop (first and last screen) and a turning table (projects)
  const canvas = $("#scene");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch { document.body.classList.add("no3d"); return; }              // no 3D on this device: the text and photo still work
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;   // shadows are drawn once
  await Promise.race([Promise.all([document.fonts.load("800 100px AnekSign", "সিহাব"), document.fonts.load("750 100px Anek", "Shihab")]).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);

  const camera = new THREE.PerspectiveCamera(35, 1, .5, 60), light = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); return l; };
  camera.position.z = 14;
  let env;
  {
    const room = new THREE.Scene(), cube = new THREE.BoxGeometry(1, 1, 1);
    const panel = (color, power, p, s) => { const m = new THREE.Mesh(cube, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) })); m.position.set(...p); m.scale.set(...s); room.add(m); };
    room.background = new THREE.Color(0x0d2421);
    panel(0xffe6c4, 8, [0, 8, 2], [7, .2, 4]); panel(0xffc890, 4.5, [-8, 1, 4], [.2, 5, 4]); panel(0x8fe0d4, 3.6, [8, 0, 2], [.2, 6, 4]); panel(0xffe2b4, 2.2, [0, 2, 9], [5, 3, .2]);
    const pm = new THREE.PMREMGenerator(renderer); env = pm.fromScene(room, .035).texture; pm.dispose();
  }
  const articles = [...document.querySelectorAll(".project")], ids = articles.map(a => a.id), names = $("#tags");
  const hero = $(".hero"), projects = $("#projects"), contact = $("#contact");

  let waiting = -1;                                                    // a jar that opens when the table has turned to it

  // Scene 1: the shop
  const shopScene = new THREE.Scene(), shop = makeShop(ids), g = shop.group; shopScene.environment = env; shopScene.add(g);
  const sun = light(0xffe6c6, 1.75, -4, 9, 11); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); sun.target.position.set(0, 2, 0);
  Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 5, bottom: -5, near: 1, far: 26 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .035; sun.shadow.radius = 4;
  g.add(sun, sun.target, light(0x74cfc3, .8, 8, 4, -4));
  const tags = articles.map((el) => { const a = document.createElement("a"); a.href = "#" + el.id; a.textContent = el.dataset.short; a.addEventListener("click", () => { waiting = ids.indexOf(el.id); }); names.append(a); return { a, home: shop.jars[el.id].home }; });

  // Scene 2: the table. Its jars are made one by one after the first screen is ready.
  const tableScene = new THREE.Scene(), table = makeTable(ids), T = table.group; tableScene.environment = env; tableScene.add(T, light(0xffe6c6, 1.9, -5, 8, 9), light(0x74cfc3, .9, 8, 3, -3));
  // The stage above the table, where the project scene plays
  const stage = new THREE.Group(), built = {}; stage.visible = false; tableScene.add(stage);
  const veil = new THREE.Sprite(new THREE.SpriteMaterial({ map: paint(256, 256, (x) => { const q = x.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, "rgba(9,34,31,.97)"); q.addColorStop(.62, "rgba(9,34,31,.93)"); q.addColorStop(1, "rgba(9,34,31,0)"); x.fillStyle = q; x.fillRect(0, 0, 256, 256); }), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); veil.renderOrder = 1; veil.visible = false; tableScene.add(veil);
  const say = $("#caption"), buttons = articles.map((el, i) => { const b = el.querySelector(".open-jar"); b.hidden = false; b.addEventListener("click", () => toggle(i)); return b; });
  let open = -1, soften = 0, lift = 0, played = 0, current = 0;
  function toggle(i, ready) {
    if (open === i) { shut(); return; }
    const away = small && !ready && Math.abs(articles[i].getBoundingClientRect().top) > H * .18;      // on a phone the scene is above the text
    if (away || i !== current || Math.abs(turn - i) > .12) { waiting = i; articles[i].scrollIntoView({ behavior: calm ? "auto" : "smooth" }); return; }
    shut(); if (!table.jars[i].jar) { waiting = i; return; }
    const id = ids[i]; if (!built[id]) { built[id] = { demo: demos[id](), burst: makeBurst(id) }; stage.add(built[id].demo.group, built[id].burst.mesh); }
    for (const k in built) built[k].demo.group.visible = built[k].burst.mesh.visible = k === id;
    built[id].demo.reset?.(); open = i; played = 0; lift = 0; waiting = -1; if (dpr < 1) { soften = dpr; dpr = 1; layout(); } slow = 0; say.textContent = articles[i].dataset.say; buttons[i].textContent = "Close the jar"; buttons[i].setAttribute("aria-expanded", "true");
  }
  function shut() { if (open < 0) return; busy = last; buttons[open].textContent = "Open the jar"; buttons[open].setAttribute("aria-expanded", "false"); open = -1; say.classList.remove("on"); if (soften) { dpr = soften; soften = 0; layout(); } }

  let W = 0, H = 0, small = false, wide = 1, dpr = 1; const view = 2 * 14 * Math.tan(17.5 * Math.PI / 180);
  const layout = () => {
    W = innerWidth; H = document.documentElement.clientHeight; small = W <= 820; dpr = dpr || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5) * dpr); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); wide = view * camera.aspect;
    const s = small ? Math.min(.98, wide / 7.5) : Math.min(1.16, wide / 13.9);
    g.scale.setScalar(s); g.userData.s = s; g.userData.top = view * .5 - 5.75 * s - .75; g.userData.low = small ? -view * .5 + (H > 700 ? .5 : .05) : -2.98 * s;
    g.position.set(small ? 0 : wide * .5 - 4.25 * s, g.userData.low, 0);
    const k = small ? Math.min(.92, wide / 5.4) : Math.min(1.5, wide / 12);
    T.scale.setScalar(k); T.userData.k = k; T.position.set(small ? 0 : wide * .228, small ? view * .13 : -1.5, 0); T.userData.y = T.position.y; T.rotation.x = T.userData.tilt = small ? .3 : .24;
    { const S = stage.userData, near = 11.4 / 14; S.z = 2.6; S.x = T.position.x * near; S.s = small ? Math.min(.8, wide * near / 5.7, H * .0007) : Math.min(1, wide * near / 12.6); S.y = small ? view * near * (.5 - 122 / H) - 1.42 * S.s : 1.02; S.from = small ? .2 : -1.6; say.style.left = small ? "" : ((S.x / (wide * near) + .5) * W).toFixed(0) + "px"; }
    names.style.display = small ? "none" : ""; seen = "";
  };
  let seen = ""; layout(); let wait; addEventListener("resize", () => { clearTimeout(wait); wait = setTimeout(layout, 80); });

  const mix = (a, b, t) => a + (b - a) * t, soft = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }, point = new THREE.Vector3(), white = new THREE.Color(0xffdf9a), dark = new THREE.Color(0x8a5a22);
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mouse.x = e.clientX / W - .5; mouse.y = e.clientY / H - .5; }
    const S = stage.userData, x = (e.clientX / W - .5) * wide * 11.4 / 14 - S.x; if (open >= 0 && (Math.abs(x) < 2.6 * S.s)) { play.world = x; play.time = performance.now(); }
    if (e.pointerType === "mouse") canvas.parentNode.style.cursor = overJar(e) >= 0 ? "pointer" : ""; }, { passive: true });

  function drawShop(clock, last) {
    const u = g.userData; g.position.y = small && last ? u.top : u.low;
    g.rotation.set(.02 + mouse.sy * .035, (small ? -.1 : -.2) + mouse.sx * .14, 0);
    shop.mill.userData.tick(clock); shop.man.userData.tick(clock, last ? 1 : soft(1.6 - Math.abs(clock - 2.4)), mouse.sx, mouse.sy);
    shop.beam.rotation.z = Math.sin(clock * .9) * .07; shop.pans.forEach(p => p.rotation.z = -shop.beam.rotation.z);
    const step = Math.floor(clock * 2.4); if (step !== u.step) { u.step = step; for (let i = 0; i < shop.bulbs.count; i++) shop.bulbs.setColorAt(i, (step + i) % 3 ? white : dark); shop.bulbs.instanceColor.needsUpdate = true; }
    for (const c of shop.cables) c.curve.getPoint((clock * c.speed + c.off) % 1, c.pulse[0].position);
    if (!small) {
      const key = [g.rotation.x.toFixed(4), g.rotation.y.toFixed(4), W, H].join();
      if (key !== seen) { seen = key; g.updateMatrixWorld(); tags.forEach(t => { point.set(t.home.x, t.home.y - .13, t.home.z + .27).applyMatrix4(g.matrixWorld).project(camera); t.a.style.transform = `translate(${((point.x + 1) / 2 * W).toFixed(1)}px,${((1 - point.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)`; }); }
    }
    renderer.render(shopScene, camera);
  }

  let turn = 0, started = false, shownJar = 0; const play = { at: 0, world: 0, time: -1e9, play: false };
  function drawTable(clock, dt) {
    // Which project is on the screen? Rest on each one, then turn to the next.
    const top = projects.getBoundingClientRect().top; let at = 0;
    articles.forEach((el, i) => { const r = el.getBoundingClientRect(), mid = small ? H * .75 : H * .5, k = (mid - r.top) / r.height; if (k >= 0) at = i + Math.min(1, k); });
    at = Math.min(ids.length - 1, Math.max(0, at - .5)); const whole = Math.floor(at), goal = whole + soft((at - whole - .22) / .56);
    turn = started && !calm ? mix(turn, goal, 1 - Math.exp(-dt * 9)) : goal; started = true;
    const step = Math.PI * 2 / ids.length; T.rotation.y = 0; T.rotation.order = "XYZ"; spin.rotation.y = -turn * step + mouse.sx * .1 + Math.sin(clock * .5) * .02;
    table.jars.forEach((j, i) => {
      if (!j.jar) return; let d = Math.abs(i - turn); d = Math.min(d, ids.length - d); const near = soft(1 - d);
      const s = 1.55 + near * .5; j.jar.scale.setScalar(s); j.jar.position.y = .02 + near * .05; j.jar.rotation.y = near * ((small ? 0 : -.22) + Math.sin(clock * .6) * .12);
      j.jar.userData.grains && (j.jar.userData.grains.visible = d < 1.9);
      j.plug.position.y = j.end.y + near * .44; j.plug.visible = true;
    });
    // Open jar: the table goes down, the lid opens and the scene grows out of the jar
    current = Math.round(goal); if (open >= 0 && Math.abs(goal - open) > .3) shut();
    if (waiting >= 0 && open < 0 && Math.abs(turn - waiting) < .06 && Math.abs(goal - waiting) < .06) toggle(waiting, true);
    const live = open >= 0; lift = calm ? +live : mix(lift, live ? 1 : 0, 1 - Math.exp(-dt * (live ? 4.5 : 9))); if (live && lift > .995) lift = 1; if (!live && lift < .005) lift = 0;
    T.position.y = T.userData.y - lift * (small ? 1.02 : 1.62); T.scale.setScalar(T.userData.k * (small ? 1 - .13 * lift : 1)); T.rotation.x = mix(T.userData.tilt, small ? .2 : .13, lift); stage.visible = veil.visible = lift > 0;
    table.jars.forEach((j, i) => { const cap = j.jar && j.jar.userData.cap; if (!cap) return; const k = i === open || (open < 0 && i === shownJar) ? soft(lift * 1.5) : 0; cap.rotation.x = -1.7 * k; cap.position.y = .67 + .25 * k; cap.scale.setScalar(Math.max(.001, 1 - k * k)); });      // the lid lifts off and is put away
    // Clear the table: cables go back into the switch, the switch sinks, and only the open jar and its two neighbours stay
    const tidy = soft(lift * 1.35), rest1 = 1 - tidy; table.hub.scale.y = Math.max(.001, rest1); table.hub.visible = rest1 > .01;
    table.jars.forEach((j, i) => { const n = j.wire.geometry.index.count; j.wire.visible = rest1 > .02; j.wire.geometry.setDrawRange(0, Math.floor(n * rest1 / 42) * 42); j.plug.visible = lift < .04; let d = Math.abs(i - turn); d = Math.min(d, ids.length - d); const keep = d < 1.45 ? 1 : rest1; j.holder.visible = keep > .02; j.holder.scale.setScalar(Math.max(.001, keep)); });
    table.pulses.forEach(p => p.dot.visible = lift < .04);
    if (live) shownJar = open;
    if (lift > 0) {
      const it = built[ids[shownJar]], k = soft((lift - .12) / .8), S = stage.userData; if (live) played += dt; busy = last;
      stage.position.set(S.x, mix(S.from, S.y, k), S.z); stage.scale.setScalar(Math.max(.001, S.s * k)); stage.rotation.set(.05 + mouse.sy * .12, (small ? -.08 : -.16) + mouse.sx * .3, 0);
      veil.material.opacity = k; veil.position.set(S.x, S.y, S.z - 1.5); veil.scale.set(S.s * 8, S.s * 6, 1);
      play.at = play.world / S.s; play.play = performance.now() - play.time < 2500; it.demo.tick(calm ? it.demo.still : Math.max(0, played - .45), calm && !play.play ? 0 : dt, play); it.burst.tick(calm ? 9 : played); say.classList.toggle("on", live && k > .8 && (calm || played > 1.5));
    }
    table.pulses.forEach((p, i) => p.curve.getPoint((clock * .35 + i * .29) % 1, p.dot.position));
    table.leds.forEach((l, i) => l.visible = lift < .04 && Math.sin(clock * 7 + i * 2.1) > -.4);
    renderer.render(tableScene, camera);
  }
  const spin = new THREE.Group(); while (T.children.length) spin.add(T.children[0]); T.add(spin);

  // Quality control: if the device is slow, draw fewer pixels
  let slow = 0, count = 0, last = 0, clock = 0, shown = false, rest = false, moved = "", busy = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = t; return; }
    const gap = t - last; last = t; const dt = Math.min(.05, gap / 1000 || 0); if (!calm) clock += dt;
    const inHero = hero.getBoundingClientRect().bottom > 0, p = projects.getBoundingClientRect(), inTable = p.top < H && p.bottom > 0, inEnd = contact.getBoundingClientRect().top < H;
    names.style.visibility = (inHero || inEnd) && shown ? "visible" : "hidden";
    if (!inHero && !inTable && !inEnd) return;                        // a plain section covers the 3D: rest
    if (gap < 1000) { slow += gap > 24 ? 1 : -.5; slow = Math.max(0, slow); if (++count > 40 && slow > 30) { slow = 0; if (dpr > .85) { dpr *= .82; layout(); } else if (open < 0) rest = true; } }
    const now = scrollY + "|" + mouse.x + mouse.y; if (now !== moved) { moved = now; busy = t; }
    if (rest && shown && open < 0 && waiting < 0 && t - busy > 900) return;                       // very slow device: draw only while something moves
    const ease = 1 - Math.exp(-dt * 6); mouse.sx = mix(mouse.sx, mouse.x, ease); mouse.sy = mix(mouse.sy, mouse.y, ease);
    if (inTable && !inHero && (p.bottom > H * .5 || !inEnd)) drawTable(clock, dt); else drawShop(clock, inEnd && !inHero);
    if (!shown) { shown = true; canvas.classList.add("ready"); later(0); }
  }
  // Fill the table while the visitor reads the first screen, one jar at a time so nothing freezes
  function later(i) {
    if (i >= ids.length) { renderer.compile(tableScene, camera); return; }
    setTimeout(() => { const j = table.jars[i]; j.jar = makeJar(j.id); j.holder.add(j.jar); later(i + 1); }, i ? 60 : 500);
  }
  renderer.shadowMap.needsUpdate = true; requestAnimationFrame(frame);

  // On a phone, a finger on the game board moves the paddle instead of the page
  addEventListener("touchmove", (e) => {
    if (open < 0 || ids[open] !== "game-hive" || !small || e.touches.length > 1) return; const q = e.touches[0]; if (q.clientY < 64 || q.clientY > H * .42) return;
    e.preventDefault(); play.world = (q.clientX / W - .5) * wide * 11.4 / 14 - stage.userData.x; play.time = performance.now();
  }, { passive: false });

  // Click or tap a jar, on the shelf or on the table
  const ray = new THREE.Raycaster(), spot = new THREE.Vector2();
  function overJar(e) {
    if (!shown || e.target.closest?.("a, button, .text, nav")) return -1;
    const inHero = scrollY < H * .5, p = projects.getBoundingClientRect(); if (!inHero && !(p.top < e.clientY && p.bottom > e.clientY)) return -1;
    spot.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(spot, camera);
    if (inHero) return ids.findIndex(id => ray.intersectObject(shop.jars[id].jar, true).length);
    const hit = ray.intersectObjects(table.hits, false)[0]; return hit ? hit.object.userData.i : -1;
  }
  addEventListener("click", (e) => { const i = overJar(e); if (i >= 0) { waiting = -1; toggle(i); } });
  addEventListener("wheel", () => { waiting = -1; }, { passive: true }); addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
})();
