// The 3D desk: loads the model, moves the camera and plays one small animation for each project.
// The light and shadows are already painted into pictures, so the page only has to show them.
// That is why it stays smooth on phones.

function makeDesk(canvas, options) {
  const T = THREE, D = window.DESK, calm = options.calm;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch { return null; }
  renderer.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, 1, 160);
  const bytes = (b64) => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  const mix = (a, b, t) => a + (b - a) * t, clamp = (t) => Math.min(1, Math.max(0, t)), soft = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const span = (t, a, b) => soft((t - a) / (b - a));                      // 0 before second a, 1 after second b

  // ---------- Places on the desk (Blender uses z as up, three.js uses y)
  const turnAxes = new T.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1);
  const place = (name, dx = 0, dy = 0, dz = 0) => {
    const a = D.anchors[name], g = new T.Group(), m = new T.Matrix4().set(...a.m.flat());
    m.premultiply(turnAxes).multiply(new T.Matrix4().makeTranslation(dx, dy, dz)); g.applyMatrix4(m); scene.add(g); return g;
  };
  const up = (p) => new T.Vector3(p[0], p[2], -p[1]);

  // ---------- The desk itself: two objects
  const shared = { uMode: { value: 0 }, uMax: { value: new T.Vector2(D.max.day, D.max.night) } };
  const vertex = `attribute vec4 paint; attribute vec2 uv1; varying vec4 vPaint; varying vec2 vUv, vLight; varying vec3 vN, vV;
    void main(){ vPaint = paint; vUv = uv; vLight = uv1; vN = normal; vec4 w = modelMatrix * vec4(position, 1.); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const look = `uniform float uMode;
    vec3 film(vec3 c){ c = max(c, 0.); float peak = max(c.r, max(c.g, c.b)); if (peak > .72) { float d = .28; float n = 1. - d * d / (peak + d - .72); c *= n / peak; c = mix(vec3(n), c, 1. / (.16 * (peak - n) + 1.)); } return c; }
    vec3 screen(vec3 c){ return mix(1.055 * pow(c, vec3(1. / 2.4)) - .055, c * 12.92, vec3(lessThanEqual(c, vec3(.0031308)))); }
    float grain(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }`;
  const fragment = `precision highp float; ${look} uniform sampler2D uPrint, uDay, uNight; uniform vec2 uMax; varying vec4 vPaint; varying vec2 vUv, vLight; varying vec3 vN, vV;
    void main(){
      vec3 base = vPaint.rgb * vPaint.rgb * texture2D(uPrint, vUv).rgb, day = vec3(0.), night = vec3(0.);
      if (uMode < 1.) { vec3 a = texture2D(uDay, vLight).rgb; day = base * a * a * uMax.x * .86; }                     // read only the light that is on
      if (uMode > 0.) { vec3 b = texture2D(uNight, vLight).rgb; night = base * pow(b, vec3(1.75)) * uMax.y * 2.1; }
      if (vPaint.a > .1) {                                                                                             // only smooth things reflect
        float shine = vPaint.a * vPaint.a; vec3 n = normalize(vN), v = normalize(vV), r = reflect(-v, n); float f = .05 + .95 * pow(1. - clamp(dot(n, v), 0., 1.), 5.), box = smoothstep(.0, .12, r.y - .25) * smoothstep(.0, .2, .75 - abs(r.x + .35));
        day += shine * f * mix(vec3(.5, .55, .58), vec3(2.2, 2.25, 2.3), box); night += shine * f * mix(vec3(.05, .055, .07), vec3(.9, .55, .28), box * .8);
      }
      gl_FragColor = vec4(screen(film(mix(day, night, uMode))) + grain(gl_FragCoord.xy) / 255., 1.);
    }`;
  async function picture(name, srgb) {
    const im = new Image(); im.src = "data:image/webp;base64," + D.img[name]; await im.decode();
    const t = new T.Texture(im); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = srgb ? Math.min(4, renderer.capabilities.getMaxAnisotropy()) : 1; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t;
  }
  async function load() {
    const data = bytes(D.bin).buffer, kinds = { "<i2": Int16Array, "<u2": Uint16Array, "<u4": Uint32Array, "|i1": Int8Array, "|u1": Uint8Array };
    const [print, wood, sd, sn, td, tn] = await Promise.all([picture("print", true), picture("wood", true), picture("stuff_day"), picture("stuff_night"), picture("top_day"), picture("top_night")]);
    for (const [name, tex, d, n] of [["stuff", print, sd, sn], ["top", wood, td, tn]]) {
      const g = new T.BufferGeometry(), part = D.parts[name], read = (k) => new kinds[part[k][2]](data, part[k][0], part[k][1]);
      // The model stores the picture position from the bottom, and the pictures start at the top
      const flip = (a) => { for (let i = 1; i < a.length; i += 2) a[i] = 65535 - a[i]; return a; };
      g.setAttribute("position", new T.BufferAttribute(read("position"), 3, true)); g.setAttribute("normal", new T.BufferAttribute(read("normal"), 3, true)); g.setAttribute("paint", new T.BufferAttribute(read("color"), 4, true));
      g.setAttribute("uv", new T.BufferAttribute(flip(read("uv")), 2, true)); g.setAttribute("uv1", new T.BufferAttribute(flip(read("uv1")), 2, true)); g.setIndex(new T.BufferAttribute(read("index"), 1));
      const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, side: T.DoubleSide, uniforms: { ...shared, uPrint: { value: tex }, uDay: { value: d }, uNight: { value: n } } }));
      m.scale.setScalar(16); m.frustumCulled = false; m.renderOrder = name === "top" ? 1 : 0; m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); renderer.initTexture(tex); renderer.initTexture(d); renderer.initTexture(n);
    }
    D.bin = D.img = null;
  }

  // ---------- Small moving parts
  // A flat colour that knows day and night. "own" is how much it glows by itself at night.
  const flat = (color, own = 1, { map = null, ...extra } = {}) => {
    return new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, ...extra, uniforms: { uMode: shared.uMode, uColor: { value: new T.Color(color) }, uMap: { value: map }, uOwn: { value: own }, uAlpha: { value: 1 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `precision highp float; ${look} uniform vec3 uColor; uniform float uOwn, uAlpha; ${map ? "uniform sampler2D uMap;" : ""} varying vec2 vUv;
        void main(){ vec4 c = ${map ? "texture2D(uMap, vUv)" : "vec4(1.)"}; c.rgb *= uColor * mix(vec3(1.), mix(vec3(.62, .50, .39), vec3(1.), uOwn), uMode); gl_FragColor = vec4(screen(c.rgb), clamp(c.a * uAlpha + grain(gl_FragCoord.xy) / 160. * step(.001, c.a) * step(c.a, .97), 0., 1.)); }` });
  };
  const add = (parent, geo, material, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, material); m.position.set(x, y, z); parent.add(m); return m; };
  const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return { x: c.getContext("2d"), t, w, h }; };
  const face = (x, size, weight = 600) => { x.font = `${weight} ${size}px "Red Hat Display", sans-serif`; };
  const ink = "#1b2225", paper = "#f6f6f2", orange = "#ee7d1f", green = "#2f8f6b", amber = "#e08a1e", grey = "#8b979b";
  const ball = new T.SphereGeometry(1, 20, 14), glow = (() => { const s = sheet(64, 64), q = s.x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.35, "rgba(255,255,255,.45)"); q.addColorStop(1, "rgba(255,255,255,0)"); s.x.fillStyle = q; s.x.fillRect(0, 0, 64, 64); return s.t; })();
  const facing = [];                                                       // things that always look at the camera
  const halo = (parent, color, size, x = 0, y = 0, z = 0) => { const m = add(parent, new T.PlaneGeometry(size, size), flat(color, 1, { map: glow, depthWrite: false }), x, y, z); facing.push(m); return m; };
  const badge = (kind) => { const s = sheet(160, 160), x = s.x; x.fillStyle = kind ? green : amber; x.beginPath(); x.arc(80, 80, 76, 0, 7); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 17; x.lineCap = x.lineJoin = "round"; x.beginPath(); if (kind) { x.moveTo(46, 84); x.lineTo(71, 108); x.lineTo(116, 56); } else { x.moveTo(54, 54); x.lineTo(106, 106); x.moveTo(106, 54); x.lineTo(54, 106); } x.stroke(); return s.t; };
  const world = new T.Group(); scene.add(world);

  // Soft shadow on the floor under the desk
  let floor; { const f = floor = add(scene, new T.PlaneGeometry(54, 30), flat("#101a1c", 1, { map: glow, depthWrite: false }), 0, -7.42, 0); f.rotation.x = -Math.PI / 2; f.material.uniforms.uAlpha.value = .3; f.renderOrder = -1; f.visible = !options.noFloor; }
  // Lamps: they only glow at night
  const lamps = [["bulb", "#ffd9a0", .34, 4.2], ["globe", "#ffd6a0", .56, 5]].map(([n, c, r, h]) => { const g = place(n), b = add(g, ball, flat(c, 1)); b.scale.setScalar(r); const off = add(g, ball, flat("#f2f0e8", 0)); off.scale.setScalar(r * 1.002); return { b, off, h: halo(g, "#ffb765", h) }; });

  // ---------- Pictures on the screens
  const monitorSheet = sheet(1024, 576), monitor = add(place("monitor"), new T.PlaneGeometry(D.anchors.monitor.w, D.anchors.monitor.h), flat("#fff", 1, { map: monitorSheet.t }));
  const phoneSheet = sheet(432, 956), phone = add(place("phone"), new T.PlaneGeometry(D.anchors.phone.w, D.anchors.phone.h), flat("#fff", 1, { map: phoneSheet.t }));
  const gameSheet = sheet(448, 280), game = add(place("console"), new T.PlaneGeometry(D.anchors.console.w, D.anchors.console.h), flat("#fff", 1, { map: gameSheet.t }));
  const noteSheet = sheet(620, 800), notes = add(place("notes"), new T.PlaneGeometry(D.anchors.notes.w, D.anchors.notes.h), flat("#fff", 0, { map: noteSheet.t }));
  const billSheet = sheet(420, 600);
  const round = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
  const paintNode = (x, a, b, name, c = "#dfe7e6") => { x.fillStyle = "#22302f"; round(x, a - 74, b - 32, 148, 64, 14); x.fill(); x.strokeStyle = c; x.lineWidth = 3; x.stroke(); x.fillStyle = "#f1f5f4"; face(x, 25, 650); x.textAlign = "center"; x.fillText(name, a, b + 9); x.textAlign = "left"; };

  // Every project: "length" is how long the animation runs, "draw(t)" shows second t of it
  const acts = {};

  // Desk at rest: a small network map on the monitor
  acts.hero = { length: 0, draw() {
    const { x } = monitorSheet; x.fillStyle = "#17211f"; x.fillRect(0, 0, 1024, 576); x.strokeStyle = "#5b7a72"; x.lineWidth = 4;
    const p = { a: [512, 150], b: [270, 300], c: [754, 300], d: [150, 450], e: [390, 450], f: [634, 450], g: [874, 450] };
    [["a", "b"], ["a", "c"], ["b", "c"], ["b", "d"], ["b", "e"], ["c", "f"], ["c", "g"]].forEach(([m, n]) => { x.beginPath(); x.moveTo(...p[m]); x.lineTo(...p[n]); x.stroke(); });
    [["a", "Core"], ["b", "Router 1"], ["c", "Router 2"], ["d", "VLAN 10"], ["e", "VLAN 20"], ["f", "VLAN 30"], ["g", "Servers"]].forEach(([k, n]) => paintNode(x, ...p[k], n, "abc".includes(k) ? "#efa04e" : "#7fb3a5")); monitorSheet.t.needsUpdate = true;
  } };

  // 1. Networking labs: messages travel in the cables. Cut one cable and they take the other way.
  {
    const lines = Object.fromEntries(["c0", "c1", "c2"].map(k => [k, new T.CatmullRomCurve3(D.anchors[k].p.map(up))])), dots = Array.from({ length: 5 }, () => { const g = new T.Group(); world.add(g); const b = add(g, ball, flat("#fff6e6", 1)); b.scale.setScalar(.085); halo(g, "#ff9a3d", .62); return g; });
    const leds = ["sw", "ra", "rb"].map(n => { const l = add(place(n), new T.PlaneGeometry(.1, .1), flat("#3ddc97", 1)); l.rotation.x = Math.PI / 2; return l; });
    const cut = add(world, new T.PlaneGeometry(.62, .62), flat("#fff", 1, { map: badge(0), depthTest: false })); facing.push(cut); lines.c1.getPoint(.46, cut.position); cut.position.y += .16; cut.renderOrder = 5;
    const good = new T.Color("#34c98a"), bad = new T.Color("#ff9a2e"), lc0 = lines.c0.getLength(), lc1 = lines.c1.getLength(), lc2 = lines.c2.getLength();
    acts["network-labs"] = { length: Infinity, still: 6, down: false, press() { this.down = !this.down; this.since = this.t; this.seen = true; return this.down ? "Repair the cable" : "Cut a cable"; },
      start() { this.down = false; this.seen = false; this.since = -9; }, draw(t) {
        this.t = t; if (!this.seen && t > 4.5 && !calm) { this.seen = true; this.down = true; this.since = t; options.label("network-labs", "Repair the cable"); }
        const away = this.down, total = away ? lc0 + lc2 : lc1, pop = away ? span(t, this.since, this.since + .3) : 0;
        dots.forEach((d, i) => { let s = ((t * 2.1 + i * total / dots.length) % total); d.visible = t > .2 && (!away || t > this.since + .35);
          if (away) s < lc0 ? lines.c0.getPointAt(s / lc0, d.position) : lines.c2.getPointAt((s - lc0) / lc2, d.position); else lines.c1.getPointAt(s / lc1, d.position); });
        cut.scale.setScalar(Math.max(.001, pop)); leds.forEach((l, i) => { l.material.uniforms.uColor.value.copy(away && i !== 1 ? bad : good); l.visible = Math.sin(t * 9 + i * 2) > -.55; });
      }, end() { dots.forEach(d => d.visible = false); cut.scale.setScalar(.001); leds.forEach(l => l.visible = true); } };
  }

  // 2. GoBuddy: the phone draws a route for three days
  acts.gobuddy = { length: 5, still: 5, draw(t) {
    const { x } = phoneSheet; x.fillStyle = "#eef2ee"; x.fillRect(0, 0, 432, 956); x.fillStyle = "#d3e4dc"; x.beginPath(); x.moveTo(0, 520); x.bezierCurveTo(120, 470, 210, 560, 300, 520); x.bezierCurveTo(360, 495, 400, 520, 432, 500); x.lineTo(432, 700); x.lineTo(0, 700); x.fill();
    x.strokeStyle = "#fff"; x.lineWidth = 12; [[0, 260, 432, 330], [120, 130, 170, 700], [330, 130, 290, 700], [0, 440, 432, 400]].forEach(l => { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke(); });
    x.fillStyle = "#24584a"; x.fillRect(0, 0, 432, 142); x.fillStyle = "#fff"; face(x, 40, 750); x.fillText("My trip", 34, 84); face(x, 22, 500); x.fillText("3 days, one route", 34, 116);
    const p = [[92, 590], [170, 420], [318, 330], [330, 210]], k = span(t, .4, 3.4) * 3; x.strokeStyle = orange; x.lineWidth = 11; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(...p[0]);
    for (let i = 0; i < 3; i++) { const q = clamp(k - i); if (q > 0) x.lineTo(mix(p[i][0], p[i + 1][0], q), mix(p[i][1], p[i + 1][1], q)); } x.stroke(); x.fillStyle = ink; x.beginPath(); x.arc(...p[0], 13, 0, 7); x.fill();
    p.slice(1).forEach((q, i) => { const s = span(k, i + .85, i + 1.05); if (!s) return; x.save(); x.translate(q[0], q[1]); x.scale(s, s); x.fillStyle = "#24584a"; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-34, -38, -30, -78, 0, -78); x.bezierCurveTo(30, -78, 34, -38, 0, 0); x.fill(); x.fillStyle = "#fff"; face(x, 30, 750); x.textAlign = "center"; x.fillText(i + 1, 0, -38); x.textAlign = "left"; x.restore(); });
    x.fillStyle = "#fff"; x.fillRect(0, 676, 432, 280); ["Hill walk", "Tea garden", "River boat"].forEach((n, i) => { const on = span(k, i + .85, i + 1.05); x.globalAlpha = .28 + .72 * on; x.fillStyle = "#e3ece8"; round(x, 26, 700 + i * 80, 380, 66, 14); x.fill(); x.fillStyle = "#24584a"; face(x, 25, 750); x.fillText("Day " + (i + 1), 46, 742 + i * 80); x.fillStyle = ink; face(x, 25, 550); x.fillText(n, 150, 742 + i * 80); }); x.globalAlpha = 1; phoneSheet.t.needsUpdate = true;
  } };

  // 3. AttendX: scan the code, then the certificate gets its seal
  {
    const g = place("qr"), bar = add(g, new T.PlaneGeometry(1.42, .5), flat("#ff8a2a", 1, { map: (() => { const s = sheet(8, 64), q = s.x.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(.93, "rgba(255,255,255,.55)"); q.addColorStop(.94, "#fff"); q.addColorStop(1, "#fff"); s.x.fillStyle = q; s.x.fillRect(0, 0, 8, 64); return s.t; })(), depthWrite: false }), 0, 0, .02), ok = add(g, new T.PlaneGeometry(.78, .78), flat("#fff", 1, { map: badge(1) }), 0, .32, .06);
    const c = place("cert"), sealSheet = sheet(256, 256), x = sealSheet.x; x.translate(128, 128); x.fillStyle = "#c9821f"; x.beginPath(); for (let i = 0; i < 48; i++) { const r = i % 2 ? 120 : 108, a = i / 48 * Math.PI * 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.fillStyle = "#eeb75c"; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.fill(); x.strokeStyle = "#7d4c0c"; x.lineWidth = 17; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(-36, 4); x.lineTo(-8, 32); x.lineTo(42, -28); x.stroke();
    const seal = add(c, new T.PlaneGeometry(.66, .66), flat("#fff", .35, { map: sealSheet.t }), .78, -.44, .02);
    acts.attendx = { length: 4.2, still: 4.2, draw(t) {
      const k = t < .3 ? 0 : (1 - Math.cos((t - .3) * 3.4)) / 2; bar.visible = t > .3 && t < 2.1; bar.position.y = mix(.98, -.28, k); const s = span(t, 2.1, 2.4), o = 1 + .25 * Math.sin(clamp((t - 2.1) / .5) * Math.PI); ok.scale.setScalar(Math.max(.001, s * o));
      const q = span(t, 2.9, 3.25); seal.visible = q > 0; seal.scale.setScalar(mix(2.1, 1, q)); seal.position.z = mix(1.2, .02, q); seal.material.uniforms.uAlpha.value = q; } };
  }

  // 4. Fake Product Detector: both boxes look the same, only one has a record
  {
    const parts = ["boxa", "boxb"].map((n, i) => { const g = place(n), ring = add(g, new T.PlaneGeometry(2.7, 2.2), flat(i ? "#ff9a2e" : "#2fc58a", 1, { map: glow, depthWrite: false }), 0, 0, .012), mark = add(g, new T.PlaneGeometry(.82, .82), flat("#fff", 1, { map: badge(!i) }), 0, 0, 2.55); facing.push(mark); const beam = add(g, new T.PlaneGeometry(1.3, .05), flat("#ffd9a8", 1), 0, -.44, 1); beam.rotation.x = Math.PI / 2; return { ring, mark, beam }; });
    acts.detector = { length: 5, still: 5, draw(t) { parts.forEach((p, i) => { const a = .4 + i * 1.9, k = clamp((t - a) / 1.1); p.beam.visible = k > 0 && k < 1; p.beam.position.z = mix(1.75, .15, k); const s = span(t, a + 1.15, a + 1.5); p.mark.scale.setScalar(Math.max(.001, s * (1 + .2 * Math.sin(clamp((t - a - 1.15) / .5) * Math.PI)))); p.ring.material.uniforms.uAlpha.value = s * .75; }); } };
  }

  // 5. Smart-Task: ticks on the page, then the bell
  {
    const g = place("bell"), b = new T.Group(); g.add(b); b.rotation.x = Math.PI / 2; const dome = new T.LatheGeometry([[.44, 0], [.46, .03], [.43, .2], [.33, .36], [.16, .45], [0, .47]].map(p => new T.Vector2(...p)), 32);
    const steel = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uMode: shared.uMode }, vertexShader: "varying vec3 vN; void main(){ vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `precision highp float; ${look} varying vec3 vN; void main(){ vec3 n = normalize(vN); float l = .35 + .5 * smoothstep(-.4, 1., n.y - n.x * .6) + .9 * smoothstep(.55, .75, n.y - n.x * .35) * smoothstep(1.2, .8, n.y); gl_FragColor = vec4(screen(film(vec3(.86, .56, .22) * l * mix(vec3(1.), vec3(.6, .48, .36), uMode))), 1.); }` });
    add(b, dome, steel); const knob = add(b, ball, steel, 0, .5, 0); knob.scale.setScalar(.075); const waves = [0, 1].map(() => { const s = sheet(256, 256); s.x.strokeStyle = "#fff"; s.x.lineWidth = 7; s.x.beginPath(); s.x.arc(128, 128, 120, 0, 7); s.x.stroke(); const m = add(g, new T.PlaneGeometry(1, 1), flat(orange, 1, { map: s.t, depthWrite: false }), 0, 0, .3); return m; });
    const list = ["Finish the report", "Call the team", "Test the login page", "Send the slides"];
    acts["smart-task"] = { length: 5.6, still: 5.6, draw(t) {
      const { x } = noteSheet; x.fillStyle = "#fbfaf5"; x.fillRect(0, 0, 620, 800); x.strokeStyle = "#dfe4e2"; x.lineWidth = 2; for (let y = 236; y < 780; y += 62) { x.beginPath(); x.moveTo(44, y); x.lineTo(576, y); x.stroke(); }
      x.fillStyle = ink; face(x, 54, 750); x.fillText("Today", 48, 148); x.lineCap = x.lineJoin = "round";
      list.forEach((n, i) => { const y = 218 + i * 124, k = i < 3 ? span(t, .5 + i * .95, .95 + i * .95) : 0; x.strokeStyle = k ? green : "#9aa6a5"; x.lineWidth = 5; round(x, 50, y - 38, 44, 44, 8); x.stroke(); x.fillStyle = k > .5 ? "#7e8a8a" : ink; face(x, 36, 550); x.fillText(n, 122, y - 3);
        if (k) { const p = [[58, y - 18], [70, y - 4], [98, y - 42]]; x.strokeStyle = green; x.lineWidth = 9; x.beginPath(); x.moveTo(...p[0]); const a = clamp(k * 2.4), b2 = clamp(k * 1.7 - .7); x.lineTo(mix(p[0][0], p[1][0], a), mix(p[0][1], p[1][1], a)); if (b2) x.lineTo(mix(p[1][0], p[2][0], b2), mix(p[1][1], p[2][1], b2)); x.stroke(); } else if (i === 3 && t > 3.6) { x.fillStyle = amber; face(x, 27, 700); x.fillText("Due now", 122, y + 30); } });
      noteSheet.t.needsUpdate = true; const r = t - 3.6; b.rotation.z = r > 0 ? Math.sin(r * 38) * .1 * Math.exp(-r * 2.6) : 0; waves.forEach((w, i) => { const k = clamp((r - i * .3) / 1); w.visible = k > 0 && k < 1; w.scale.setScalar(1 + k * 1.5); w.material.uniforms.uAlpha.value = (1 - k) * .8; }); } };
  }

  // 6. The Game Hive: a real Brick Buster on the small screen
  {
    const S = { x: 224, y: 210, vx: 120, vy: -150, p: 224, bricks: [], hits: 0 }, reset = () => { Object.assign(S, { x: 224, y: 215, vx: 118, vy: -152, hits: 0 }); S.bricks = Array.from({ length: 24 }, (_, i) => ({ x: 20 + (i % 8) * 52, y: 44 + Math.floor(i / 8) * 24, on: true, c: ["#ee7d1f", "#f0c04e", "#4fb08d"][Math.floor(i / 8)] })); }; reset();
    acts["game-hive"] = { length: Infinity, still: 0, start: reset, press() { reset(); }, hand: null, draw(t, dt) {
      const goal = this.hand != null && performance.now() - this.when < 2200 ? this.hand : S.x + Math.sin(t * 1.3) * 12; S.p = mix(S.p, Math.min(406, Math.max(42, goal)), 1 - Math.exp(-dt * 16));
      for (let n = 0; n < 2; n++) { const d = Math.min(dt, .04) / 2; S.x += S.vx * d; S.y += S.vy * d; if (S.x < 8 || S.x > 440) { S.vx *= -1; S.x = Math.min(440, Math.max(8, S.x)); } if (S.y < 30) { S.vy = Math.abs(S.vy); } if (S.vy > 0 && S.y > 248 && S.y < 262 && Math.abs(S.x - S.p) < 46) { S.vy = -Math.abs(S.vy); S.vx = Math.max(-190, Math.min(190, (S.x - S.p) * 4.4 + S.vx * .25)); } if (S.y > 300) { S.x = S.p; S.y = 236; S.vy = -152; S.vx = 90; }
        for (const b of S.bricks) if (b.on && S.x > b.x - 6 && S.x < b.x + 52 && S.y > b.y - 6 && S.y < b.y + 24) { b.on = false; S.vy *= -1; S.hits++; break; } } if (S.hits === 24) reset();
      const { x } = gameSheet; x.fillStyle = "#14201e"; x.fillRect(0, 0, 448, 280); x.fillStyle = "#cfe0da"; face(x, 17, 650); x.fillText("Brick Buster", 14, 24); x.textAlign = "right"; x.fillText(String(S.hits * 10), 434, 24); x.textAlign = "left"; S.bricks.forEach(b => { if (b.on) { x.fillStyle = b.c; round(x, b.x, b.y, 46, 18, 4); x.fill(); } });
      x.fillStyle = "#f3f6f4"; round(x, S.p - 38, 254, 76, 11, 5); x.fill(); x.beginPath(); x.arc(S.x, S.y, 7, 0, 7); x.fill(); gameSheet.t.needsUpdate = true; } };
  }

  // 7. SMS spam: messages fall into the right tray
  {
    const make = (spam) => { const s = sheet(256, 176), x = s.x; x.fillStyle = spam ? "#e9a23b" : "#f4f3ec"; x.fillRect(0, 0, 256, 176); x.strokeStyle = spam ? "#a9680f" : "#9fabaa"; x.lineWidth = 6; x.strokeRect(3, 3, 250, 170); x.beginPath(); x.moveTo(4, 6); x.lineTo(128, 100); x.lineTo(252, 6); x.stroke(); return flat("#fff", .3, { map: s.t }); };
    const kinds = [0, 0, 1, 0, 1, 0], mails = kinds.map(k => add(world, new T.PlaneGeometry(1.5, 1.03), make(k))), shade = kinds.map(() => { const m = add(world, new T.PlaneGeometry(2, 1.5), flat("#0c1413", 1, { map: glow, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; }), ends = kinds.map((k, i) => new T.Vector3(k ? -4.35 : -6.5, .25 + kinds.slice(0, i).filter(q => q === k).length * .035, 1.75 + (i % 2) * .16));
    acts.spam = { length: 5.4, still: 5.4, draw(t) { mails.forEach((m, i) => { const k = clamp((t - .2 - i * .72) / 1.15), e = soft(k), q = ends[i]; m.visible = shade[i].visible = k > 0; m.position.set(mix(-5.43, q.x, soft(k * 1.25 - .25)), mix(4.4, q.y, e), mix(1.0, q.z, e)); m.rotation.set(mix(-.5, -Math.PI / 2, e), 0, Math.sin(k * Math.PI) * (kinds[i] ? -.22 : .22) + (i % 3 - 1) * .05 * e); m.material.uniforms.uAlpha.value = clamp(k * 6); shade[i].position.set(m.position.x, q.y - .02, q.z); shade[i].material.uniforms.uAlpha.value = .35 * e * (k < 1 ? 1 : 0); }); }, end() { this.draw(this.still); } };
  }

  // 8. SmartBill: the receipt comes out of the printer
  {
    const a = D.anchors.printer, g = place("printer"), n = 16, geo = new T.PlaneGeometry(1.36, 1, 1, n), strip = add(g, geo, flat("#fff", .25, { map: billSheet.t }));
    { const x = billSheet.x; x.fillStyle = "#fbfaf5"; x.fillRect(0, 0, 420, 600); x.fillStyle = ink; face(x, 48, 750); x.fillText("SmartBill", 36, 82); face(x, 27, 550); const row = (l, r, y, w = 550) => { face(x, 27, w); x.fillText(l, 36, y); x.textAlign = "right"; x.fillText(r, 384, y); x.textAlign = "left"; };
      row("Rice, 2 kg", "140.00", 160); row("Milk, 1 l", "90.00", 206); row("Soap", "45.00", 252); x.fillStyle = "#b9c2c1"; x.fillRect(36, 282, 348, 3); x.fillStyle = ink; row("Bill", "275.00", 330); row("Discount, 5%", "13.75", 376); face(x, 34, 750); x.fillText("Total, Tk", 36, 446); x.textAlign = "right"; x.fillText("261.25", 384, 446); x.textAlign = "left"; for (let i = 0, p = 36; p < 380; i++) { const w = [4, 9, 5, 12, 4, 7][i % 6]; x.fillRect(p, 492, w, 62); p += w + [5, 4, 8, 4][i % 4]; } }
    acts.smartbill = { length: 4.4, still: 4.4, share: 1, draw(t) {
      let k = 0; for (let i = 0; i < 7; i++) k += span(t, .3 + i * .5, .3 + i * .5 + .34) / 7; k *= this.share; const len = Math.max(.02, k * a.h * 1.08), p = geo.attributes.position, u = geo.attributes.uv; strip.visible = k > .001;
      for (let j = 0; j <= n; j++) { const s = (1 - j / n) * len, bend = s / 1.9, y = -.0 + Math.sin(bend * .5) * s * .55, z = Math.cos(bend * .55) * s; for (let i = 0; i < 2; i++) { const q = j * 2 + i; p.setXYZ(q, (i - .5) * 1.36, y, z); u.setXY(q, i, 1 - (len - s) / (a.h * 1.08)); } } p.needsUpdate = u.needsUpdate = true; } };
  }

  // 9. Malware study: the same file as a picture, before and after packing
  {
    const pic = (packed) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), d = x.createImageData(64, 64); let s = 77; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let y = 0; y < 64; y++) for (let i = 0; i < 64; i++) { let v = packed ? (y < 5 ? 40 + 30 * (i % 8 < 4) : rnd() * 230 + 15) : y < 6 ? 60 : y < 24 ? 90 + 60 * Math.sin(i * .9 + y * 1.7) + rnd() * 50 : y < 30 ? 14 : y < 46 ? 170 + 60 * ((i >> 2) + (y >> 1) & 1) - rnd() * 60 : y < 52 ? 28 : 110 + 90 * ((i * 3 + y * 5) % 16 < 5) * rnd(); const q = (y * 64 + i) * 4; d.data[q] = d.data[q + 1] = d.data[q + 2] = v; d.data[q + 3] = 255; } x.putImageData(d, 0, 0); return c; }, pics = [pic(0), pic(1)];
    acts["malware-study"] = { length: 4.6, still: 4.6, draw(t) { const { x } = monitorSheet; x.fillStyle = "#17211f"; x.fillRect(0, 0, 1024, 576); x.imageSmoothingEnabled = false;
      pics.forEach((p, i) => { const a = 96 + i * 456, k = clamp((t - .3 - i * 1.9) / 1.7), rows = Math.floor(k * 64); x.fillStyle = "#24302e"; x.fillRect(a, 96, 376, 376); if (rows) x.drawImage(p, 0, 0, 64, rows, a, 96, 376, rows * 5.875); if (k > 0 && k < 1) { x.fillStyle = orange; x.fillRect(a, 96 + rows * 5.875, 376, 5); } x.fillStyle = "#f1f5f4"; face(x, 31, 650); x.fillText(i ? "The same file, packed" : "A file drawn as a picture", a, 70); });
      x.imageSmoothingEnabled = true; x.fillStyle = "#a9bab5"; face(x, 25, 500); x.fillText("Illustration. Not a real malware sample.", 96, 528); monitorSheet.t.needsUpdate = true; }, end() { acts.hero.draw(); } };
  }

  // 10. BMRev: a figure does a squat and the knee angle is measured
  {
    const eye = add(place("camled"), new T.PlaneGeometry(.055, .055), flat("#3ddc97", 1), 0, 0, .012); eye.visible = false;
    acts.bmrev = { length: Infinity, still: 1.6, start() { eye.visible = true; }, end() { eye.visible = false; acts.hero.draw(); }, draw(time) {
      const { x } = monitorSheet, k = (1 - Math.cos(time * 1.15)) / 2, L = 106, rad = Math.PI / 180, shin = 30 * k * rad, thigh = 82 * k * rad, back = 38 * k * rad, arm = (12 + 78 * k) * rad; x.fillStyle = "#17211f"; x.fillRect(0, 0, 1024, 576);
      const ankle = [400, 486], knee = [ankle[0] + Math.sin(shin) * L, ankle[1] - Math.cos(shin) * L], hip = [knee[0] - Math.sin(thigh) * L, knee[1] - Math.cos(thigh) * L], neck = [hip[0] + Math.sin(back) * 126, hip[1] - Math.cos(back) * 126], elbow = [neck[0] + Math.sin(arm) * 62, neck[1] + Math.cos(arm) * 62 + 6], wrist = [elbow[0] + Math.sin(arm + .15) * 58, elbow[1] + Math.cos(arm + .15) * 58], head = [neck[0] + Math.sin(back * .5) * 44, neck[1] - Math.cos(back * .5) * 44], toe = [ankle[0] + 48, ankle[1] + 14], heel = [ankle[0] - 14, ankle[1] + 14];
      const path = (pts, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = "round"; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); }, skin = "#33453f"; path([[180, 516], [840, 516]], 3, "#4e645d");
      path([hip, neck], 62, skin); path([hip, knee, ankle], 44, skin); path([heel, toe], 24, skin); path([neck, elbow, wrist], 28, skin); x.fillStyle = skin; x.beginPath(); x.arc(...head, 34, 0, 7); x.fill(); path([head, neck, hip, knee, ankle, heel, toe, ankle], 4, orange); path([neck, elbow, wrist], 4, orange); x.fillStyle = "#fff"; [head, neck, hip, knee, ankle, heel, toe, elbow, wrist].forEach(p => { x.beginPath(); x.arc(...p, 7, 0, 7); x.fill(); });
      const a1 = Math.atan2(hip[1] - knee[1], hip[0] - knee[0]), a2 = Math.atan2(ankle[1] - knee[1], ankle[0] - knee[0]); let deg = Math.abs(a1 - a2) / rad; if (deg > 180) deg = 360 - deg; x.fillStyle = "#f1f5f4"; face(x, 82, 750); x.fillText(Math.round(deg) + "°", 640, 300); face(x, 30, 500); x.fillText("Knee angle", 642, 346); x.fillStyle = "#a9bab5"; face(x, 25, 500); x.fillText("Illustration, not output from the system", 520, 62); monitorSheet.t.needsUpdate = true; } };
  }

  // ---------- Camera stops: look at (x, y, z), turn, tilt, and the width and height that must fit
  const stops = {
    hero: [-.35, .55, 0, -.26, .40, 25, 11.5], "network-labs": [-8.45, .2, -1.35, -.05, .86, 7.3, 5.6], gobuddy: [-4.55, 1.25, -1.8, .02, .24, 3.6, 3.7], attendx: [5.0, .75, -1.35, -.18, .55, 4.6, 4.3], detector: [8.75, 1.2, -2.35, -.12, .30, 5.2, 4.4],
    "smart-task": [9.3, .1, 1.75, -.06, .92, 5.0, 4.7], "game-hive": [4.72, .35, 2.45, -.04, .74, 4.3, 3.2], spam: [-5.42, .55, 1.9, .10, .66, 5.3, 5.2], smartbill: [-9.65, 1.3, 2.6, .26, .42, 4.2, 4.6], "malware-study": [0, 2.9, -2.6, .05, .10, 7.7, 5.2], bmrev: [0, 3.15, -2.6, -.07, .08, 7.9, 5.4]
  };
  const names = options.ids, table = names.map(n => options.view || stops[n]), now = [], speed = new Array(7).fill(0), pose = new Array(7), to = new T.Vector3(), eye = new T.Vector3();
  let W = 0, H = 0, left = 0, dpr = Math.min(devicePixelRatio || 1, 2), covered = false, ready = false;
  function distance(p) { const t = 2 * Math.tan(camera.fov * Math.PI / 360), w = W - left; return Math.max(p[5] / (t * w / H), p[6] / t); }
  function target(step) {                                                  // step 2.4 = between project 2 and 3
    const i = Math.min(names.length - 1, Math.max(0, Math.floor(step))), j = Math.min(names.length - 1, i + 1), k = soft((step - i - .22) / .56), a = table[i], b = table[j];
    for (let q = 0; q < 5; q++) pose[q] = mix(a[q], b[q], k);
    const far = Math.hypot(a[0] - b[0], a[2] - b[2]); pose[5] = mix(distance(a), distance(b), k) + Math.sin(k * Math.PI) * far * (i ? .42 : 0); pose[6] = 0; return pose;
  }
  function size() {
    const r = canvas.parentNode.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height), l = options.left(w); if (!w || !h || (w === W && h === H && l === left)) return false;
    W = w; H = h; left = l; covered = false; renderer.setScissorTest(false); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.setViewOffset(W, H, -left / 2, 0, W, H); now.length = 0; return true;
  }

  // ---------- One loop. It sleeps when nothing moves.
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }; let step = 0, mode = 0, wantMode = 0, active = -1, clock = 0, last = 0, awake = false, visible = true, lite = false, resumeAt = 0;
  function wake() { if (!awake && ready && visible) { awake = true; last = 0; requestAnimationFrame(frame); } }
  function frame(t) {
    if (!visible) { awake = false; return; }
    const gap = last ? t - last : 16.7, dt = Math.min(.05, gap / 1000); last = t;
    const go = target(step); let moving = false;
    if (!now.length || calm) { for (let i = 0; i < 7; i++) { now[i] = go[i]; speed[i] = 0; } }
    else { const w = 7.5; for (let n = 0; n < 2; n++) { const h = dt / 2; for (let i = 0; i < 6; i++) { const e = Math.exp(-w * h), d = now[i] - go[i], c = speed[i] + w * d; now[i] = go[i] + (d + c * h) * e; speed[i] = (speed[i] - w * c * h) * e; } } for (let i = 0; i < 6; i++) if (Math.abs(now[i] - go[i]) > (i === 3 || i === 4 ? .0002 : .002)) moving = true; }
    const e = 1 - Math.exp(-dt * 5); mouse.sx += (mouse.x - mouse.sx) * e; mouse.sy += (mouse.y - mouse.sy) * e; if (Math.abs(mouse.x - mouse.sx) + Math.abs(mouse.y - mouse.sy) > .003) moving = true;
    if (mode !== wantMode) { mode = calm ? wantMode : mode < wantMode ? Math.min(wantMode, mode + dt / .7) : Math.max(wantMode, mode - dt / .7); moving = true; } shared.uMode.value = soft(mode); floor.material.uniforms.uAlpha.value = .3 - .24 * soft(mode);
    lamps.forEach(l => { l.off.visible = mode < .5; l.h.material.uniforms.uAlpha.value = soft(mode) * .5; });
    // The project on the screen plays once when you arrive
    const at = Math.round(step); if (at !== active && Math.abs(step - at) < .36) { if (active >= 0) finish(active); active = at; const a = acts[names[at]]; clock = 0; resumeAt = t + 250; a.start?.(); }
    const a = active >= 0 && acts[names[active]]; if (a && a.length) { if (calm || lite) { if (clock !== -1) { a.draw(a.still, .016); clock = -1; } } else if (clock < a.length) { if (t > resumeAt) clock += dt; a.draw(Math.min(clock, a.length), dt); moving = true; } }
    const bill = acts.smartbill, room = names[active] === "hero" || names[active] === "smartbill" ? 1 : 0; if (bill.share !== room) { bill.share = calm ? room : room ? Math.min(1, bill.share + dt * 1.6) : Math.max(0, bill.share - dt * 1.6); if (names[active] !== "smartbill") bill.draw(bill.still); moving = true; }      // the receipt goes back in when it would hide the routers
    // Draw
    const yaw = now[3] + mouse.sx * .09, tilt = now[4] + mouse.sy * .045, d = now[5]; to.set(now[0], now[1], now[2]); eye.set(Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)).multiplyScalar(d).add(to); camera.position.copy(eye); camera.lookAt(to); camera.near = Math.max(.5, d - 22); camera.far = d + 60; camera.updateProjectionMatrix(); facing.forEach(m => { m.quaternion.copy(camera.quaternion); if (m.parent !== world && m.parent !== scene) { m.parent.getWorldQuaternion(q0); m.quaternion.premultiply(q0.invert()); } });
    const hide = left && step >= 1; if (hide !== covered) { covered = hide; renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(hide); if (hide) renderer.setScissor(left, 0, W - left, H); }
    renderer.render(scene, camera);
    if (moving) requestAnimationFrame(frame); else awake = false;
  }
  const q0 = new T.Quaternion();
  canvas.addEventListener("webglcontextrestored", () => { now.length = 0; covered = !covered; setTimeout(wake, 60); });      // the graphics driver restarted: draw again
  // How fast is this device? Measured once, before the desk appears, so the picture never changes while someone scrolls.
  function measure() {
    const gl = renderer.getContext(), pixel = new Uint8Array(4), time = () => { const list = []; for (let i = 0; i < 6; i++) { const t = performance.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); list.push(performance.now() - t); } return list.slice(1).sort((p, q) => p - q)[2]; };
    let cost = time(); const use = (v) => { cost *= (v / dpr) ** 2; dpr = v; W = 0; size(); };
    if (cost > 13 && dpr > 1) use(Math.max(1, Math.round(dpr * Math.sqrt(13 / cost) * 4) / 4)); if (cost > 34) use(.72); lite = cost > 60 && !options.full;
  }
  function rest(a) { if (a.length) a.end ? a.end() : a.draw(a.still, 0); }
  function finish(i) { rest(acts[names[i]]); }

  // ---------- Which project is under the pointer?
  const areas = { "network-labs": [-11.8, 0, -4.2, -5.7, .9, .7], gobuddy: [-5.4, 0, -2.6, -3.75, 2.6, -1.0], attendx: [3.7, 0, -3.0, 6.9, 2.4, .7], detector: [6.95, 0, -3.0, 10.7, 2, -1.7], "smart-task": [7.2, 0, .1, 11.4, .8, 3.8], "game-hive": [2.95, 0, 1.4, 6.5, 1.0, 3.6], spam: [-7.5, 0, .7, -3.35, .7, 3.5], smartbill: [-10.9, 0, 1.5, -8.6, 1.1, 4.0], "malware-study": [-3.4, .9, -3.1, 3.4, 5.6, -2.2] };
  const boxes = Object.entries(areas).map(([n, b]) => [n, new T.Box3(new T.Vector3(b[0], b[1], b[2]), new T.Vector3(b[3], b[4], b[5]))]), ray = new T.Ray(), hit = new T.Vector3();
  function pick(px, py) { if (!ready) return null; const v = new T.Vector3(px / W * 2 - 1, 1 - py / H * 2, .5).unproject(camera); ray.origin.copy(camera.position); ray.direction.copy(v.sub(camera.position)).normalize(); let best = null, near = 1e9; boxes.forEach(([n, b]) => { if (ray.intersectBox(b, hit)) { const d = hit.distanceTo(camera.position); if (d < near) { near = d; best = n; } } }); return best; }

  return {
    async start() { size(); await load(); Object.values(acts).forEach(rest); acts.hero.draw(); acts["game-hive"].draw(0, 0); ready = awake = true; frame(performance.now()); measure(); wake(); },
    scroll(s) { if (s !== step) { step = s; wake(); } }, resize() { if (size()) wake(); }, night(on, now2) { wantMode = on ? 1 : 0; if (now2) mode = wantMode; wake(); },
    pointer(x, y) { mouse.x = x; mouse.y = y; if (active >= 0 && names[active] === "game-hive") { const a = acts["game-hive"]; a.hand = 224 + (x * W - left / 2) / (W - left) * 620; a.when = performance.now(); } wake(); },
    play(name) { const a = acts[name]; const text = a.press?.(); if (!a.press) { clock = 0; resumeAt = 0; if (calm || lite) a.draw(a.still, 0); } wake(); return text; },
    show(on) { visible = on; if (on) wake(); }, pick, get current() { return names[active]; }, camera, renderer, debug: () => ({ step, active, clock, awake, dpr, lite, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles })
  };
}
