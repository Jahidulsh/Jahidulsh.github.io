// The 3D desk: loads the model, moves the camera and plays one small animation for each project.
// The visitor uses it with my hands (js/hands.js): the hand follows the pointer, touches a thing, and then it works.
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
  // How high is the desk at every place? The hands use it, so that they never go into a thing.
  const field = { x0: -12, z0: -4.6, step: .06, w: 401, h: 160, y: new Float32Array(401 * 160) };
  function relief(g) {
    const p = g.attributes.position, ix = g.index.array, F = field, q = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { q[i * 3] = (p.getX(i) * 16 - F.x0) / F.step; q[i * 3 + 1] = p.getY(i) * 16; q[i * 3 + 2] = (p.getZ(i) * 16 - F.z0) / F.step; }
    for (let t = 0; t < ix.length; t += 3) {
      const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3, d = (q[b] - q[a]) * (q[c + 2] - q[a + 2]) - (q[b + 2] - q[a + 2]) * (q[c] - q[a]); if (Math.abs(d) < 1e-6) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(q[a], q[b], q[c]))), x1 = Math.min(F.w - 1, Math.floor(Math.max(q[a], q[b], q[c]))), z0 = Math.max(0, Math.ceil(Math.min(q[a + 2], q[b + 2], q[c + 2]))), z1 = Math.min(F.h - 1, Math.floor(Math.max(q[a + 2], q[b + 2], q[c + 2])));
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const u = ((x - q[a]) * (q[c + 2] - q[a + 2]) - (z - q[a + 2]) * (q[c] - q[a])) / d, v = ((q[b] - q[a]) * (z - q[a + 2]) - (q[b + 2] - q[a + 2]) * (x - q[a])) / d; if (u < -.001 || v < -.001 || u + v > 1.001) continue; const y = q[a + 1] + (q[b + 1] - q[a + 1]) * u + (q[c + 1] - q[a + 1]) * v, k = z * F.w + x; if (y > F.y[k]) F.y[k] = y; }
    }
    // The same heights with a soft margin around every thing, so that the hand rises before it gets there
    const pass = (from, dx, dz, r, soft2) => { const o = new Float32Array(from.length); for (let z = 0; z < F.h; z++) for (let x = 0; x < F.w; x++) { let m = 0; for (let i = -r; i <= r; i++) { const u = Math.min(F.w - 1, Math.max(0, x + i * dx)), v = Math.min(F.h - 1, Math.max(0, z + i * dz)), y = from[v * F.w + u]; m = soft2 ? m + y / (2 * r + 1) : Math.max(m, y); } o[z * F.w + x] = m; } return o; };
    F.wide = pass(pass(pass(pass(F.y, 1, 0, 3), 0, 1, 3), 1, 0, 3, true), 0, 1, 3, true);
    for (let z = 0; z < F.h; z++) for (let x = 0; x < F.w; x++) if (Math.abs(F.x0 + x * F.step) > 11.6 || F.z0 + z * F.step > 4.4) F.y[z * F.w + x] = F.wide[z * F.w + x] = -9;      // no desk here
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
      m.scale.setScalar(16); m.frustumCulled = false; m.renderOrder = name === "top" ? 1 : 0; m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); if (name === "stuff") relief(g); renderer.initTexture(tex); renderer.initTexture(d); renderer.initTexture(n);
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
  const ball = new T.SphereGeometry(1, 40, 26), glow = (() => { const s = sheet(64, 64), q = s.x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.35, "rgba(255,255,255,.45)"); q.addColorStop(1, "rgba(255,255,255,0)"); s.x.fillStyle = q; s.x.fillRect(0, 0, 64, 64); return s.t; })();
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
  const gameSheet = sheet(672, 420), game = add(place("console"), new T.PlaneGeometry(D.anchors.console.w, D.anchors.console.h), flat("#fff", 1, { map: gameSheet.t }));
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

  // Small tools for clicks: where does the pointer hit a flat picture, a box or a cable?
  const ray = new T.Ray(), hit = new T.Vector3(), cursor = { x: 0, y: 0 }, inverse = new T.Matrix4(), local = new T.Ray();
  function onPlane(object, w, h) { inverse.copy(object.matrixWorld).invert(); local.copy(ray).applyMatrix4(inverse); const s = -local.origin.z / local.direction.z; if (!(s > 0)) return null; const x = local.origin.x + local.direction.x * s, y = local.origin.y + local.direction.y * s; return Math.abs(x) <= w / 2 && Math.abs(y) <= h / 2 ? { x, y, u: x / w + .5, v: .5 - y / h } : null; }
  const box = (...b) => new T.Box3(new T.Vector3(b[0], b[1], b[2]), new T.Vector3(b[3], b[4], b[5])), onBox = (b) => ray.intersectBox(b, hit) ? hit.distanceTo(ray.origin) : 0;
  const cableNames = { c0: "blue", c1: "yellow", c2: "orange" };
  // A soft bell sound, only when someone clicks the bell
  let sound = null; const ding = () => { try { sound = sound || new (window.AudioContext || window.webkitAudioContext)(); sound.resume?.(); [[1568, .11], [3136, .035]].forEach(([f, v]) => { const o = sound.createOscillator(), g = sound.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, sound.currentTime); g.gain.exponentialRampToValueAtTime(.0001, sound.currentTime + 1.3); o.connect(g).connect(sound.destination); o.start(); o.stop(sound.currentTime + 1.35); }); } catch {} };

  // 1. Networking labs: messages travel in the cables. Click a cable to cut or repair it, and they find another way.
  {
    const lines = Object.fromEntries(["c0", "c1", "c2"].map(k => [k, new T.CatmullRomCurve3(D.anchors[k].p.map(up))])), long = Object.fromEntries(Object.entries(lines).map(([k, l]) => [k, l.getLength()]));
    const dots = Array.from({ length: 5 }, () => { const g = new T.Group(); world.add(g); const b = add(g, ball, flat("#fff6e6", 1)); b.scale.setScalar(.085); halo(g, "#ff9a3d", .62); return g; });
    const leds = ["sw", "ra", "rb"].map(n => { const l = add(place(n), new T.PlaneGeometry(.1, .1), flat("#3ddc97", 1)); l.rotation.x = Math.PI / 2; return l; });
    const crosses = Object.fromEntries(Object.entries({ c0: .62, c1: .46, c2: .5 }).map(([k, at]) => { const m = add(world, new T.PlaneGeometry(.62, .62), flat("#fff", 1, { map: badge(0), depthTest: false })); facing.push(m); lines[k].getPoint(at, m.position); m.position.y += .16; m.renderOrder = 5; return [k, m]; }));
    const good = new T.Color("#34c98a"), bad = new T.Color("#ff9a2e"), spot = new T.Vector3(); let cut = {}, since = -9, touched = false;
    const way = () => !cut.c1 ? ["c1"] : !cut.c0 && !cut.c2 ? ["c0", "c2"] : null, text = () => { const off = Object.keys(cut).filter(k => cut[k]).map(k => cableNames[k]), w = way(); return !off.length ? "Every cable works. Messages take the short yellow one." : `${off.join(", ").replace(/, (?=[^,]*$)/, " and ").replace(/^./, c => c.toUpperCase())} ${off.length > 1 ? "are" : "is"} cut. ` + (w ? w.length > 1 ? "Messages go around through blue and orange." : "Messages still take the short yellow cable." : "No way is left. Click a cable to repair it."); };
    const label = () => options.label("network-labs", way()?.[0] === "c1" && !cut.c0 && !cut.c2 ? "Cut a cable" : "Repair the cables");
    const near = () => { let best = null, d = 26; for (const k in lines) for (let i = 1; i < 40; i++) { lines[k].getPoint(i / 40, spot).project(camera); const q = Math.hypot((spot.x + 1) / 2 * W - cursor.x, (1 - spot.y) / 2 * H - cursor.y); if (q < d) { d = q; best = k; } } return best; };
    acts["network-labs"] = { line: (k, at) => lines[k].getPoint(at, new T.Vector3()), length: Infinity, still: 6, hint: new T.Vector3(...lines.c1.getPoint(.46).toArray()),
      start() { cut = {}; since = -9; touched = false; label(); }, press() { touched = true; since = this.t || 0; cut = Object.values(cut).some(Boolean) ? {} : { c1: true }; label(); return text(); },
      over: () => !!near(), tap() { const k = near(); if (!k) return; touched = true; since = this.t || 0; cut[k] = !cut[k]; label(); return text(); },
      draw(t) {
        this.t = t; if (!touched && t > 4.2 && !calm) { touched = true; cut = { c1: true }; since = t; label(); options.say("network-labs", text()); }
        const w = way(), total = w ? w.reduce((s, k) => s + long[k], 0) : 1;
        dots.forEach((d, i) => { d.visible = !!w && t > .2 && t > since + .3; if (!w) return; let s = (t * 2.1 + i * total / dots.length) % total; for (const k of w) { if (s <= long[k]) { lines[k].getPointAt(Math.min(1, s / long[k]), d.position); break; } s -= long[k]; } });
        for (const k in crosses) crosses[k].scale.setScalar(cut[k] ? Math.max(.001, span(t, since, since + .25)) || .001 : .001);
        leds.forEach((l, i) => { const down = i === 0 ? cut.c0 || cut.c1 : i === 1 ? cut.c0 || cut.c2 : cut.c1 || cut.c2; l.material.uniforms.uColor.value.copy(down ? bad : good); l.visible = Math.sin(t * 9 + i * 2) > -.55; });
      }, end() { cut = {}; dots.forEach(d => d.visible = false); for (const k in crosses) crosses[k].scale.setScalar(.001); leds.forEach(l => { l.visible = true; l.material.uniforms.uColor.value.copy(good); }); } };
  }

  // 2. GoBuddy: the phone draws a route for three days. Click the map to make your own.
  {
    const example = [[170, 420], [318, 330], [330, 210]], from = [92, 590]; let mine = null;
    const at = () => onPlane(phone, D.anchors.phone.w, D.anchors.phone.h);
    acts.gobuddy = { tip(t) { const p = [from, ...example], k = Math.min(2.999, span(t, .4, 3.4) * 3), i = Math.floor(k), q = k - i; return [mix(p[i][0], p[i + 1][0], q) / 432, mix(p[i][1], p[i + 1][1], q) / 956]; }, length: 5, still: 5, hint: phone.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .1, 0)), start() { mine = null; this.length = 5; }, press() { mine = null; this.length = 5; return "An example trip, one stop for each day. Click the map to plan your own."; },
      over: () => { const q = at(); return !!q && q.v > .16 && q.v < .7; },
      tap() { const q = at(); if (!q || q.v < .16 || q.v > .7) return; if (!mine || mine.length === 3) mine = []; mine.push([Math.min(396, Math.max(36, q.u * 432)), Math.min(650, Math.max(232, q.v * 956))]); this.length = .9; again(); return ["Day 1 is on the map. Click where you want to go on day 2.", "Day 2 is set. Click once more for day 3.", "Your 3-day route is ready. Click the map to start a new one."][mine.length - 1]; },
      draw(t) {
        const { x } = phoneSheet; x.fillStyle = "#eef2ee"; x.fillRect(0, 0, 432, 956); x.fillStyle = "#d3e4dc"; x.beginPath(); x.moveTo(0, 520); x.bezierCurveTo(120, 470, 210, 560, 300, 520); x.bezierCurveTo(360, 495, 400, 520, 432, 500); x.lineTo(432, 700); x.lineTo(0, 700); x.fill();
        x.strokeStyle = "#fff"; x.lineWidth = 12; [[0, 260, 432, 330], [120, 130, 170, 700], [330, 130, 290, 700], [0, 440, 432, 400]].forEach(l => { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke(); });
        x.fillStyle = "#24584a"; x.fillRect(0, 0, 432, 142); x.fillStyle = "#fff"; face(x, 40, 750); x.fillText(mine ? "Your trip" : "My trip", 34, 84); face(x, 22, 500); x.fillText(mine && mine.length < 3 ? "Click the map" : "3 days, one route", 34, 116);
        const stops3 = mine || example, p = [from, ...stops3], n = stops3.length, k = mine ? n - 1 + span(t, .05, .6) : span(t, .4, 3.4) * 3; x.strokeStyle = orange; x.lineWidth = 11; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(...p[0]);
        for (let i = 0; i < n; i++) { const q = clamp(k - i); if (q > 0) x.lineTo(mix(p[i][0], p[i + 1][0], q), mix(p[i][1], p[i + 1][1], q)); } x.stroke(); x.fillStyle = ink; x.beginPath(); x.arc(...p[0], 13, 0, 7); x.fill();
        stops3.forEach((q, i) => { const s = span(k, i + .8, i + 1); if (!s) return; x.save(); x.translate(q[0], q[1]); x.scale(s, s); x.fillStyle = "#24584a"; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-34, -38, -30, -78, 0, -78); x.bezierCurveTo(30, -78, 34, -38, 0, 0); x.fill(); x.fillStyle = "#fff"; face(x, 30, 750); x.textAlign = "center"; x.fillText(i + 1, 0, -38); x.textAlign = "left"; x.restore(); });
        x.fillStyle = "#fff"; x.fillRect(0, 676, 432, 280); (mine ? ["Your first stop", "Your second stop", "Your third stop"] : ["Hill walk", "Tea garden", "River boat"]).forEach((s, i) => { const on = span(k, i + .8, i + 1); x.globalAlpha = .28 + .72 * on; x.fillStyle = "#e3ece8"; round(x, 26, 700 + i * 80, 380, 66, 14); x.fill(); x.fillStyle = "#24584a"; face(x, 25, 750); x.fillText("Day " + (i + 1), 46, 742 + i * 80); x.fillStyle = ink; face(x, 25, 550); x.fillText(s, 150, 742 + i * 80); }); x.globalAlpha = 1; phoneSheet.t.needsUpdate = true;
      } };
  }

  // 3. AttendX: scan the code, then the certificate gets its seal. A second scan is refused, as in the real app.
  {
    const g = place("qr"), bar = add(g, new T.PlaneGeometry(1.42, .5), flat("#ff8a2a", 1, { map: (() => { const s = sheet(8, 64), q = s.x.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(.93, "rgba(255,255,255,.55)"); q.addColorStop(.94, "#fff"); q.addColorStop(1, "#fff"); s.x.fillStyle = q; s.x.fillRect(0, 0, 8, 64); return s.t; })(), depthWrite: false }), 0, 0, .02), ok = add(g, new T.PlaneGeometry(.78, .78), flat("#fff", 1, { map: badge(1) }), 0, .32, .06), no = add(g, new T.PlaneGeometry(.78, .78), flat("#fff", 1, { map: badge(0) }), 0, .32, .07);
    const c = place("cert"), sealSheet = sheet(256, 256), x = sealSheet.x; x.translate(128, 128); x.fillStyle = "#c9821f"; x.beginPath(); for (let i = 0; i < 48; i++) { const r = i % 2 ? 120 : 108, a = i / 48 * Math.PI * 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.fillStyle = "#eeb75c"; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.fill(); x.strokeStyle = "#7d4c0c"; x.lineWidth = 17; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(-36, 4); x.lineTo(-8, 32); x.lineTo(42, -28); x.stroke();
    const seal = add(c, new T.PlaneGeometry(.66, .66), flat("#fff", .35, { map: sealSheet.t }), .78, -.44, .02); let twice = false;
    const card = () => onPlane(g, 1.5, 2.11), paper2 = () => onPlane(c, 2.6, 1.87);
    acts.attendx = { length: 4.2, still: 4.2, hint: g.getWorldPosition(new T.Vector3()), start() { twice = false; this.length = 4.2; }, press() { twice = false; this.length = 4.2; return "A new student scans the code, checks in and gets the certificate."; },
      over: () => !!(card() || paper2()), tap() { if (card()) { twice = true; this.length = 2.2; again(); return "Already checked in. The data rules allow one check-in for each student."; } if (paper2()) return "The certificate gets its seal after the check-in and the quiz."; },
      draw(t) {
        const scan = twice ? 1.1 : 2.1, k = t < .3 ? 0 : (1 - Math.cos((t - .3) * (twice ? 3.9 : 3.4))) / 2; bar.visible = t > .3 && t < scan; bar.position.y = mix(.98, -.28, k); const s = span(t, scan, scan + .3), o = 1 + .25 * Math.sin(clamp((t - scan) / .5) * Math.PI);
        ok.scale.setScalar(Math.max(.001, twice ? 0 : s * o)); no.scale.setScalar(Math.max(.001, twice ? s * o : 0)); no.position.x = twice ? Math.sin((t - scan) * 34) * .07 * Math.exp(-Math.max(0, t - scan) * 5) : 0;
        const q = twice ? 1 : span(t, 2.9, 3.25); seal.visible = q > 0; seal.scale.setScalar(mix(2.1, 1, q)); seal.position.z = mix(1.2, .02, q); seal.material.uniforms.uAlpha.value = q; }, end() { twice = false; this.draw(4.2); } };
  }

  // 4. Fake Product Detector: click a box to check it. Only one has a record, and only the first buyer can claim it.
  {
    const owner = (() => { const s = sheet(160, 160), x = s.x; x.fillStyle = green; x.beginPath(); x.arc(80, 80, 76, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(80, 60, 22, 0, 7); x.fill(); x.beginPath(); x.arc(80, 124, 38, Math.PI, 0); x.fill(); return s.t; })(), warn = (() => { const s = sheet(160, 160), x = s.x; x.fillStyle = amber; x.beginPath(); x.arc(80, 80, 76, 0, 7); x.fill(); x.fillStyle = "#fff"; round(x, 71, 34, 18, 60, 9); x.fill(); x.beginPath(); x.arc(80, 118, 11, 0, 7); x.fill(); return s.t; })(), tick = badge(1), cross = badge(0);
    const parts = ["boxa", "boxb"].map((n, i) => { const g = place(n), ring = add(g, new T.PlaneGeometry(2.7, 2.2), flat(i ? "#ff9a2e" : "#2fc58a", 1, { map: glow, depthWrite: false }), 0, 0, .012), mark = add(g, new T.PlaneGeometry(.82, .82), flat("#fff", 1, { map: tick }), 0, 0, 2.55); facing.push(mark); const beam = add(g, new T.PlaneGeometry(1.3, .05), flat("#ffd9a8", 1), 0, -.44, 1); beam.rotation.x = Math.PI / 2; const p = g.position, area = box(p.x - .75, 0, p.z - .55, p.x + .75, 1.95, p.z + .55); return { ring, mark, beam, area, from: 0, picture: i ? cross : tick, next: null }; });
    let claims = 0; const which = () => { const a = onBox(parts[0].area), b = onBox(parts[1].area); return !a && !b ? -1 : !b || (a && a < b) ? 0 : 1; };
    const fresh = () => { claims = 0; parts.forEach((p, i) => { p.from = .4 + i * 1.9; p.picture = i ? cross : tick; p.old = null; }); };
    acts.detector = { length: 5, still: 5, hint: parts[0].area.getCenter(new T.Vector3()), start() { fresh(); this.length = 5; }, press() { fresh(); this.length = 5; return "Both boxes are checked again. Click a box to check it yourself."; }, over: () => which() >= 0,
      tap() { const i = which(); if (i < 0) return; const p = parts[i], t = this.t || 0; p.old = t > p.from + 1.2 ? p.picture : null; p.from = t; this.length = Math.max(this.length, t + 2); if (i) return "No record for this box on the blockchain. It is a copy."; claims++; p.picture = claims === 1 ? owner : warn; return claims === 1 ? "Genuine. You use the secret code inside the box and become its first owner." : "Already claimed. The contract allows only one owner for each box."; },
      draw(t) { this.t = t; parts.forEach((p) => { const a = p.from, k = clamp((t - a) / 1.1); p.beam.visible = k > 0 && k < 1; p.beam.position.z = mix(1.75, .15, k); const s = span(t, a + 1.15, a + 1.5), before = p.old && !s ? 1 - span(t, a, a + .2) : 0; p.mark.material.uniforms.uMap.value = before ? p.old : p.picture; p.mark.scale.setScalar(Math.max(.001, before || s * (1 + .2 * Math.sin(clamp((t - a - 1.15) / .5) * Math.PI)))); p.ring.material.uniforms.uAlpha.value = Math.max(before, s) * .75; }); }, end() { fresh(); this.draw(5); } };
  }

  // 5. Smart-Task: click a task to tick it, click the bell to ring it
  {
    const g = place("bell"), b = new T.Group(); g.add(b); b.rotation.x = Math.PI / 2; const dome = new T.LatheGeometry([[.44, 0], [.46, .03], [.43, .2], [.33, .36], [.16, .45], [0, .47]].map(p => new T.Vector2(...p)), 32);
    const steel = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uMode: shared.uMode }, vertexShader: "varying vec3 vN; void main(){ vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `precision highp float; ${look} varying vec3 vN; void main(){ vec3 n = normalize(vN); float l = .35 + .5 * smoothstep(-.4, 1., n.y - n.x * .6) + .9 * smoothstep(.55, .75, n.y - n.x * .35) * smoothstep(1.2, .8, n.y); gl_FragColor = vec4(screen(film(vec3(.86, .56, .22) * l * mix(vec3(1.), vec3(.6, .48, .36), uMode))), 1.); }` });
    add(b, dome, steel); const knob = add(b, ball, steel, 0, .5, 0); knob.scale.setScalar(.075); const waves = [0, 1].map(() => { const s = sheet(256, 256); s.x.strokeStyle = "#fff"; s.x.lineWidth = 7; s.x.beginPath(); s.x.arc(128, 128, 120, 0, 7); s.x.stroke(); const m = add(g, new T.PlaneGeometry(1, 1), flat(orange, 1, { map: s.t, depthWrite: false }), 0, 0, .3); return m; });
    const list = ["Finish the report", "Call the team", "Test the login page", "Send the slides"], p = g.position, bellArea = box(p.x - .55, 0, p.z - .55, p.x + .55, .75, p.z + .55); let done = [], ring = 3.6;
    const fresh = () => { done = [.5, 1.45, 2.4, -1]; ring = 3.6; }, row = () => { const q = onPlane(notes, D.anchors.notes.w, D.anchors.notes.h); if (!q) return -1; const i = Math.floor((q.v * 800 - 160) / 124); return i >= 0 && i < 4 ? i : -1; }; fresh();
    acts["smart-task"] = { length: 5.6, still: 5.6, hint: notes.getWorldPosition(new T.Vector3()), start() { fresh(); this.length = 5.6; }, press() { fresh(); this.length = 5.6; return "The list starts again. Click a task to tick it."; }, over: () => row() >= 0 || !!onBox(bellArea),
      tap() { const t = this.t || 0, i = row(); if (i >= 0) { done[i] = done[i] >= 0 && t > done[i] ? -1 : t; this.length = Math.max(this.length, t + .8); const left = done.filter(d => d < 0).length; return done[i] < 0 ? `"${list[i]}" is pending again.` : left ? `"${list[i]}" is completed. ${left} ${left > 1 ? "tasks" : "task"} left.` : "All tasks are completed."; } if (onBox(bellArea)) { ring = t; this.length = Math.max(this.length, t + 2); ding(); return done[3] < 0 ? "Reminder: \"Send the slides\" is due now." : "Ding. Nothing is due."; } },
      draw(t) {
        this.t = t; const { x } = noteSheet; x.fillStyle = "#fbfaf5"; x.fillRect(0, 0, 620, 800); x.strokeStyle = "#dfe4e2"; x.lineWidth = 2; for (let y = 236; y < 780; y += 62) { x.beginPath(); x.moveTo(44, y); x.lineTo(576, y); x.stroke(); }
        x.fillStyle = ink; face(x, 54, 750); x.fillText("Today", 48, 148); x.lineCap = x.lineJoin = "round";
        list.forEach((n, i) => { const y = 218 + i * 124, k = done[i] >= 0 ? span(t, done[i], done[i] + .45) : 0; x.strokeStyle = k ? green : "#9aa6a5"; x.lineWidth = 5; round(x, 50, y - 38, 44, 44, 8); x.stroke(); x.fillStyle = k > .5 ? "#7e8a8a" : ink; face(x, 36, 550); x.fillText(n, 122, y - 3);
          if (k) { const q = [[58, y - 18], [70, y - 4], [98, y - 42]]; x.strokeStyle = green; x.lineWidth = 9; x.beginPath(); x.moveTo(...q[0]); const a = clamp(k * 2.4), c = clamp(k * 1.7 - .7); x.lineTo(mix(q[0][0], q[1][0], a), mix(q[0][1], q[1][1], a)); if (c) x.lineTo(mix(q[1][0], q[2][0], c), mix(q[1][1], q[2][1], c)); x.stroke(); } else if (i === 3 && t > 3.6) { x.fillStyle = amber; face(x, 27, 700); x.fillText("Due now", 122, y + 30); } });
        noteSheet.t.needsUpdate = true; const r = t - ring; b.rotation.z = r > 0 ? Math.sin(r * 38) * .1 * Math.exp(-r * 2.6) : 0; waves.forEach((w, i) => { const k = clamp((r - i * .3) / 1); w.visible = k > 0 && k < 1; w.scale.setScalar(1 + k * 1.5); w.material.uniforms.uAlpha.value = (1 - k) * .8; }); }, end() { fresh(); this.draw(5.6); } };
  }

  // 6. The Game Hive: Maze and Brick Buster on a console with working buttons
  {
    // Maze follows the rules of Maze10.py: a new random maze each time, 90 seconds (hard mode), one point for each second left
    const GW = 21, GH = 11, CELL = 21, OX = 3.5, OY = 40, M = { grid: [], x: 1, y: 1, goal: [0, 0], time: 90, state: "demo", path: [], best: 0, wait: 0 };
    const wall = (x, y) => x < 0 || y < 0 || x >= GW || y >= GH || M.grid[y][x] === 1;
    const roads = (sx, sy) => { const far = {}, q = [[sx, sy]]; far[sx + "," + sy] = { d: 0 }; for (let i = 0; i < q.length; i++) { const [x, y] = q[i], me = far[x + "," + y]; [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([dx, dy]) => { const k = (x + dx) + "," + (y + dy); if (!wall(x + dx, y + dy) && !far[k]) { far[k] = { d: me.d + 1, from: [x, y] }; q.push([x + dx, y + dy]); } }); } return { far, q }; };
    function newMaze(state) {
      M.grid = Array.from({ length: GH }, () => Array(GW).fill(1)); const stack = [[1 + 2 * Math.floor(Math.random() * (GW - 1) / 2), 1 + 2 * Math.floor(Math.random() * (GH - 1) / 2)]]; M.grid[stack[0][1]][stack[0][0]] = 0;
      while (stack.length) { const [x, y] = stack[stack.length - 1], free = [[0, 2], [2, 0], [0, -2], [-2, 0]].filter(([dx, dy]) => M.grid[y + dy]?.[x + dx] === 1 && x + dx > 0 && y + dy > 0 && x + dx < GW - 1 && y + dy < GH - 1); if (!free.length) { stack.pop(); continue; } const [dx, dy] = free[Math.floor(Math.random() * free.length)]; M.grid[y + dy / 2][x + dx / 2] = 0; M.grid[y + dy][x + dx] = 0; stack.push([x + dx, y + dy]); }
      const { far, q } = roads(1, 1), good = q.filter(([x, y]) => far[x + "," + y].d >= 22), goal = (good.length ? good : q.slice(-1))[Math.floor(Math.random() * (good.length || 1))]; let p = goal; M.path = []; while (p) { M.path.unshift(p); p = far[p.join()].from; }
      Object.assign(M, { x: 1, y: 1, goal, time: 90, state, wait: 0, trail: [[1, 1]], moved: false });
    }
    const S = { x: 224, y: 210, vx: 120, vy: -150, p: 224, bricks: [], hits: 0 }, reset = () => { Object.assign(S, { x: 224, y: 215, vx: 118, vy: -152, hits: 0 }); S.bricks = Array.from({ length: 24 }, (_, i) => ({ x: 20 + (i % 8) * 52, y: 44 + Math.floor(i / 8) * 24, on: true, c: ["#ee7d1f", "#f0c04e", "#4fb08d"][Math.floor(i / 8)] })); }; reset(); newMaze("demo");
    let which = "maze", dir = null, next = 0, finger = null, glide = null, flash = 0; const hold = {};
    const pressed = add(place("console"), new T.PlaneGeometry(.36, .36), flat("#ffffff", 1, { map: glow, depthWrite: false }), 0, 0, .09); pressed.visible = false;
    const pad = { x: -1.3, y: .14 }, orangeB = { x: 1.2, y: -.04 }, darkB = { x: 1.42, y: .2 };
    const part = () => { const q = onPlane(game, 3.6, 1.7); if (!q) return null; const far = (b) => Math.hypot(q.x - b.x, q.y - b.y); if (far(pad) < .42) { const dx = q.x - pad.x, dy = q.y - pad.y; return { pad: Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, -Math.sign(dy)] }; } if (far(orangeB) < .17) return { button: "orange" }; if (far(darkB) < .17) return { button: "dark" }; return Math.abs(q.x) < .88 && Math.abs(q.y) < .55 ? { screen: [(q.x / 1.76 + .5) * 448, (.5 - q.y / 1.1) * 280] } : { body: true }; };
    const light = (x, y) => { pressed.position.x = x; pressed.position.y = y; flash = .22; };
    const mazeText = "Find the way from green to orange. Use the arrow keys, the D-pad or drag on the screen.", brickText = "Break every brick. Move with your mouse, your finger, the arrow keys or the D-pad.";
    const play = (g) => { which = g; act.used = true; act.keys = true; glide = null; if (g === "maze") { newMaze("play"); return mazeText; } reset(); return brickText; };
    function go(dx, dy) { if (M.state !== "play" || wall(M.x + dx, M.y + dy)) return false; M.x += dx; M.y += dy; M.moved = true; const n = M.trail.length; if (n > 1 && M.trail[n - 2][0] === M.x && M.trail[n - 2][1] === M.y) M.trail.pop(); else M.trail.push([M.x, M.y]);
      if (M.x === M.goal[0] && M.y === M.goal[1]) { const points = Math.ceil(M.time); M.state = "win"; M.points = points; M.best = Math.max(M.best, points); dir = finger = null; options.say("game-hive", `You win with ${points} points, one for each second left. Press the orange button for a new maze.`); } return true; }
    const act = acts["game-hive"] = { thumb: () => dir ? { side: 0, x: dir[0], y: -dir[1] } : flash > 0 ? { side: pressed.position.x > 0 ? 1 : 0, x: 0, y: -1 } : null, length: Infinity, still: 0, hint: game.getWorldPosition(new T.Vector3()), grab: true, start() { which = "maze"; act.keys = false; dir = finger = glide = null; newMaze("demo"); }, press: play, over: () => { const p = part(); return !!p && !p.body; },
      key(k, on) { if (!act.keys) return false; const d = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] }[k]; if (!d) return false; if (on) { if (!dir || dir[0] !== d[0] || dir[1] !== d[1]) { dir = d; next = 0; } } else if (dir && dir[0] === d[0] && dir[1] === d[1]) dir = null; return true; },
      down() { const p = part(); if (!p || p.body) return; act.used = true; act.keys = true;
        if (p.button === "orange") { light(orangeB.x, orangeB.y); return play(which); } if (p.button === "dark") { light(darkB.x, darkB.y); return play(which === "maze" ? "brick" : "maze"); }
        let text; if (which === "maze" && M.state !== "play") text = play("maze"); if (p.pad) { light(pad.x + p.pad[0] * .22, pad.y - p.pad[1] * .22); dir = p.pad; next = 0; } else { finger = p.screen; next = 0; glide = p.screen[0]; } return text || (which === "maze" ? mazeText : brickText); },
      move() { const p = part(); if (p?.screen) { if (finger) finger = p.screen; if (which === "brick") { glide = p.screen[0]; act.when = performance.now(); } } }, up() { dir = finger = null; },
      draw(t, dt) {
        flash = Math.max(0, flash - dt); pressed.visible = flash > 0; pressed.material.uniforms.uAlpha.value = flash * 3; const { x } = gameSheet; x.setTransform(1.5, 0, 0, 1.5, 0, 0);
        if (which === "maze") {
          next -= dt;
          if (M.state === "demo") { if (next <= 0) { next = .15; const n = M.path[M.trail.length]; if (n) { [M.x, M.y] = n; M.trail.push(n); } else if ((M.wait += .15) > 1.6) newMaze("demo"); } }
          else if (M.state === "play") { if (M.moved) M.time = Math.max(0, M.time - dt); if (M.time <= 0) { M.state = "over"; options.say("game-hive", "Time is up. Press the orange button to try a new maze."); }
            if (next <= 0 && dir) { go(...dir); next = .13; } else if (next <= 0 && finger) { const dx = finger[0] - (OX + (M.x + .5) * CELL), dy = finger[1] - (OY + (M.y + .5) * CELL), a = [Math.sign(dx), 0], b = [0, Math.sign(dy)], far = CELL * .6; const tries = Math.abs(dx) > Math.abs(dy) ? [Math.abs(dx) > far && a, Math.abs(dy) > far && b] : [Math.abs(dy) > far && b, Math.abs(dx) > far && a]; tries.some(q => q && go(...q)); next = .1; } }
          x.fillStyle = "#f7f2d6"; x.fillRect(0, 0, 448, 280); x.fillStyle = "#24584a"; x.fillRect(0, 0, 448, 32); x.fillStyle = "#fff"; face(x, 19, 750); x.fillText("Maze", 14, 23); face(x, 17, 600); x.textAlign = "right"; x.fillText(M.state === "demo" ? "Click to play" : `Time left ${Math.ceil(M.time)}`, 434, 22); if (M.best) { x.textAlign = "center"; x.fillText("Best " + M.best, 224, 22); } x.textAlign = "left";
          x.fillStyle = "#1a2422"; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (M.grid[j][i]) x.fillRect(OX + i * CELL - .3, OY + j * CELL - .3, CELL + .6, CELL + .6);
          x.strokeStyle = "rgba(47,163,107,.38)"; x.lineWidth = 6; x.lineCap = x.lineJoin = "round"; x.beginPath(); M.trail.forEach(([i, j]) => x.lineTo(OX + (i + .5) * CELL, OY + (j + .5) * CELL)); x.stroke();
          x.fillStyle = "#e4661b"; round(x, OX + M.goal[0] * CELL + 3, OY + M.goal[1] * CELL + 3, CELL - 6, CELL - 6, 3); x.fill(); x.fillStyle = "#23915c"; round(x, OX + M.x * CELL + 3, OY + M.y * CELL + 3, CELL - 6, CELL - 6, 3); x.fill();
          if (M.state === "win" || M.state === "over") { x.fillStyle = "rgba(20,32,30,.84)"; x.fillRect(0, 100, 448, 96); x.fillStyle = "#fff"; x.textAlign = "center"; face(x, 36, 800); x.fillText(M.state === "win" ? "You win!" : "Time's up!", 224, 144); face(x, 19, 600); x.fillText(M.state === "win" ? `${M.points} points` : "Try a new maze", 224, 176); x.textAlign = "left"; }
        } else {
          if (dir) glide = (glide ?? S.p) + dir[0] * dt * 420; const own = act.used && (dir || performance.now() - (act.when || 0) < 2600), goal = own && glide != null ? glide : S.x + Math.sin(t * 1.3) * 12; if (glide != null) glide = Math.min(406, Math.max(42, glide)); S.p = mix(S.p, Math.min(406, Math.max(42, goal)), 1 - Math.exp(-dt * 16)); if (dir) act.when = performance.now();
          for (let n = 0; n < 2; n++) { const d = Math.min(dt, .04) / 2; S.x += S.vx * d; S.y += S.vy * d; if (S.x < 8 || S.x > 440) { S.vx *= -1; S.x = Math.min(440, Math.max(8, S.x)); } if (S.y < 30) { S.vy = Math.abs(S.vy); } if (S.vy > 0 && S.y > 248 && S.y < 262 && Math.abs(S.x - S.p) < 46) { S.vy = -Math.abs(S.vy); S.vx = Math.max(-190, Math.min(190, (S.x - S.p) * 4.4 + S.vx * .25)); } if (S.y > 300) { S.x = S.p; S.y = 236; S.vy = -152; S.vx = 90; }
            for (const b of S.bricks) if (b.on && S.x > b.x - 6 && S.x < b.x + 52 && S.y > b.y - 6 && S.y < b.y + 24) { b.on = false; S.vy *= -1; S.hits++; break; } } if (S.hits === 24) { options.say("game-hive", "Every brick is gone. A new wall is up."); reset(); }
          x.fillStyle = "#14201e"; x.fillRect(0, 0, 448, 280); x.fillStyle = "#cfe0da"; face(x, 17, 650); x.fillText("Brick Buster", 14, 24); x.textAlign = "right"; x.fillText(String(S.hits * 10), 434, 24); x.textAlign = "left"; S.bricks.forEach(b => { if (b.on) { x.fillStyle = b.c; round(x, b.x, b.y, 46, 18, 4); x.fill(); } });
          x.fillStyle = "#f3f6f4"; round(x, S.p - 38, 254, 76, 11, 5); x.fill(); x.beginPath(); x.arc(S.x, S.y, 7, 0, 7); x.fill();
        } gameSheet.t.needsUpdate = true; }, end() { act.up(); act.keys = false; } };
  }

  // 7. SMS spam: a message falls into the tray that the model picks
  {
    const make = (spam) => { const s = sheet(256, 176), x = s.x; x.fillStyle = spam ? "#e9a23b" : "#f4f3ec"; x.fillRect(0, 0, 256, 176); x.strokeStyle = spam ? "#a9680f" : "#9fabaa"; x.lineWidth = 6; x.strokeRect(3, 3, 250, 170); x.beginPath(); x.moveTo(4, 6); x.lineTo(128, 100); x.lineTo(252, 6); x.stroke(); return flat("#fff", .3, { map: s.t }); };
    const mails = [0, 0, 1, 0, 1, 0].map(spam => { const m = add(world, new T.PlaneGeometry(1.5, 1.03), make(spam)), s = add(world, new T.PlaneGeometry(2, 1.5), flat("#0c1413", 1, { map: glow, depthWrite: false })); s.rotation.x = -Math.PI / 2; return { m, s, spam, from: 0, y: 0, tilt: 0 }; }), count = [0, 0];
    const land = (e, t) => { e.from = t; e.y = .25 + Math.min(8, count[e.spam]) * .035; e.tilt = (count[e.spam] % 3 - 1) * .05; e.z = 1.75 + (count[e.spam] % 2) * .16; count[e.spam]++; }, fresh = () => { count[0] = count[1] = 0; mails.forEach((e, i) => land(e, .2 + i * .72)); }; fresh();
    const trays = [box(-7.5, 0, .7, -5.5, .7, 3.5), box(-5.35, 0, .7, -3.35, .7, 3.5)], which = () => trays.findIndex(b => onBox(b)); let sample = 0;
    acts.spam = { length: 5.4, still: 5.4, hint: new T.Vector3(-5.42, .5, 2.1), start() { fresh(); this.length = 5.4; }, press() { fresh(); this.length = 5.4; return "Six example messages. Type your own above to test the real model."; }, over: () => which() >= 0,
      send(spam) { const t = this.t || 0, e = mails.filter(q => q.spam === +spam).sort((a, b) => a.from - b.from)[0]; land(e, t); this.length = Math.max(this.length, t + 1.4); this.used = true; }, tap() { const i = which(); if (i >= 0) return { example: i, number: sample++ }; },
      draw(t) { this.t = t; mails.forEach((e) => { const k = clamp((t - e.from) / 1.15), s = soft(k), { m } = e, x = e.spam ? -4.35 : -6.5; m.visible = e.s.visible = k > 0; m.position.set(mix(-5.43, x, soft(k * 1.25 - .25)), mix(4.4, e.y, s), mix(1.0, e.z, s)); m.rotation.set(mix(-.5, -Math.PI / 2, s), 0, Math.sin(k * Math.PI) * (e.spam ? -.22 : .22) + e.tilt * s); m.material.uniforms.uAlpha.value = clamp(k * 6); e.s.position.set(m.position.x, e.y - .02, e.z); e.s.material.uniforms.uAlpha.value = .35 * s * (k < 1 ? 1 : 0); }); }, end() { fresh(); this.draw(5.4); } };
  }

  // 8. SmartBill: each click prints a new bill with the prices and discount rules of the Java program
  {
    const a = D.anchors.printer, g = place("printer"), n = 16, geo = new T.PlaneGeometry(1.36, 1, 1, n), strip = add(g, geo, flat("#fff", .25, { map: billSheet.t }));
    const shelf = [["Rice", 100], ["Sugar", 50], ["Salt", 70], ["Oil", 30], ["Lentils", 120], ["Flour", 100], ["Oats", 150], ["Coffee", 600]], kinds = [["Regular", .05], ["Premium", .15]]; let turn = 0;
    const bill = (items, kind) => { const x = billSheet.x, sum = items.reduce((s, [i, q]) => s + shelf[i][1] * q, 0), rate = sum >= 150 ? kinds[kind][1] : 0, off = sum * rate, row = (l, r, y, w = 550, s = 27) => { face(x, s, w); x.fillText(l, 36, y); x.textAlign = "right"; x.fillText(r, 384, y); x.textAlign = "left"; };
      x.fillStyle = "#fbfaf5"; x.fillRect(0, 0, 420, 600); x.fillStyle = ink; face(x, 46, 750); x.fillText("SmartBill", 36, 76); face(x, 24, 550); x.fillText(kinds[kind][0] + " customer", 36, 110); items.forEach(([i, q], j) => row(`${shelf[i][0]} x ${q}`, (shelf[i][1] * q).toFixed(2), 166 + j * 44)); x.fillStyle = "#b9c2c1"; x.fillRect(36, 284, 348, 3); x.fillStyle = ink; row("Subtotal", sum.toFixed(2), 332); row(`Discount ${rate * 100}%`, off.toFixed(2), 376); row("Total, Tk", (sum - off).toFixed(2), 440, 750, 34); for (let i = 0, p = 36; p < 380; i++) { const w = [4, 9, 5, 12, 4, 7][(i + turn) % 6]; x.fillRect(p, 488, w, 62); p += w + [5, 4, 8, 4][i % 4]; } billSheet.t.needsUpdate = true;
      return `${kinds[kind][0]} customer, ${sum} Tk. ` + (rate ? `The bill is 150 Tk or more, so ${rate * 100}% comes off.` : "No discount, because the bill is under 150 Tk."); };
    const first = [[0, 2], [1, 1], [2, 1]], area = box(-10.9, 0, 1.4, -8.6, 1.1, 4.1), print = () => { turn++; const small = turn % 4 === 3, pool = small ? [[1, 1], [3, 2]] : [...shelf.keys()].sort(() => Math.random() - .5).slice(0, 3).map(i => [i, 1 + Math.floor(Math.random() * 3)]); return bill(pool, turn % 2); }; bill(first, 0);
    acts.smartbill = { length: 4.4, still: 4.4, share: 1, hint: new T.Vector3(-9.7, 1.0, 3.1), start() { turn = 0; bill(first, 0); }, press: () => print(), over: () => !!onBox(area), tap() { if (!onBox(area)) return; const s = print(); again(); return s; }, draw(t) {
      let k = 0; for (let i = 0; i < 7; i++) k += span(t, .3 + i * .5, .3 + i * .5 + .34) / 7; k *= this.share; const len = Math.max(.02, k * a.h * 1.08), p = geo.attributes.position, u = geo.attributes.uv; strip.visible = k > .001;
      for (let j = 0; j <= n; j++) { const s = (1 - j / n) * len, bend = s / 1.9, y = Math.sin(bend * .5) * s * .55, z = Math.cos(bend * .55) * s; for (let i = 0; i < 2; i++) { const q = j * 2 + i; p.setXYZ(q, (i - .5) * 1.36, y, z); u.setXY(q, i, 1 - (len - s) / (a.h * 1.08)); } } p.needsUpdate = u.needsUpdate = true; } };
  }

  // 9. Malware study: a file as a picture, before and after packing. Visitors can use their own file.
  {
    const SIZE = 72, canvasOf = (value) => { const c = document.createElement("canvas"); c.width = c.height = SIZE; const x = c.getContext("2d"), d = x.createImageData(SIZE, SIZE); for (let i = 0; i < SIZE * SIZE; i++) { const v = value(i % SIZE, Math.floor(i / SIZE), i); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); return c; };
    let s = 77; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, example = [canvasOf((i, y) => y < 7 ? 60 : y < 27 ? 90 + 60 * Math.sin(i * .9 + y * 1.7) + rnd() * 50 : y < 34 ? 14 : y < 52 ? 170 + 60 * ((i >> 2) + (y >> 1) & 1) - rnd() * 60 : y < 58 ? 28 : 110 + 90 * ((i * 3 + y * 5) % 16 < 5) * rnd()), canvasOf((i, y) => y < 5 ? 40 + 30 * (i % 8 < 4) : rnd() * 230 + 15)]; let pics = example, own = "";
    const area = () => onPlane(monitor, D.anchors.monitor.w, D.anchors.monitor.h);
    acts["malware-study"] = { length: 4.6, still: 4.6, hint: monitor.getWorldPosition(new T.Vector3()), start() { this.length = 4.6; }, over: () => !!area(), tap() { if (area()) return { file: true }; }, press() { pics = example; own = ""; return "An example. Choose a file of your own to see it as a picture."; },
      async file(f) { const data = new Uint8Array(await f.slice(0, 262144).arrayBuffer()), draw = (d) => canvasOf((_, __, i) => i < d.length ? d[i] : 22); let small = null; try { small = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); } catch {} pics = [draw(data), small ? draw(small) : example[1]]; own = f.name.length > 26 ? f.name.slice(0, 23) + "..." : f.name; again(); this.used = true; return small ? `The first ${Math.min(5184, data.length).toLocaleString("en")} bytes of ${own}, then the same data compressed, which is what a packer does. The file stays on your device.` : `The first bytes of ${own}. The file stays on your device.`; },
      draw(t) { const { x } = monitorSheet; x.fillStyle = "#17211f"; x.fillRect(0, 0, 1024, 576); x.imageSmoothingEnabled = false;
        pics.forEach((p, i) => { const a = 96 + i * 456, k = clamp((t - .3 - i * 1.9) / 1.7), rows = Math.floor(k * SIZE), step = 376 / SIZE; x.fillStyle = "#24302e"; x.fillRect(a, 96, 376, 376); if (rows) x.drawImage(p, 0, 0, SIZE, rows, a, 96, 376, rows * step); if (k > 0 && k < 1) { x.fillStyle = orange; x.fillRect(a, 96 + rows * step, 376, 5); } x.fillStyle = "#f1f5f4"; face(x, 31, 650); x.fillText(own ? i ? "After compression" : "Your file" : i ? "The same file, packed" : "A file drawn as a picture", a, 70); });
        x.imageSmoothingEnabled = true; x.fillStyle = "#a9bab5"; face(x, 25, 500); x.fillText(own || "Illustration. Not a real malware sample.", 96, 528); monitorSheet.t.needsUpdate = true; }, end() { acts.hero.draw(); } };
  }

  // 10. BMRev: a figure does a squat. Move over the screen to control it, and every full squat is counted.
  {
    const eye = add(place("camled"), new T.PlaneGeometry(.055, .055), flat("#3ddc97", 1), 0, 0, .012); eye.visible = false; let k = 0, want = null, when = 0, deep = false, squats = 0;
    const area = () => onPlane(monitor, D.anchors.monitor.w, D.anchors.monitor.h), steer = () => { const q = area(); if (q) { want = clamp((q.v - .22) / .5); when = performance.now(); acts.bmrev.used = true; } return !!q; };
    acts.bmrev = { get depth() { return k; }, length: Infinity, still: 1.6, grab: true, hint: monitor.getWorldPosition(new T.Vector3()), start() { eye.visible = true; want = null; deep = false; squats = 0; }, end() { eye.visible = false; acts.hero.draw(); }, over: () => !!area(), move: steer, down() { if (steer()) return "Move down for a squat and up to stand. A full squat is counted when you stand up again."; }, draw(time, dt) {
      const mine = want != null && performance.now() - when < 2600, auto = (1 - Math.cos(time * 1.15)) / 2; k = calm && !mine ? auto : mix(k, mine ? want : auto, 1 - Math.exp(-dt * (mine ? 9 : 5))); if (mine) { if (k > .82) deep = true; else if (deep && k < .2) { deep = false; squats++; options.say("bmrev", squats === 1 ? "One full squat. Go on." : `${squats} full squats.`); } } else deep = false;
      const { x } = monitorSheet, L = 106, rad = Math.PI / 180, shin = 30 * k * rad, thigh = 82 * k * rad, back = 38 * k * rad, arm = (12 + 78 * k) * rad; x.fillStyle = "#17211f"; x.fillRect(0, 0, 1024, 576);
      const ankle = [400, 486], knee = [ankle[0] + Math.sin(shin) * L, ankle[1] - Math.cos(shin) * L], hip = [knee[0] - Math.sin(thigh) * L, knee[1] - Math.cos(thigh) * L], neck = [hip[0] + Math.sin(back) * 126, hip[1] - Math.cos(back) * 126], elbow = [neck[0] + Math.sin(arm) * 62, neck[1] + Math.cos(arm) * 62 + 6], wrist = [elbow[0] + Math.sin(arm + .15) * 58, elbow[1] + Math.cos(arm + .15) * 58], head = [neck[0] + Math.sin(back * .5) * 44, neck[1] - Math.cos(back * .5) * 44], toe = [ankle[0] + 48, ankle[1] + 14], heel = [ankle[0] - 14, ankle[1] + 14];
      const path = (pts, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = "round"; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); }, skin = "#33453f"; path([[180, 516], [840, 516]], 3, "#4e645d");
      path([hip, neck], 62, skin); path([hip, knee, ankle], 44, skin); path([heel, toe], 24, skin); path([neck, elbow, wrist], 28, skin); x.fillStyle = skin; x.beginPath(); x.arc(...head, 34, 0, 7); x.fill(); path([head, neck, hip, knee, ankle, heel, toe, ankle], 4, orange); path([neck, elbow, wrist], 4, orange); x.fillStyle = "#fff"; [head, neck, hip, knee, ankle, heel, toe, elbow, wrist].forEach(p => { x.beginPath(); x.arc(...p, 7, 0, 7); x.fill(); });
      const a1 = Math.atan2(hip[1] - knee[1], hip[0] - knee[0]), a2 = Math.atan2(ankle[1] - knee[1], ankle[0] - knee[0]); let deg = Math.abs(a1 - a2) / rad; if (deg > 180) deg = 360 - deg; x.fillStyle = "#f1f5f4"; face(x, 82, 750); x.fillText(Math.round(deg) + "°", 640, 280); face(x, 30, 500); x.fillText("Knee angle", 642, 324); face(x, 48, 750); x.fillText(squats, 640, 416); face(x, 30, 500); x.fillText(squats === 1 ? "squat" : "squats", 640 + 34 * String(squats).length, 416); x.fillStyle = "#a9bab5"; face(x, 25, 500); x.fillText("Illustration, not output from the system", 520, 62); monitorSheet.t.needsUpdate = true; } };
  }

  // ---------- My hands: what they do at each project
  const hands = makeHands(T, scene, shared, look, { flat, glow, field }), A = D.anchors, P3 = (x, y, z) => new T.Vector3(x, y, z), onSheet = (o, a, u, v) => o.localToWorld(P3((u - .5) * a.w, (.5 - v) * a.h, .02)), byMouse = (n) => n === "malware-study" || n === "bmrev";
  let pointAt = null, press = 0, back = 0; const qrFace = place("qr"), certFace = place("cert"), mouseAt = P3(2.30, .30, 1.55), qa = P3(), qb = P3();
  // While the first animation of a project plays, the finger shows it: [point, how, distance]
  const show = {
    "network-labs": (t) => t > 3.3 && t < 5 && [acts["network-labs"].line("c1", .46), "down", Math.abs(t - 4.25) < .22 ? 0 : .3],
    gobuddy: (t) => t > .1 && t < 3.9 && [onSheet(phone, A.phone, ...acts.gobuddy.tip(t)), "in", 0],
    attendx: (t) => t > 2.6 && t < 3.9 && [P3(6.12, .04, .02), "down", Math.abs(t - 3.2) < .2 ? 0 : .4],
    detector: (t) => t > .1 && t < 4 && [P3(t < 1.9 ? 7.6 : 9.55, .85, -1.74), "in", .3],
    "smart-task": (t) => { const i = [.5, 1.45, 2.4].findIndex(a => t < a + .5); return i >= 0 ? [onSheet(notes, A.notes, .13, (198 + i * 124) / 800), "down", Math.abs(t - [.5, 1.45, 2.4][i] - .15) > .24 ? .3 : 0] : t > 2.9 && t < 4.4 && [P3(10.75, .60, .35), "down", Math.abs(t - 3.65) > .16 ? .4 : 0]; },
    smartbill: (t) => t < .8 && [P3(-9.05, 1.0, 3.45), "down", t > .15 && t < .45 ? 0 : .35]
  };
  // What is under the pointer: something upright, something on the desk, or the desk itself
  function surface(name) {
    let best = null, d = 1e9; const keep = (p, how) => { const q = p.distanceTo(ray.origin); if (q < d) { d = q; best = [p.clone(), how]; } }, plane = (o, a, how) => { const q = onPlane(o, a.w, a.h); if (q) keep(o.localToWorld(P3(q.x, q.y, .02)), how); }, solid = (b, how) => { if (ray.intersectBox(b, hit)) keep(hit, how); };
    if (name === "gobuddy") plane(phone, A.phone, "in"); if (name === "attendx") { plane(qrFace, A.qr, "in"); plane(certFace, A.cert, "down"); } if (name === "smart-task") { plane(notes, A.notes, "down"); solid(box(10.35, 0, -.05, 11.15, .60, .75), "down"); }
    if (name === "detector") [7.75, 9.75].forEach(x => solid(box(x - .75, 0, -2.9, x + .75, 1.75, -1.8), "in")); if (name === "smartbill") solid(box(-10.8, 0, 1.6, -8.6, .98, 4.1), "down"); if (name === "spam") solid(box(-7.5, 0, .7, -3.35, .5, 3.5), "down");
    if (!best && ray.direction.y < 0) { const p = P3().copy(ray.origin).addScaledVector(ray.direction, -ray.origin.y / ray.direction.y); if (Math.abs(p.x) < 11.4 && p.z > -3.4 && p.z < 4.4) best = [p, "down"]; } return best;
  }
  // The shoulder is always outside the picture: under its lower edge, as far away as an arm is long
  function shoulder(x, near) { qa.set((left / W) + x * (1 - left / W), -1.42, .5).unproject(camera).sub(camera.position).normalize(); const k = qb.copy(near).sub(camera.position).dot(qa), miss = qb.copy(camera.position).addScaledVector(qa, k).distanceTo(near), pull = Math.sqrt(Math.max(0, 5.6 * 5.6 - miss * miss)); let go = Math.max(2, k - pull); if (camera.position.y + qa.y * go < 1.9 && qa.y < 0) go = Math.max(1.5, (1.9 - camera.position.y) / qa.y); return camera.position.clone().addScaledVector(qa, go); }
  const rest3 = (i, p, f, pose, S, extra) => ({ p, f: f.normalize(), n: P3(0, 1, 0), pose, S, ...extra });
  function work(dt, t, name, a) {
    press = Math.max(0, press - dt); const [L, R] = hands.arms; L.goal = R.goal = null; if (options.view || name === "hero" || lite && !a?.used) return false;
    if (name === "game-hive") {                                                                  // both hands hold the console, the thumbs press
      const c = game.matrixWorld, x = P3().setFromMatrixColumn(c, 0), y = P3().setFromMatrixColumn(c, 1), z = P3().setFromMatrixColumn(c, 2), o = P3().setFromMatrixPosition(c), push = acts["game-hive"].thumb();
      [0, 1].forEach(i => { const s = i ? 1 : -1, f = P3().copy(y).multiplyScalar(.93).addScaledVector(x, -s * .20).addScaledVector(z, -.10), n = P3().copy(x).multiplyScalar(s * .62).addScaledVector(z, .78), p = P3().copy(o).addScaledVector(x, s * 1.93).addScaledVector(y, -1.02).addScaledVector(z, -.02), hit2 = push && push.side === i; hands.arms[i].goal = { p, f: f.normalize(), n: n.normalize(), pose: "hold", S: shoulder(s * .62, p), bend: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, hit2 ? push.x * .18 : 0, hit2 ? .30 : 0, hit2 ? .15 : 0], speed: 14 }; });
      return press > 0 || !!push;
    }
    if (name === "hero" || byMouse(name)) {                                                      // typing, or one hand on the mouse
      const run = name === "hero" ? !calm && (t - arrived) / 1000 < 5.5 : false, k = run ? t / 1000 : 0, tap = (q) => run ? Math.max(0, Math.sin(k * 8.5 + q * 2.1) * Math.sin(k * 3.1 + q)) * .34 : 0, bend = (o) => [tap(o), 0, 0, tap(o + 2), 0, 0, tap(o + 4), 0, 0, tap(o + 6), 0, 0, 0, tap(o + 1), 0];
      const pl = P3(-1.35 + (run ? Math.sin(k * 1.3) * .10 : 0), .62, 2.75); L.goal = rest3(0, pl, P3(.14, -.05, -1), "type", shoulder(-.42, pl), { bend: bend(0), speed: 9 });
      if (name === "hero") { const pr = P3(.95 + (run ? Math.cos(k * 1.1) * .10 : 0), .62, 2.75); R.goal = rest3(1, pr, P3(-.14, -.05, -1), "type", shoulder(.42, pr), { bend: bend(9), speed: 9 }); }
      else { const pr = mouseAt.clone().add(P3(.14 + mouse.sx * .10, .36, 1.22 + mouse.sy * .10)); R.goal = rest3(1, pr, P3(-.10, -.06, -1), "mouse", shoulder(.62, pr), { tight: true, bend: press > 0 ? [.22, .1] : null, speed: 12 }); } return run || press > 0;
    }
    const first = a && !a.used && clock >= 0 && !calm && show[name]?.(clock), q = pointAt || first; let S, f;
    if (q) { qa.copy(q[0]).project(camera); S = shoulder(Math.min(name === "detector" ? .62 : 1.25, Math.max(.45, (qa.x * W / 2 + W / 2 - left) / (W - left) * 2 - 1 + .62)), q[0]); f = hands.finger(1, q[0], q[1], S, pointAt ? press > 0 ? 0 : .26 : q[2] || 0); R.goal = { ...f, S, speed: press > 0 ? 20 : pointAt ? 14 : 9 }; }
    else if (name === "spam" && a && !a.used && clock < 5) { const i = Math.min(5, Math.max(0, Math.floor((clock - .1) / .72))), x = -5.42 + [-.75, -.75, .9, -.75, .9, -.75][i], p = P3(x + .3, 1.9 - Math.sin(Math.min(1, ((clock - .1) % .72) / .5) * Math.PI) * .4, 3.5); R.goal = rest3(1, p, P3(-.15, -.16, -1), "rest", shoulder(.55, p), { speed: 8 }); }
    return press > 0;
  }
  function follow(px, py) { const n = names[active]; if (!ready || !n || n === "hero" || n === "game-hive" || byMouse(n)) { pointAt = null; return; } aim(px, py); pointAt = surface(n); }

  // ---------- Me: I sit in front of the desk. A visitor can walk with me (js/person.js)
  let person = null, roam = false, greeted = false, nearId = null, shown = null, headAt = P3(), talk = false; const SEAT = [-4.9, 8.4, -.06], shelfX = { smartbill: -9.7, "network-labs": -7.7, spam: -5.6, gobuddy: -3.7, "malware-study": -.9, bmrev: 1.3, "game-hive": 3.7, attendx: 5.6, detector: 8.1, "smart-task": 10.2 };
  async function addPerson() {
    if (!window.PERSON) await new Promise((ok, bad) => { const e = document.createElement("script"); e.src = "js/person-model.js?v=5"; e.onload = ok; e.onerror = bad; document.head.append(e); });
    const p = makePerson(T, scene, shared, look, { flat, glow, ready: (t) => renderer.initTexture(t) }); await p.load(); p.sitAt(...SEAT); p.update(0, true); person = p; p.visible(step < .3); if (options.view) p.now(); wake(); return p;
  }
  // Which project is next to him?
  function beside() { const m = person.me; if (m.state !== "stand" && m.state !== "walk" || m.z > 9.6 || m.z < 5) return null; let best = null, d = 1.5; for (const k in shelfX) { const q = Math.abs(shelfX[k] - (m.x - 1.7)); if (q < d) { d = q; best = k; } } return best; }
  function live(dt) {
    if (!person) return false; const home = names[active] === "hero" && step < .3; person.visible(home || options.view); if (!home && roam) { roam = false; person.reset(); options.walk?.(false); }
    if (home && !greeted && !options.view) { greeted = true; if (!calm) person.wake(6); if (!calm && !lite) setTimeout(() => { person.wave(); wake(); }, 350); options.hello?.(); }
    if (home && !options.view) { person.head(headAt); if (gazeOn) { const k = (headAt.z + 14 - ray2.o.z) / (ray2.d.z || -1), x = ray2.o.x + ray2.d.x * k - headAt.x, y = ray2.o.y + ray2.d.y * k - headAt.y; person.look(Math.atan2(x, 14), -Math.atan2(y, 18)); } else { qa.copy(camera.position).sub(headAt); person.look(Math.atan2(qa.x, qa.z), -Math.atan2(qa.y, Math.hypot(qa.x, qa.z)) * .6); } }
    const busy = person.update(dt, (calm || lite) && !person.busy); if (home && roam) { const n = shown || (person.busy && !person.showing && person.me.state !== "walk" ? nearId : beside()); if (n !== nearId) { nearId = n; options.near?.(n); } } return busy;
  }
  let gazeOn = false; const ray2 = { o: P3(), d: P3() };
  function onPerson(px, py) { if (!person || step > .3) return 0; aim(px, py); const m = person.me, up2 = person.up ? 17.4 : 14.2; return onBox(box(m.x - 2.4, -7.4, m.z - 2, m.x + 2.4, -7.4 + up2, m.z + (person.up ? 2 : 3.4))); }

  // ---------- Camera stops: look at (x, y, z), turn, tilt, and the width and height that must fit
  const stops = {
    hero: [-.7, -1.5, 1.5, -.20, .33, 26.5, 18.6], near: [-3.2, .2, 4.2, -.14, .30, 15.5, 16.6], "network-labs": [-8.3, .2, -.7, .05, .84, 8.0, 6.8], gobuddy: [-4.35, 1.05, -1.2, .02, .40, 5.0, 5.0], attendx: [5.1, .75, -.9, -.10, .56, 5.6, 5.0], detector: [8.75, 1.1, -1.9, -.08, .38, 6.2, 5.4],
    "smart-task": [9.3, .1, 1.9, -.06, .88, 5.8, 5.4], "game-hive": [4.72, .30, 2.70, -.04, .84, 5.0, 3.8], spam: [-5.42, .55, 2.2, .06, .68, 6.0, 5.8], smartbill: [-9.5, 1.15, 2.7, .10, .52, 5.2, 5.2], "malware-study": [.35, 2.0, -.9, .0, .34, 8.4, 7.6], bmrev: [.35, 2.05, -.9, -.04, .32, 8.6, 7.7]
  };
  // While someone walks with me, the camera goes along
  function walkView() { const m = person.me, thin = !left && W < 620; return thin ? [m.x * .86, 2.6, 3.2, -.10, .34, 17, 22] : [m.x * .33 + .2, 0, 2.6, -.12, .38, 33, 21]; }
  const names = options.ids, table = names.map(n => options.view || stops[n]), now = [], speed = new Array(7).fill(0), pose = new Array(7), to = new T.Vector3(), eye = new T.Vector3();
  let W = 0, H = 0, left = 0, dpr = Math.min(devicePixelRatio || 1, 2), covered = false, ready = false;
  function distance(p) { const t = 2 * Math.tan(camera.fov * Math.PI / 360), w = W - left; return Math.max(p[5] / (t * w / H), p[6] / t); }
  function target(step) {                                                  // step 2.4 = between project 2 and 3
    if (names[0] === "hero" && !options.view) table[0] = roam || person?.up ? walkView() : !left && W < 620 ? stops.near : stops.hero;
    const i = Math.min(names.length - 1, Math.max(0, Math.floor(step))), j = Math.min(names.length - 1, i + 1), k = soft((step - i - .22) / .56), a = table[i], b = table[j];
    for (let q = 0; q < 5; q++) pose[q] = mix(a[q], b[q], k);
    const far = Math.hypot(a[0] - b[0], a[2] - b[2]); pose[5] = mix(distance(a), distance(b), k) + Math.sin(k * Math.PI) * far * (i ? .42 : 0); pose[6] = 0; return pose;
  }
  function size() {
    const r = canvas.parentNode.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height), l = options.left(w); if (!w || !h || (w === W && h === H && l === left)) return false;
    W = w; H = h; left = l; covered = false; renderer.setScissorTest(false); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.setViewOffset(W, H, -left / 2, 0, W, H); now.length = 0; return true;
  }

  // ---------- One loop. It sleeps when nothing moves.
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }; let step = 0, mode = 0, wantMode = 0, active = -1, clock = 0, last = 0, awake = false, visible = true, lite = false, resumeAt = 0, arrived = 0;
  const hintRing = (() => { const s = sheet(256, 256); s.x.strokeStyle = "#fff"; s.x.lineWidth = 12; s.x.beginPath(); s.x.arc(128, 128, 118, 0, 7); s.x.stroke(); const m = add(world, new T.PlaneGeometry(1, 1), flat("#ff9a3d", 1, { map: s.t, depthTest: false, depthWrite: false })); m.visible = false; m.renderOrder = 6; facing.push(m); return m; })();
  function again() { clock = 0; resumeAt = 0; wake(); }
  // Point at (px, py) on the picture and ask the project on the screen
  function aim(px, py) { cursor.x = px; cursor.y = py; const v = hit.set(px / W * 2 - 1, 1 - py / H * 2, .5).unproject(camera); ray.origin.copy(camera.position); ray.direction.copy(v.sub(camera.position)).normalize(); }
  function ask(what, px, py) { const a = active >= 0 && acts[names[active]]; if (!ready || !a || !a[what]) return null; aim(px, py); if (what === "tap" || what === "down") { if (clock === -1) clock = Number.isFinite(a.length) ? a.still : 0; } const r = a[what](); if (r && what !== "over" && what !== "move") { a.used = true; } wake(); return r || null; }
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
    const at = Math.round(step); if (at !== active && Math.abs(step - at) < .36) { if (active >= 0) finish(active); active = at; const a = acts[names[at]]; clock = 0; resumeAt = t + 250; a.used = false; a.start?.(); arrived = t; pointAt = null; options.stop?.(names[at], !!a.grab); }
    const a = active >= 0 && acts[names[active]]; if (a && a.length) { if ((calm || lite) && !a.used) { if (clock !== -1) { a.draw(a.still, .016); clock = -1; } } else if (clock < a.length) { if (t > resumeAt) clock += dt; a.draw(Math.min(clock, a.length), dt); moving = true; } }
    const bill = acts.smartbill, room = names[active] === "hero" || names[active] === "smartbill" ? 1 : 0; if (bill.share !== room) { bill.share = calm ? room : room ? Math.min(1, bill.share + dt * 1.6) : Math.max(0, bill.share - dt * 1.6); if (names[active] !== "smartbill") bill.draw(bill.still); moving = true; }      // the receipt goes back in when it would hide the routers
    camera.updateMatrixWorld(); if (work(dt, t, names[active], a)) moving = true; if (hands.update(dt, calm || lite)) moving = true; if (live(dt)) moving = true;
    // A ring shows where to click, two times, until the visitor does it
    const since = (t - arrived) / 1000 - (a && a.hint ? Math.min(2.2, a.length) : 0), show = a && a.hint && !a.used && !calm && !lite && since > 0 && since < 3.2; hintRing.visible = !!show && !options.view; if (show) { const k = since % 1.6 / 1.3; hintRing.position.copy(a.hint); hintRing.scale.setScalar(.5 + k * now[6 - 1] * .045); hintRing.material.uniforms.uAlpha.value = k < 1 ? (1 - k) * .9 : 0; moving = true; }
    // Draw
    const yaw = now[3] + mouse.sx * .09, tilt = now[4] + mouse.sy * .045, d = now[5]; to.set(now[0], now[1], now[2]); eye.set(Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)).multiplyScalar(d).add(to); camera.position.copy(eye); camera.lookAt(to); camera.near = Math.max(.5, d - 22); camera.far = d + 60; camera.updateProjectionMatrix(); facing.forEach(m => { m.quaternion.copy(camera.quaternion); if (m.parent !== world && m.parent !== scene) { m.parent.getWorldQuaternion(q0); m.quaternion.premultiply(q0.invert()); } });
    const hide = left && step >= 1; if (hide !== covered) { covered = hide; renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(hide); if (hide) renderer.setScissor(left, 0, W - left, H); }
    if (person && talk && names[active] === "hero") { person.head(headAt).project(camera); options.place?.((headAt.x + 1) / 2 * W, (1 - headAt.y) / 2 * H); }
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
  const boxes = Object.entries(areas).map(([n, b]) => [n, box(...b)]);
  function pick(px, py) { if (!ready) return null; aim(px, py); let best = null, near = 1e9; boxes.forEach(([n, b]) => { const q = onBox(b); if (q && q < near) { near = q; best = n; } }); return best; }

  return {
    async start() { size(); await Promise.all([load(), hands.load()]); Object.values(acts).forEach(a => rest(a)); acts.hero.draw(); acts["game-hive"].draw(0, 0); ready = awake = true; frame(performance.now()); measure(); wake(); if (!options.noPerson) addPerson().catch((e) => console.warn("The character did not load", e)); },
    scroll(s) { if (s !== step) { step = s; wake(); } }, resize() { if (size()) wake(); }, night(on, now2) { wantMode = on ? 1 : 0; if (now2) mode = wantMode; wake(); },
    pointer(x, y) { mouse.x = x; mouse.y = y; wake(); },
    play(name, extra) { const a = acts[name], at = names.indexOf(name); if (active !== at) { if (active >= 0) finish(active); active = at; a.start?.(); arrived = performance.now(); options.stop?.(name, !!a.grab); } a.used = true; if (a.hint && name !== "game-hive") { pointAt = [a.hint.clone(), name === "gobuddy" || name === "attendx" || name === "detector" ? "in" : "down"]; press = .3; clearTimeout(back); back = setTimeout(() => { pointAt = null; wake(); }, 900); } const text = a.press?.(extra); if (Number.isFinite(a.length)) again(); else { if (clock === -1) clock = 0; wake(); } return text; },
    // A click: first the finger touches the thing, then it works
    touch(x, y, done) { const a = acts[names[active]]; if (!a?.tap || !a.over || !ask("over", x, y)) return; follow(x, y); press = .45; clearTimeout(back); wake(); if (calm || lite || byMouse(names[active])) { done(ask("tap", x, y)); return; } const from = performance.now(), at = active, wait = () => { if (active !== at) return; const h = hands.arms[1]; if ((h.far < .16 && performance.now() - from > 70) || performance.now() - from > 420) { press = .18; done(ask("tap", x, y)); } else requestAnimationFrame(wait); }; requestAnimationFrame(wait); },
    follow(x, y) { follow(x, y); wake(); }, unfollow() { if (pointAt) { pointAt = null; wake(); } }, down: (x, y) => ask("down", x, y), move: (x, y) => ask("move", x, y), over: (x, y) => ask("over", x, y), up() { acts[names[active]]?.up?.(); }, key(k, on) { const used = !!acts[names[active]]?.key?.(k, on); if (used) wake(); return used; },
    quiet() { const a = acts[names[active]]; if (a?.key) { a.keys = false; a.up(); } },
    send(spam) { acts.spam.send(spam); wake(); }, file: (f) => acts["malware-study"].file(f),
    // Me: walk, wave, sit down, go to a project
    walk(on) { if (!person) return false; shown = null; if (on) { roam = true; nearId = null; person.stand(); } else { person.sit(); } person.wake(1); wake(); return true; }, get walking() { return roam; }, seated() { roam = false; wake(); }, steer(x, z) { if (x || z) shown = null; person?.steer(x, z); wake(); }, wave() { person?.wave(); wake(); }, talk(on) { talk = on; wake(); }, onPerson,
    ground(x, y) { if (!person) return; shown = null; aim(x, y); const k = (-7.4 - ray.origin.y) / ray.direction.y; const t = -ray.origin.y / ray.direction.y, dx = ray.origin.x + ray.direction.x * t, dz = ray.origin.z + ray.direction.z * t; if (Math.abs(dx) < 11.6 && dz > -4.4 && dz < 4.3) person.go(dx, 7.2); else if (k > 0) person.go(Math.max(-15, Math.min(15, ray.origin.x + ray.direction.x * k)), Math.max(-8, Math.min(11.6, ray.origin.z + ray.direction.z * k))); wake(); },
    visit(n) { if (!person || !(n in shelfX)) return; shown = null; person.go(Math.min(14.6, shelfX[n] + 1.7), 7.3, () => { person.point(); shown = nearId = n; options.near?.(n); }, -.85); wake(); },
    watch(x, y) { gazeOn = x != null; if (gazeOn && ready) { aim(x, y); ray2.o.copy(ray.origin); ray2.d.copy(ray.direction); } wake(); }, get person() { return person; }, addPerson,
    field, show(on) { visible = on; if (on) wake(); }, pick, hands, get current() { return names[active]; }, camera, renderer, debug: () => ({ step, active, clock, awake, dpr, lite, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles })
  };
}
