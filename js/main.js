// Runs the page: the 3D shop, the scroll movement, the squat drawing and the copy button.
(async () => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);

  // ---------- Copy button
  $("#copy").addEventListener("click", async (e) => {
    try { await navigator.clipboard.writeText("shihab2004s@gmail.com"); e.target.textContent = "Email address copied"; }
    catch { e.target.textContent = "Please copy the address above"; }
  });

  // ---------- BMRev drawing: a figure doing a squat, with its knee angle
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
      path([head, neck, hip, knee, ankle, heel, toe, ankle], 3.5, "#ffcf5c"); path([neck, elbow, wrist], 3.5, "#ffcf5c");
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

  // ---------- 3D scene
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: $("#scene"), antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch { document.body.classList.add("no3d"); return; }              // no 3D on this device: show the photo
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .92;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  await Promise.race([Promise.all([document.fonts.load("800 100px AnekSign", "শিহাব"), document.fonts.load("750 100px Anek", "Shihab")]).catch(() => {}), new Promise(r => setTimeout(r, 4000))]);

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .1, 60);
  camera.position.z = 14;

  // Soft panels of light that reflect in glass, brass and steel
  {
    const room = new THREE.Scene(), cube = new THREE.BoxGeometry(1, 1, 1);
    const panel = (color, power, p, s) => { const m = new THREE.Mesh(cube, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) })); m.position.set(...p); m.scale.set(...s); room.add(m); };
    room.background = new THREE.Color(0x0a1f1d);
    panel(0xffe2b8, 8, [0, 8, 2], [7, .2, 4]); panel(0xffa860, 5, [-8, 1, 4], [.2, 5, 4]); panel(0x79d8cf, 4, [8, 0, 2], [.2, 6, 4]); panel(0xffd9a0, 2.4, [0, 2, 9], [5, 3, .2]);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, .035).texture; pm.dispose();
  }
  const small0 = innerWidth <= 820;
  const sun = new THREE.DirectionalLight(0xffe3bd, 2.0); sun.castShadow = true; sun.shadow.mapSize.setScalar(small0 ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 32 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5;
  const rim = new THREE.DirectionalLight(0x63cfc3, .9); rim.position.set(8, 4, -4);
  const stage = new THREE.PointLight(0xffe6c4, 0, 9, 1.4); scene.add(sun, sun.target, rim, stage);

  const articles = [...document.querySelectorAll(".project")], shop = makeShop(articles.map(a => a.id)), g = shop.group;
  scene.add(g);
  const names = $("#tags"), jars = articles.map((el) => {
    const { jar, home } = shop.jars[el.id]; scene.add(jar);
    const tag = document.createElement("a"); tag.href = "#" + el.id; tag.textContent = el.dataset.short; names.append(tag);
    return { el, jar, home, tag, w: 0 };
  });

  let W = 0, H = 0, small = false, view = 1;
  const resize = () => {
    W = innerWidth; H = document.documentElement.clientHeight; small = W <= 820;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75)); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix(); view = 2 * 14 * Math.tan(17.5 * Math.PI / 180);
  };
  addEventListener("resize", resize); resize();

  const mix = (a, b, t) => a + (b - a) * t, soft = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const now = { x: 0, y: 0, z: 0, s: 1, turn: -.16, first: true }, mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mouse.x = e.clientX / W - .5; mouse.y = e.clientY / H - .5; } });
  const point = new THREE.Vector3(), hero = $(".hero"), contact = $("#contact"), research = $("#research"), skills = $("#skills");
  let last = 0, clock = 0, count = 0;

  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!calm) clock += dt;

    // Where are we on the page?
    if (research.getBoundingClientRect().top < 0 && skills.getBoundingClientRect().bottom > H) { names.style.display = "none"; return; }   // scene fully covered
    names.style.display = "";
    const out = soft(1 - (hero.getBoundingClientRect().bottom - H * .35) / (H * .6)), end = soft(1.15 - contact.getBoundingClientRect().top / H);
    const wide = view * camera.aspect, ease = now.first ? 1 : 1 - Math.exp(-dt * 5); now.first = false;
    mouse.sx = mix(mouse.sx, mouse.x, ease); mouse.sy = mix(mouse.sy, mouse.y, ease);

    const s = small ? Math.min(.98, wide / 7.5) : Math.min(1.16, wide / 13.9);
    const home = small ? { x: 0, y: -view * .5 + (H > 700 ? .5 : .05), z: 0, s, turn: -.1 } : { x: wide * .5 - 4.25 * s, y: -2.98 * s, z: 0, s, turn: -.2 };
    const away = small ? { x: 0, y: .4, z: -7, s: .95, turn: .12 } : { x: wide * .27, y: -4.1, z: -7.5, s: 1.45, turn: -.34 };
    const finish = small ? { ...home, y: view * .5 - 5.75 * s - .75 } : home;
    for (const k of ["x", "y", "z", "s", "turn"]) now[k] = mix(now[k], mix(mix(home[k], away[k], out), finish[k], end), ease);
    g.position.set(now.x, now.y, now.z); g.scale.setScalar(now.s); g.rotation.y = now.turn + mouse.sx * .16; g.rotation.x = mouse.sy * .04 + .02; g.updateMatrixWorld();
    const far = out * (1 - end), dim = 1 - far * .62;
    sun.intensity = 1.75 * dim; rim.intensity = .9 * dim + far * .5; sun.position.set(now.x - 4, now.y + 9, now.z + 11); sun.target.position.set(now.x, now.y + 2, now.z);
    shop.lamps.forEach((l, i) => { l.userData.light.intensity = 7 * now.s * dim; l.rotation.z = Math.sin(clock * .8 + i * 2) * .035; });
    shop.mill.userData.tick(clock); shop.man.userData.tick(clock, end, mouse.sx, mouse.sy);
    shop.beam.rotation.z = Math.sin(clock * .9) * .07; shop.pans.forEach(p => p.rotation.z = -shop.beam.rotation.z);
    shop.bulbs.forEach((b, i) => b.material.color.setHex((Math.floor(clock * 2.4) + i) % 3 ? 0xffdf9a : 0x9a5a1e));
    for (const c of shop.cables) for (const p of c.pulse) {
      const u = (clock * c.speed + c.off + p.userData.k * .5) % 1; c.curve.getPoint(u, p.position); if (u < .06 || u > .94) c.led.material.color.setHex(0xffd23a); else if (p.userData.k) c.led.material.color.setHex(0x7dffb0);
    }

    // Jars: on the shelf, or in front when their project is on the screen
    let most = 0;
    for (const p of jars) {
      const r = p.el.getBoundingClientRect(), d = small ? (r.top - H * .02) / (H * .62) : (r.top + r.height / 2 - H / 2) / (H * .72);
      p.w = mix(p.w, soft(1.25 * (1 - Math.abs(d))), calm ? 1 : 1 - Math.exp(-dt * 7)); most = Math.max(most, p.w);
      point.copy(p.home).applyMatrix4(g.matrixWorld);
      const big = small ? Math.min(2.9, wide * .66) : Math.min(4.7, wide * .32);
      const sx = small ? 0 : wide * .24, sy = small ? view * .2 - big * .42 : -big * .42;
      const lift = Math.sin(p.w * Math.PI) * .5;
      p.jar.position.set(mix(point.x, sx, p.w), mix(point.y, sy, p.w) + lift + (small ? 0 : -d * 1.1 * p.w), mix(point.z, 2, p.w));
      p.jar.scale.setScalar(mix(now.s, big, p.w));
      p.jar.rotation.set(p.w * .13 + mouse.sy * p.w * .2, mix(g.rotation.y, (small ? 0 : -.32) + Math.sin(clock * .45) * .3 + mouse.sx * .5, p.w), -p.w * .05);
      p.jar.userData.led.material.color.setHex(Math.sin(clock * 9 + p.home.x * 4) > .2 ? 0x7dffb0 : 0x1f6b48);

      const show = Math.max(1 - out * 2.2, end * 2 - 1);
      if (show > 0 && !small) {
        point.set(p.home.x, p.home.y - .13, p.home.z + .27).applyMatrix4(g.matrixWorld).project(camera);
        p.tag.style.transform = `translate(${(point.x + 1) / 2 * W}px,${(1 - point.y) / 2 * H}px) translate(-50%,-50%)`; p.tag.style.opacity = show; p.tag.style.visibility = "visible";
      } else p.tag.style.visibility = "hidden";
    }
    stage.position.set((small ? 0 : wide * .24) - 2.4, 1.6, 6); stage.intensity = most * 26;
    if (count++ < 4 || count % 3 === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  // Click or tap a jar in the 3D scene
  const ray = new THREE.Raycaster(), at = new THREE.Vector2();
  const hit = (e) => { if (e.target.closest("a, button") || scrollY > H * .5) return null; at.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(at, camera); return jars.find(p => ray.intersectObject(p.jar, true).length); };
  addEventListener("click", (e) => { const p = hit(e); if (p) p.el.scrollIntoView({ behavior: calm ? "auto" : "smooth" }); });
})();
