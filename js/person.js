// My 3D character. He sits on the chair, greets the visitor, and walks around the desk when someone controls him.
// The movements are real recorded human movements. 10 units = 1 metre, like the desk.
function makePerson(T, scene, shared, look, tools) {
  const UP = new T.Vector3(0, 1, 0), M = window.PERSON, N = M.bones.length, id = (n) => M.bones.indexOf("Bip01 " + n), FLOOR = -7.4, SIZE = 10, clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), soft = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const raw = atob(M.bin), bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i); M.bin = null;
  const kinds = { i2: Int16Array, u2: Uint16Array, i1: Int8Array, u1: Uint8Array }, read = (part, k) => { const [at, n, kind] = M.parts[part][k], K = kinds[kind]; return new K(bytes.buffer, at, n); };

  // ---------- The picture on the body, with day and night light
  const skinPicture = { value: null }, hairPicture = { value: null }, fade = { value: 0 }, bones = new Float32Array(N * 12);
  const vertex = (kind) => `${kind === "chair" ? "attribute vec4 paint; varying vec4 vPaint;" : `uniform vec4 uB[${N * 3}]; varying vec2 vUv;`} ${kind === "body" ? "attribute vec4 bone, weight;" : ""} ${kind === "hair" ? "" : "attribute float shine;"} uniform float uS; varying vec3 vN, vW; varying float vS;
    void main(){ vec4 p = vec4(position * uS, 1.); vec3 n = normal;
      ${kind === "chair" ? "vPaint = paint;" : `vUv = uv; vec4 a = vec4(0.), b = vec4(0.), c = vec4(0.); ${kind === "hair" ? `a = uB[${id("Head") * 3}]; b = uB[${id("Head") * 3 + 1}]; c = uB[${id("Head") * 3 + 2}];` : "ivec4 k = ivec4(bone + .5) * 3; a = uB[k.x] * weight.x + uB[k.y] * weight.y + uB[k.z] * weight.z + uB[k.w] * weight.w; b = uB[k.x + 1] * weight.x + uB[k.y + 1] * weight.y + uB[k.z + 1] * weight.z + uB[k.w + 1] * weight.w; c = uB[k.x + 2] * weight.x + uB[k.y + 2] * weight.y + uB[k.z + 2] * weight.z + uB[k.w + 2] * weight.w;"} p = vec4(dot(a, p), dot(b, p), dot(c, p), 1.); n = vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n));`}
      vS = ${kind === "hair" ? ".28" : "shine"}; vec4 w = modelMatrix * p; vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const fragment = (kind) => `precision highp float; ${look} uniform float uFade; ${kind === "chair" ? "varying vec4 vPaint;" : "uniform sampler2D uMap; varying vec2 vUv;"} varying vec3 vN, vW; varying float vS;
    vec3 lamp(vec3 at, vec3 c, vec3 n, float size){ vec3 d = at - vW; float r = length(d); return c * smoothstep(-.45, 1., dot(n, d / r)) / (1. + r * r / size); }
    void main(){
      if (uFade < 1. && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) >= uFade) discard;
      ${kind === "chair" ? "vec3 tone = vPaint.rgb; float ao = vPaint.a;" : "vec4 t = texture2D(uMap, vUv); vec3 tone = t.rgb; float ao = 1.;"} ${kind === "hair" ? "if (t.a < .5) discard;" : ""}
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW), L = normalize(vec3(-.42, .76, .50)); ${kind === "hair" ? "if (dot(n, v) < 0.) n = -n;" : ""}
      vec3 base = pow(tone, vec3(2.2)); float k = dot(n, L), h = n.y * .5 + .5, s3 = smoothstep(-.55, 1., k), low = smoothstep(-7.6, -3., vW.y);
      vec3 day = base * (mix(vec3(.46, .43, .41), vec3(.70, .73, .78), h) * ao + s3 * vec3(.98, .91, .83) * mix(ao, 1., .3)) * mix(.80, 1., low);
      vec3 night = base * (mix(vec3(.13, .115, .11), vec3(.24, .235, .25), h) * ao + (lamp(vec3(-7.6, 4.6, 1.2), vec3(1.5, .95, .52), n, 60.) + lamp(vec3(7., 2.6, 1.6), vec3(1.3, .78, .40), n, 60.) + s3 * vec3(.62, .52, .43)) * mix(ao, 1., .3)) * mix(.75, 1., low);
      vec3 H = normalize(L + v); float s = pow(max(dot(n, H), 0.), ${kind === "hair" ? "22." : "42."}) * vS * ${kind === "hair" ? ".10" : ".42"}, rim = pow(1. - clamp(dot(n, v), 0., 1.), 4.) * ${kind === "hair" ? ".012" : ".05"} * ao;
      day += s + rim; night += s * vec3(.55, .40, .26) + rim * vec3(.75, .48, .28);
      gl_FragColor = vec4(screen(film(mix(day, night, uMode))) + grain(gl_FragCoord.xy) / 255., 1.);
    }`;
  const man = new T.Group(), chair = new T.Group(), turn = new T.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1); scene.add(man, chair); man.visible = chair.visible = false;
  const mesh = (kind, group, map) => {
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(read(kind, "position"), 3, true)); g.setAttribute("normal", new T.BufferAttribute(read(kind, "normal"), 4, true)); if (map) g.setAttribute("uv", new T.BufferAttribute(read(kind, "uv"), 2, true)); else g.setAttribute("paint", new T.BufferAttribute(read(kind, "paint"), 4, true));
    if (kind === "body") { g.setAttribute("bone", new T.BufferAttribute(read(kind, "bone"), 4, false)); g.setAttribute("weight", new T.BufferAttribute(read(kind, "weight"), 4, true)); } if (kind !== "hair") g.setAttribute("shine", new T.BufferAttribute(read(kind, "shine"), 1, true)); g.setIndex(new T.BufferAttribute(read(kind, "index"), 1));
    const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: vertex(kind), fragmentShader: fragment(kind), side: T.DoubleSide, uniforms: { uMode: shared.uMode, uS: { value: M.scale }, uB: { value: bones }, uMap: map || { value: null }, uFade: fade } })); m.frustumCulled = false; m.renderOrder = -3; m.matrixAutoUpdate = false; m.matrix.makeScale(SIZE, SIZE, SIZE).multiply(turn); group.add(m); return m;
  };
  mesh("body", man, skinPicture); mesh("hair", man, hairPicture); mesh("chair", chair, null);
  const shade = (w, d, a) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), tools.flat("#0c1413", 1, { map: tools.glow, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.userData.a = a; m.renderOrder = -4; m.visible = false; scene.add(m); return m; }, underMan = shade(6.4, 5.4, .42), underChair = shade(10, 9, .50);

  // ---------- Movements
  const rest = M.rest.map(r => ({ r: [0, 1, 2, 4, 5, 6, 8, 9, 10].map(i => r[i]), p: [r[3], r[7], r[11]] })), offset = rest.map((b, i) => { const q = M.parent[i]; if (q < 0) return [0, 0, 0]; const a = rest[q], d = [0, 1, 2].map(k => b.p[k] - a.p[k]); return [0, 1, 2].map(k => a.r[k] * d[0] + a.r[3 + k] * d[1] + a.r[6 + k] * d[2]); });
  const clips = Object.fromEntries(Object.entries(M.clips).map(([n, c]) => [n, { ...c, q: read("clip_" + n, "q"), long: (n === "sit" || n === "stand" || n === "walk" ? c.n : c.n - 1) / c.fps, loop: n === "sit" || n === "stand" || n === "walk" }]));
  const Q = new Float32Array(N * 4), root = [0, 0, 0], from = { q: new Float32Array(N * 4), root: [0, 0, 0], k: 1 }, W = new Float32Array(N * 9), P = new Float32Array(N * 3);
  const rightArm = M.bones.map((n) => / R (Clavicle|UpperArm|Forearm|Hand|Finger)/.test(n) ? 1 : 0), HEAD = id("Head"), NECK = id("Neck"), EYES = [id("L Eye"), id("R Eye")].map((_, i) => id(i ? "REye" : "LEye")), LIDS = [id("REyeBlinkTop"), id("LEyeBlinkTop")];
  // Read second t of a movement and mix it over the present pose. "mask" says which bones take part.
  function lay(name, t, k = 1, mask = null) {
    const c = clips[name], x = c.loop ? ((t % c.long) + c.long) % c.long * c.fps : clamp(t * c.fps, 0, c.n - 1), a = Math.floor(x) % c.n, b = c.loop ? (a + 1) % c.n : Math.min(c.n - 1, a + 1), f = x - Math.floor(x);
    for (let i = 0; i < N; i++) { const w = k * (mask ? mask[i] : 1); if (!w) continue; const p = a * N * 4 + i * 4, r = b * N * 4 + i * 4, o = i * 4; let s = 0; for (let j = 0; j < 4; j++) s += c.q[p + j] * c.q[r + j]; s = s < 0 ? -1 : 1; let v = [0, 0, 0, 0], d = 0; for (let j = 0; j < 4; j++) { v[j] = (c.q[p + j] * (1 - f) + c.q[r + j] * f * s) / 32767; d += v[j] * Q[o + j]; } d = d < 0 ? -1 : 1; let l = 0; for (let j = 0; j < 4; j++) { v[j] = w >= 1 ? v[j] : Q[o + j] * (1 - w) + v[j] * d * w; l += v[j] * v[j]; } l = 1 / Math.sqrt(l || 1); for (let j = 0; j < 4; j++) Q[o + j] = v[j] * l; }
    if (!mask) for (let j = 0; j < 3; j++) { const v = c.root[a][j] * (1 - f) + c.root[b][j] * f; root[j] = root[j] * (1 - k) + v * k; }
  }
  // Turn every bone, from the hips outwards
  const gaze = { yaw: 0, pitch: 0, wantYaw: 0, wantPitch: 0 }; let blink = 0;
  const turnBone = (o, yaw, pitch) => { const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); for (let k = 0; k < 3; k++) { const x = W[o + k], y = W[o + 3 + k], z = W[o + 6 + k], y1 = cp * y - sp * z, z1 = sp * y + cp * z; W[o + k] = c * x - s * y1; W[o + 3 + k] = s * x + c * y1; W[o + 6 + k] = z1; } };
  function bend() {
    let neck = null;
    for (let i = 0; i < N; i++) {
      const o = i * 4, x = Q[o], y = Q[o + 1], z = Q[o + 2], w = Q[o + 3], L = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)], q = M.parent[i], at = i * 9;
      if (q < 0) { for (let k = 0; k < 9; k++) W[at + k] = L[k]; P[i * 3] = root[0]; P[i * 3 + 1] = root[1]; P[i * 3 + 2] = root[2]; }
      else { const plain = q === NECK && i !== HEAD && neck, A = plain || W, a = plain ? 0 : q * 9; for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) W[at + r * 3 + c] = A[a + r * 3] * L[c] + A[a + r * 3 + 1] * L[3 + c] + A[a + r * 3 + 2] * L[6 + c]; P[i * 3 + r] = P[q * 3 + r] + A[a + r * 3] * offset[i][0] + A[a + r * 3 + 1] * offset[i][1] + A[a + r * 3 + 2] * offset[i][2]; } }
      if (i === NECK) { neck = W.slice(at, at + 9); turnBone(at, gaze.yaw * .35, gaze.pitch * .3); } if (i === HEAD) turnBone(at, gaze.yaw * .65, gaze.pitch * .7); if (EYES.includes(i)) turnBone(at, gaze.yaw * .22, gaze.pitch * .15); if (blink && LIDS.includes(i)) P[i * 3 + 2] -= blink * .0135;
      const b = rest[i], R = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(W[at + r * 3] * b.r[c * 3] + W[at + r * 3 + 1] * b.r[c * 3 + 1] + W[at + r * 3 + 2] * b.r[c * 3 + 2]);
      for (let r = 0; r < 3; r++) { const k = (i * 3 + r) * 4; bones[k] = R[r * 3]; bones[k + 1] = R[r * 3 + 1]; bones[k + 2] = R[r * 3 + 2]; bones[k + 3] = P[i * 3 + r] - R[r * 3] * b.p[0] - R[r * 3 + 1] * b.p[1] - R[r * 3 + 2] * b.p[2]; }
    }
  }

  // ---------- Where he is and what he does
  const seat = { x: 0, z: 0, face: 0 }, me = { x: 0, z: 0, face: 0, state: "sit", t: 0, wave: -1, show: -1, rate: 1 }, wall = { x: 12.6, z0: -6.4, z1: 6.3 }, room = { x: 13.8, z0: -8.6, z1: 12 };
  let way = [], done = null, wantFace = null, steer = null, wantSit = false, alive = 0, shown = 0, want = 0, nextBlink = 2, stuck = 0, turned = true;
  const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a)), begin = (s) => { from.q.set(Q); from.root = [...root]; from.k = 0; me.state = s; me.t = 0; };
  const forward = (d, x = me.x, z = me.z, f = me.face) => [x + Math.sin(f) * d * SIZE, z + Math.cos(f) * d * SIZE], step2 = -clips.up.root.at(-1)[1], back2 = clips.down.root.at(-1)[1] - clips.down.root[0][1];
  function sitAt(x, z, face) { Object.assign(seat, { x, z, face }); chair.position.set(x, FLOOR, z); chair.rotation.y = face; chair.updateMatrixWorld(); underChair.position.set(x, FLOOR + .02, z); if (me.state === "sit") { me.x = x; me.z = z; me.face = face; } }
  // Keep him out of the desk and the chair
  function keepOut() {
    me.x = clamp(me.x, -room.x, room.x); me.z = clamp(me.z, room.z0, room.z1);
    if (Math.abs(me.x) < wall.x && me.z > wall.z0 && me.z < wall.z1) { const d = [wall.x - Math.abs(me.x), me.z - wall.z0, wall.z1 - me.z], k = d.indexOf(Math.min(...d)); if (k === 0) me.x = Math.sign(me.x) * wall.x; else me.z = k === 1 ? wall.z0 : wall.z1; }
    const dx = me.x - seat.x, dz = me.z - seat.z, r = Math.hypot(dx, dz), R = 3.3; if (r < R && r > .01) { const s = (dx * Math.cos(me.face) - dz * Math.sin(me.face)) >= 0 ? 1 : -1, k = R / r; me.x = seat.x + dx * k + Math.cos(me.face) * s * .05; me.z = seat.z + dz * k - Math.sin(me.face) * s * .05; }
  }
  const crosses = (a, b) => { const start = Math.hypot(a[0] - seat.x, a[1] - seat.z) < 3.4, end = Math.hypot(b[0] - seat.x, b[1] - seat.z) < 3.4; for (let i = 1; i < 30; i++) { const x = a[0] + (b[0] - a[0]) * i / 30, z = a[1] + (b[1] - a[1]) * i / 30; if (Math.abs(x) < wall.x - .1 && z > wall.z0 + .1 && z < wall.z1 - .1) return true; if (Math.hypot(x - seat.x, z - seat.z) < (start && i < 8 || end && i > 22 ? 2.4 : 3.3)) return true; } return false; };
  // A place inside the chair is moved to the nearest free place next to it
  function free(x, z) { if (Math.hypot(x - seat.x, z - seat.z) > 3.4) return [x, z]; let best = [x, z], d = 1e9; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, u = seat.x + Math.cos(a) * 3.45, v = seat.z + Math.sin(a) * 3.45, q = Math.hypot(u - x, v - z); if (q < d && Math.abs(u) < room.x && v < room.z1 && !(Math.abs(u) < wall.x && v < wall.z1)) { d = q; best = [u, v]; } } return best; }
  // The shortest way around the desk and the chair
  function plan(b) {
    const a = [me.x, me.z]; if (!crosses(a, b)) return [b];
    const dots = [a, b, ...[[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, z]) => [x * (wall.x + .7), z > 0 ? wall.z1 + .5 : wall.z0 - .5]), ...Array.from({ length: 12 }, (_, i) => [seat.x + Math.cos(i / 6 * Math.PI) * 3.75, seat.z + Math.sin(i / 6 * Math.PI) * 3.75]).filter(([x, z]) => z < room.z1 + .3 && (z > wall.z1 || Math.abs(x) > wall.x))];
    const cost = dots.map((_, i) => i ? 1e9 : 0), back = [], seen = new Set(); for (;;) { let n = -1; dots.forEach((_, i) => { if (!seen.has(i) && cost[i] < 1e9 && (n < 0 || cost[i] < cost[n])) n = i; }); if (n < 0) return [b]; if (n === 1) break; seen.add(n); dots.forEach((q, i) => { if (seen.has(i) || crosses(dots[n], q)) return; const c = cost[n] + Math.hypot(q[0] - dots[n][0], q[1] - dots[n][1]); if (c < cost[i]) { cost[i] = c; back[i] = n; } }); }
    const list = []; for (let i = 1; i; i = back[i]) list.unshift(dots[i]); return list;
  }
  const api = {
    man, chair, me, seat, SIZE, sitAt,
    get busy() { return me.state !== "sit" && me.state !== "stand" || way.length > 0 || !!steer; }, get showing() { return me.show >= 0; }, get up() { return me.state !== "sit"; },
    wake(seconds) { alive = Math.max(alive, seconds); }, visible(on) { want = on ? 1 : 0; }, now() { shown = want; },
    look(yaw, pitch) { gaze.wantYaw = clamp(angle(yaw - me.face), -.95, .95) * (Math.abs(angle(yaw - me.face)) > 2.2 ? 0 : 1); gaze.wantPitch = clamp(pitch, -.42, .36); },
    wave() { if (me.wave < 0 && me.show < 0) me.wave = 0; }, point() { if (me.show < 0 && me.state === "stand") me.show = 0; },
    stand() { wantSit = false; if (me.state === "sit") begin("up"); }, sit() { steer = null; done = null; if (me.state === "sit" || me.state === "down") return; wantSit = true; way = me.state === "up" ? [] : plan(forward(back2, seat.x, seat.z, seat.face)); },
    go(x, z, then, face = null) { [x, z] = free(x, z); wantSit = false; way = [[x, z]]; done = then; wantFace = face; stuck = 0; if (me.state === "sit") begin("up"); else way = plan([x, z]); }, steer(x, z) { steer = x || z ? [x, z] : null; if (steer) { way = []; done = null; wantFace = null; wantSit = false; me.show = -1; if (me.state === "sit") begin("up"); } },
    // Back to the chair at once, without walking. Used when the visitor scrolls on.
    reset() { steer = null; way = []; done = null; wantSit = false; me.wave = me.show = -1; me.state = "sit"; me.t = 0; from.k = 1; me.x = seat.x; me.z = seat.z; me.face = seat.face; },
    head(v) { v.set(P[HEAD * 3], P[HEAD * 3 + 2] + .30, -P[HEAD * 3 + 1]).multiplyScalar(SIZE).applyAxisAngle(UP, me.face); v.x += me.x; v.y += FLOOR; v.z += me.z; return v; },
    update(dt, calm) {
      const target = want; shown = calm || shown === target ? target : shown < target ? Math.min(1, shown + dt * 3.2) : Math.max(0, shown - dt * 5); fade.value = shown; const on = shown > .002; man.visible = chair.visible = underMan.visible = underChair.visible = on; if (!on) return false;
      let moving = shown !== target; alive = Math.max(0, alive - dt); me.t += dt; from.k = Math.min(1, from.k + dt * (me.state === "walk" || me.state === "stand" ? 4.5 : 3.2));
      if (me.state === "up" && me.t >= clips.up.long) { [me.x, me.z] = forward(step2); from.q.set(Q); from.root = [0, 0, root[2]]; from.k = 0; me.state = "stand"; me.t = 0; if (way.length) way = plan(way.at(-1)); if (wantSit) way = []; }
      else if (me.state === "down" && me.t >= clips.down.long) { from.q.set(Q); from.root = [0, 0, root[2]]; from.k = 0; me.x = seat.x; me.z = seat.z; me.state = "sit"; me.t = 0; const f = done; done = null; f?.(); }
      if (me.state === "stand" || me.state === "walk") {
        let head = null, speed = 1; if (steer) { head = Math.atan2(steer[0], steer[1]); speed = Math.min(1, Math.hypot(...steer)); } else if (way.length) { const [x, z] = way[0], d = Math.hypot(x - me.x, z - me.z); if (d < (way.length > 1 ? .9 : .22) || stuck > .8) { way.shift(); stuck = 0; } if (way.length) head = Math.atan2(way[0][0] - me.x, way[0][1] - me.z); }
        if (head != null) {
          if (me.state !== "walk") { begin("walk"); me.show = -1; } const off = angle(head - me.face); me.face += off * (1 - Math.exp(-dt * 9)); const v = M.walk * 1.12 / clips.walk.long * SIZE * speed * clamp(1.25 - Math.abs(off)), ox = me.x, oz = me.z; me.t += dt * (.12 + (speed - 1) * .9); me.x += Math.sin(me.face) * v * dt; me.z += Math.cos(me.face) * v * dt; keepOut(); stuck = !steer && Math.hypot(me.x - ox, me.z - oz) < v * dt * .25 ? stuck + dt : 0;
        } else {
          if (me.state === "walk") { begin("stand"); turned = wantFace != null || !!done; } else if (!turned && me.t > .7 && !wantSit) { turned = true; wantFace = -.1; }      // after a walk he turns to the visitor
          const face = wantSit ? seat.face : wantFace; if (face != null) { const off = angle(face - me.face); me.face += off * (1 - Math.exp(-dt * 8)); if (Math.abs(off) > .03) moving = true; else if (wantSit) { wantSit = false; me.face = seat.face; [me.x, me.z] = forward(back2, seat.x, seat.z, seat.face); begin("down"); } else { wantFace = null; const f = done; done = null; f?.(); } } else if (done) { const f = done; done = null; f(); }
        }
      }
      // Mix the movements
      const s = me.state; lay(s, me.t); if (s === "walk") root[1] = 0; if (from.k < 1) { const k = soft(from.k); for (let i = 0; i < N; i++) { const o = i * 4; let d = 0; for (let j = 0; j < 4; j++) d += Q[o + j] * from.q[o + j]; d = d < 0 ? -1 : 1; let l = 0; for (let j = 0; j < 4; j++) { Q[o + j] = Q[o + j] * k + from.q[o + j] * d * (1 - k); l += Q[o + j] ** 2; } l = 1 / Math.sqrt(l); for (let j = 0; j < 4; j++) Q[o + j] *= l; } for (let j = 0; j < 3; j++) root[j] = root[j] * k + from.root[j] * (1 - k); moving = true; }
      const play = (k, name) => { if (me[k] < 0) return; me[k] += dt; const L = clips[name].long; lay(name, me[k], soft(Math.min(me[k] / .35, (L - me[k]) / .4)), rightArm); if (me[k] > L) me[k] = -1; moving = true; }; play("wave", "wave"); play("show", "show");
      const e = calm ? 1 : 1 - Math.exp(-dt * 6), wy = s === "walk" || s === "up" || s === "down" ? 0 : me.show >= 0 ? -.55 : gaze.wantYaw, wp = s === "walk" || s === "up" || s === "down" ? 0 : gaze.wantPitch; gaze.yaw += (wy - gaze.yaw) * e; gaze.pitch += (wp - gaze.pitch) * e; if (Math.abs(wy - gaze.yaw) + Math.abs(wp - gaze.pitch) > .004) moving = true;
      nextBlink -= dt; if (nextBlink < 0) nextBlink = 2.2 + Math.random() * 2.6; blink = calm ? 0 : nextBlink < .16 ? Math.sin(nextBlink / .16 * Math.PI) : 0;
      bend(); man.position.set(me.x, FLOOR, me.z); man.rotation.y = me.face; man.updateMatrixWorld();
      const hx = P[0] * SIZE, hz = -P[1] * SIZE, c = Math.cos(me.face), q = Math.sin(me.face); underMan.position.set(me.x + hx * c + hz * q, FLOOR + .03, me.z - hx * q + hz * c); [underMan, underChair].forEach(m => m.material.uniforms.uAlpha.value = m.userData.a * shown * (1 - .35 * shared.uMode.value));
      return moving || !turned && me.state === "stand" || alive > 0 || api.busy || blink > 0;
    },
    async load() { const picture = async (n) => { const im = new Image(); im.src = "data:image/webp;base64," + M.img[n]; await im.decode(); const t = new T.Texture(im); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; }; [skinPicture.value, hairPicture.value] = await Promise.all([picture("skin"), picture("hair")]); M.img = null; tools.ready?.(skinPicture.value); tools.ready?.(hairPicture.value); }
  };
  lay("sit", 0); from.q.set(Q);
  return api;
}
