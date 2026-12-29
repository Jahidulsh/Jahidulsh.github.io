// The small 3D scenes that come out of a jar. One scene for every project.
// Each function returns { group, tick(t, dt, mouse), still }. "t" is the time in seconds since the jar opened.

const G = { bone: 0xf6efe0, ink: "#17302b", leaf: 0x5cbf9f, amber: 0xf0a63a, sun: 0xffcf66, blue: 0x4f9fd4, night: 0x14302c };
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (k) => k * k * (3 - 2 * k);
const pop = (k) => k <= 0 ? .0001 : k >= 1 ? 1 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);     // grows a little too far, then settles
const at3 = (o, a, b, k) => o.position.lerpVectors(a, b, k);

// A flat plate with a drawing on its front
function plate(w, h, d, color, px, draw) {
  const g = new THREE.Group(); g.add(box(w, h, d, mat(color, .6), 0, 0, 0));
  const art = paint(px, Math.round(px * h / w), draw), front = mesh(new THREE.PlaneGeometry(w * .97, h * .97), new THREE.MeshStandardMaterial({ map: art, roughness: .7, emissive: 0xffffff, emissiveMap: art, emissiveIntensity: .22 }), 0, 0, d / 2 + .004, false);
  g.add(front); g.front = front; return g;
}
function word(text, w = 1, back = "#f6efe0", color = G.ink) {
  return plate(w * 1.22, .39, .05, back, 900, (x, W, H) => { x.fillStyle = back; x.fillRect(0, 0, W, H); x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; let s = Math.floor(H * .74); do { s -= 4; x.font = `700 ${s}px Anek`; } while (x.measureText(text).width > W * .86); x.fillText(text, W / 2, H / 2 + s * .07); });
}
function rod(a, b, r, m) { const d = b.clone().sub(a), o = mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; }
function badge(ok, r = .34) {
  const g = new THREE.Group(), white = mat(0xffffff, .4); g.add(mesh(new THREE.CylinderGeometry(r, r, .1, 36).rotateX(Math.PI / 2), mat(ok ? 0x2f9e7c : 0xd97a2b, .45)));
  if (ok) g.add(rod(V(-.5 * r, 0, .08), V(-.12 * r, -.38 * r, .08), .13 * r, white), rod(V(-.12 * r, -.38 * r, .08), V(.52 * r, .4 * r, .08), .13 * r, white));
  else g.add(rod(V(-.38 * r, -.38 * r, .08), V(.38 * r, .38 * r, .08), .13 * r, white), rod(V(-.38 * r, .38 * r, .08), V(.38 * r, -.38 * r, .08), .13 * r, white));
  return g;
}
function letter(w, color, text) {
  return plate(w, w * .64, .035, color, 400, (x, W, H) => {
    x.fillStyle = "#" + new THREE.Color(color).getHexString(); x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(23,48,43,.75)"; x.lineWidth = 9; x.lineJoin = "round";
    if (text) { x.fillStyle = G.ink; x.font = "700 56px Anek"; x.textAlign = "center"; x.textBaseline = "middle"; text.split("|").forEach((s, i, l) => x.fillText(s, W / 2, H / 2 + 5 + (i - (l.length - 1) / 2) * 62)); }
    else { x.beginPath(); x.moveTo(14, 16); x.lineTo(W / 2, H * .58); x.lineTo(W - 14, 16); x.stroke(); }
  });
}
// Looks like a QR code. It is only a picture and does not open anything.
function qrArt(x, W, H) {
  const n = 21, c = W / (n + 4), r = seeded(77); x.fillStyle = "#f6efe0"; x.fillRect(0, 0, W, H); x.fillStyle = G.ink;
  const eye = (i, j) => (i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!eye(i, j) && r() > .5) x.fillRect((i + 2) * c, (j + 2) * c, c + .6, c + .6);
  [[0, 0], [14, 0], [0, 14]].forEach(([i, j]) => { x.fillRect((i + 2) * c, (j + 2) * c, 7 * c, 7 * c); x.fillStyle = "#f6efe0"; x.fillRect((i + 3) * c, (j + 3) * c, 5 * c, 5 * c); x.fillStyle = G.ink; x.fillRect((i + 4) * c, (j + 4) * c, 3 * c, 3 * c); });
}

const demos = {
  // A packet crosses the network. One link fails, so the next packet takes the other route.
  "network-labs"() {
    const g = new THREE.Group(), P = { a: V(-2, -.15, 0), r1: V(-1.05, -.15, 0), up: V(0, .85, 0), low: V(0, -1.05, 0), r2: V(1.05, -.15, 0), b: V(2, -.15, 0) };
    const wire = mat(G.blue, .4), top = paint(256, 256, (x) => { x.fillStyle = "#2f7fae"; x.fillRect(0, 0, 256, 256); x.strokeStyle = x.fillStyle = "#fff"; x.lineWidth = 15; [0, 1, 2, 3].forEach(i => { x.save(); x.translate(128, 128); x.rotate(i * Math.PI / 2 + .78); x.beginPath(); x.moveTo(26, 0); x.lineTo(72, 0); x.stroke(); x.beginPath(); const out = i % 2; x.moveTo(out ? 98 : 20, 0); x.lineTo(out ? 66 : 54, -24); x.lineTo(out ? 66 : 54, 24); x.fill(); x.restore(); }); });
    [["a", "r1"], ["r1", "up"], ["r1", "low"], ["low", "r2"], ["r2", "b"]].forEach(([p, q]) => g.add(rod(P[p], P[q], .035, wire)));
    const half = P.up.clone().lerp(P.r2, .5), weak = mat(G.blue, .4), h1 = rod(P.up, half, .035, weak), h2 = rod(half, P.r2, .035, weak); g.add(h1, h2); const o1 = h1.position.clone(), o2 = h2.position.clone();
    ["r1", "up", "low", "r2"].forEach(k => { const r = new THREE.Group(); r.position.copy(P[k]); r.rotation.x = .75; r.add(mesh(new THREE.CylinderGeometry(.34, .34, .2, 36), mat(0x23668f, .45))); const t = mesh(new THREE.CircleGeometry(.33, 36).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: top, roughness: .5 }), 0, .103, 0, false); r.add(t); g.add(r); });
    const pc = (p, name) => { const c = new THREE.Group(); c.position.copy(p); c.add(box(.1, .2, .06, mat(0x46525a), 0, -.3, 0), box(.36, .035, .2, mat(0x46525a), 0, -.4, 0)); c.add(plate(.7, .5, .06, 0x8fa7a8, 256, (x, W, H) => { x.fillStyle = "#1a6470"; x.fillRect(0, 0, W, H); x.fillStyle = "#ffffff"; x.font = "700 80px Anek"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(name, W / 2, H / 2 + 6); })); g.add(c); return c; };
    pc(P.a, "PC 1"); pc(P.b, "PC 2"); const A = V(-1.52, -.15, 0), B = V(1.52, -.15, 0), ok = badge(true, .22); ok.position.set(2.02, .42, .1); g.add(ok);
    const down = word("Link down", .95, "#ffcf66"); down.position.set(1.12, .82, .1); g.add(down);
    const mail = letter(.4, 0xfff6e0); g.add(mail); const walk = (pts, k) => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(k * n)); at3(mail, pts[i], pts[i + 1], k * n - i); mail.position.z = .28; };
    return { group: g, still: 5.6, tick(t) {
      t %= 9; const broken = ease(seg(t, 3.6, 3.9)) * (1 - ease(seg(t, 8.5, 8.9)));
      weak.color.set(broken > .4 ? G.amber : G.blue); h1.position.copy(o1).add(V(-.13 * broken, .13 * broken, 0)); h2.position.copy(o2).add(V(.13 * broken, -.13 * broken, 0)); down.scale.setScalar(pop(broken));
      const one = t < 4.2, k = one ? seg(t, .3, 2.9) : seg(t, 4.7, 7.5); walk(one ? [A, P.r1, P.up, P.r2, B] : [A, P.r1, P.low, P.r2, B], k);
      mail.visible = k > 0 && k < 1; ok.scale.setScalar(one ? pop(seg(t, 2.9, 3.2)) * (1 - seg(t, 3.9, 4.1)) + .0001 : pop(seg(t, 7.5, 7.8)) * (1 - seg(t, 8.7, 8.95)) + .0001);
    } };
  },

  // A phone scans the code, the student is checked in, and the certificate appears.
  attendx() {
    const g = new THREE.Group(), qr = plate(1.75, 1.75, .07, G.bone, 512, qrArt); qr.position.set(-.95, 0, 0); g.add(qr);
    const screen = (draw) => paint(300, 560, (x, W, H) => { x.fillStyle = "#0f2f2b"; x.fillRect(0, 0, W, H); draw(x, W, H); });
    const find = screen((x, W, H) => { x.strokeStyle = "#ffcf66"; x.lineWidth = 12; [[40, 150, 1, 1], [W - 40, 150, -1, 1], [40, 400, 1, -1], [W - 40, 400, -1, -1]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a + 54 * c, b); x.lineTo(a, b); x.lineTo(a, b + 54 * d); x.stroke(); }); x.fillStyle = "#fdf6e6"; x.font = "600 40px Anek"; x.textAlign = "center"; x.fillText("Scan the code", W / 2, 90); });
    const done = screen((x, W, H) => { x.fillStyle = "#2f9e7c"; x.beginPath(); x.arc(W / 2, 230, 84, 0, 7); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 20; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(108, 232); x.lineTo(140, 266); x.lineTo(196, 196); x.stroke(); x.fillStyle = "#fdf6e6"; x.font = "700 46px Anek"; x.textAlign = "center"; x.fillText("Checked in", W / 2, 400); });
    const phone = new THREE.Group(); phone.add(box(1.02, 1.86, .1, mat(0x5d7174, .35, .3), 0, 0, 0)); const glass = mesh(new THREE.PlaneGeometry(.92, 1.72), new THREE.MeshBasicMaterial({ map: find, toneMapped: false }), 0, 0, .055, false); phone.add(glass); g.add(phone);
    const beam = mesh(new THREE.PlaneGeometry(1.75, .07), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: .9 }), -.95, 0, .06, false); g.add(beam);
    const paper = plate(2, 1.36, .05, 0xfdf6e6, 640, (x, W, H) => { x.fillStyle = "#fdf6e6"; x.fillRect(0, 0, W, H); x.strokeStyle = "#23786b"; x.lineWidth = 12; x.strokeRect(22, 22, W - 44, H - 44); x.fillStyle = G.ink; x.textAlign = "center"; x.font = "750 82px Anek"; x.fillText("Certificate", W / 2, 142); x.fillStyle = "#b9c9bf"; [[120, 400, 200], [160, 320, 246], [190, 260, 292]].forEach(([a, b, y]) => x.fillRect(a, y, b, 16)); });
    const seal = mesh(new THREE.CylinderGeometry(.16, .16, .05, 24).rotateX(Math.PI / 2), mat(G.sun, .35, .5), .68, -.42, .05); paper.add(seal); g.add(paper);
    return { group: g, still: 7, tick(t) {
      t %= 9.5; const come = ease(seg(t, .3, 1.3)), go = ease(seg(t, 3, 3.9)), cert = pop(seg(t, 4.6, 5.2)) * (1 - ease(seg(t, 8.8, 9.3)));
      phone.position.set(2.1 - 1.1 * come + .3 * go, .04 * Math.sin(t * 2), .2); phone.rotation.set(0, -.3 * come * (1 - go), 0); qr.scale.setScalar(Math.max(.0001, 1 - ease(seg(t, 4.2, 4.7)) + ease(seg(t, 9.1, 9.5))));
      beam.visible = t > 1.4 && t < 3; beam.position.y = Math.sin((t - 1.4) * 5) * .78; const map = t > 2.9 && t < 9.3 ? done : find; if (glass.material.map !== map) glass.material.map = map;
      paper.scale.setScalar(Math.max(.0001, cert)); paper.position.set(-.8, 0, .1);
    } };
  },

  // Three pins drop on a map and a plane flies the route, one stop for each day.
  gobuddy() {
    const g = new THREE.Group(), land = new THREE.Group(); land.rotation.x = .62; g.add(land);
    const map = plate(4, 2.7, .14, 0x2a7f86, 1024, (x, W, H) => {
      x.fillStyle = "#2f8f95"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(255,255,255,.16)"; x.lineWidth = 5; for (let y = 40; y < H; y += 62) { x.beginPath(); for (let a = 0; a <= W; a += 16) x.lineTo(a, y + Math.sin(a / 34 + y) * 7); x.stroke(); }
      const isle = (cx, cy, r, s, c) => { x.fillStyle = c; x.beginPath(); for (let a = 0; a < 6.3; a += .12) { const q = r * (1 + .16 * Math.sin(a * 3 + s) + .09 * Math.sin(a * 5 + s * 2)); x.lineTo(cx + Math.cos(a) * q * 1.35, cy + Math.sin(a) * q); } x.fill(); };
      [[225, 425, 118, 1], [540, 215, 122, 4], [835, 455, 122, 7]].forEach(([a, b, r, s]) => { isle(a, b, r + 16, s, "#f3dfae"); isle(a, b, r, s, "#8fb457"); isle(a - 14, b - 10, r * .5, s + 2, "#6f9c44"); });
    }); land.add(map);
    const S = [V(-1.12, -.31, .08), V(.11, .51, .08), V(1.26, -.42, .08)], pins = S.map((p, i) => { const q = new THREE.Group(), m = mat([0xffcf66, 0xf0a63a, 0xf6efe0][i], .4); q.add(mesh(new THREE.ConeGeometry(.11, .34, 20).rotateX(-Math.PI / 2), m, 0, 0, .17), mesh(new THREE.SphereGeometry(.15, 22, 16), m, 0, 0, .4), mesh(new THREE.SphereGeometry(.06, 12, 10), mat(0x17302b, .5), 0, -.09, .5)); land.add(q); const t = word("Day " + (i + 1), .62); t.position.set(0, 0, 0); g.add(t); q.userData.t = t; return q; });
    const arcs = [[0, 1], [1, 2]].map(([a, b]) => { const m = S[a].clone().lerp(S[b], .5); m.z = 1.05; return new THREE.QuadraticBezierCurve3(S[a].clone().setZ(.5), m, S[b].clone().setZ(.5)); });
    const dots = arcs.map(c => { const o = new THREE.InstancedMesh(new THREE.SphereGeometry(.024, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff3cf }), 16), m = new THREE.Matrix4(); for (let i = 0; i < 16; i++) o.setMatrixAt(i, m.setPosition(c.getPoint(i / 15))); land.add(o); return o; });
    const plane = new THREE.Group(), w = mat(0xfdf6e6, .35), acc = mat(0xf0a63a, .4); plane.add(mesh(new THREE.CapsuleGeometry(.07, .36, 6, 14).rotateX(Math.PI / 2), w), box(.62, .022, .15, w, 0, 0, -.02), box(.24, .02, .08, w, 0, .02, .2), box(.02, .15, .1, acc, 0, .1, .2)); land.add(plane); plane.scale.setScalar(1.25); plane.up.set(0, 0, 1);
    const look = V(0, 0, 0), wp = V(0, 0, 0);
    return { group: g, still: 4, tick(t) {
      t %= 9; pins.forEach((p, i) => { const k = seg(t, .2 + i * .35, .75 + i * .35), out = 1 - ease(seg(t, 8.5, 8.9)); p.position.copy(S[i]); p.position.z += (1 - k * k) * 1.6; p.scale.setScalar(Math.max(.0001, Math.min(1, k * 3) * out)); land.updateMatrixWorld(); wp.copy(S[i]).setZ(.12).applyMatrix4(land.matrix); p.userData.t.position.set(wp.x, wp.y - .62, wp.z + .12); p.userData.t.scale.setScalar(Math.max(.0001, pop(seg(t, [1.5, 4, 6.8][i], [1.8, 4.3, 7.1][i])) * out)); });
      const leg = t < 4.1 ? 0 : 1, k = ease(leg ? seg(t, 4.6, 6.7) : seg(t, 1.8, 3.9)); dots.forEach((d, i) => { d.count = Math.floor(16 * (i < leg ? 1 : i > leg ? 0 : k)); d.visible = d.count > 0 && t < 8.6; });
      plane.visible = t > 1.7 && t < 8.6; arcs[leg].getPoint(k, plane.position); arcs[leg].getPoint(Math.min(1, k + .02), look); if (k >= .98) { arcs[leg].getPoint(.96, look); look.sub(plane.position).negate().add(plane.position); }
      const L = look.clone().applyMatrix4(land.matrixWorld), U = V(0, 0, 1).transformDirection(land.matrixWorld); plane.up.copy(U); plane.lookAt(L); plane.rotateY(Math.PI);
    } };
  },

  // A genuine box matches a record on the chain. A copy does not.
  detector() {
    const g = new THREE.Group(), steel = mat(0xb4c0bf, .3, .75), n = 5, blocks = [];
    for (let i = 0; i < n; i++) { const m = mat(0x8672c4, .45), b = box(.52, .52, .52, m, -1.9 + i * .95, 1.02, 0); b.rotation.set(.15, .3, 0); g.add(b); blocks.push(m); if (i) [0, 1].forEach(k => { const l = mesh(new THREE.TorusGeometry(.085, .024, 8, 20), steel, -2.42 + i * .95 + k * .11, 1.02, 0); l.scale.x = 1.3; l.rotation.x = k ? Math.PI / 2 : 0; g.add(l); }); }
    const parcel = (tint) => { const p = new THREE.Group(); p.add(box(1.2, 1.15, .95, mat(tint, .85), 0, 0, 0), box(.2, 1.16, .96, mat(0xe9d3a4, .7), .36, 0, 0)); const q = plate(.72, .72, .02, G.bone, 256, qrArt); q.position.set(-.16, -.02, .49); p.add(q); g.add(p); return p; };
    const real = parcel(0xb98a55), copy = parcel(0x9b8a74), yes = badge(true), no = badge(false), tYes = word("Genuine", .95), tNo = word("Not genuine", 1.2, "#ffcf66");
    [yes, no].forEach(b => { b.position.set(1.45, -.5, .4); g.add(b); }); [tYes, tNo].forEach(b => { b.position.set(1.45, -1.12, .4); g.add(b); });
    const ray = mesh(new THREE.CylinderGeometry(.03, .03, 1, 8), new THREE.MeshBasicMaterial({ color: 0xffd98a })); g.add(ray); const base = new THREE.Color(0x8672c4), hot = new THREE.Color(0x4fc79f);
    return { group: g, still: 3, tick(t) {
      t %= 9; const first = t < 4.5, s = first ? t : t - 4.5, x = -3.4 * (1 - ease(seg(s, 0, .8))) + 3.8 * ease(seg(s, 3.8, 4.4)), size = ease(seg(s, 0, .4)) * (1 - ease(seg(s, 4, 4.4))) + .0001;
      real.visible = first; copy.visible = !first; const p = first ? real : copy; p.position.set(x, -.75, 0); p.rotation.y = -.2; p.scale.setScalar(size);
      const scan = seg(s, 1, 2.4), i = Math.min(n - 1, Math.floor(scan * n)), target = first ? 3 : -1, hit = first && scan * n >= 3; ray.visible = s > 1 && (first ? s < 3.8 : s < 2.4);
      const tx = -1.9 + (hit ? target : i) * .95; const a = V(x, -.17, 0), b = V(tx, .76, 0), d = b.clone().sub(a); ray.position.copy(a).add(b).multiplyScalar(.5); ray.scale.y = d.length(); ray.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
      blocks.forEach((m, k) => { m.color.copy(hit && k === target && s < 4 ? hot : base); if (s > 1 && s < 2.4 && k === i && !hit) m.color.lerp(new THREE.Color(0xffcf66), .55); });
      const on = pop(seg(s, first ? 2.1 : 2.5, first ? 2.4 : 2.8)) * (1 - ease(seg(s, 3.7, 4))) + .0001; [yes, tYes].forEach(o => o.scale.setScalar(first ? on : .0001)); [no, tNo].forEach(o => o.scale.setScalar(first ? .0001 : on));
    } };
  },

  // Tasks are ticked one by one, then a bell reminds about the last one.
  "smart-task"() {
    const g = new THREE.Group(), rows = ["Finish the lab report", "Test the login page", "Meet the team", "Submit the project"], board = new THREE.Group(); board.position.x = -.5; g.add(board);
    board.add(box(2.5, 2.75, .1, mat(C.wood, .6), 0, 0, 0), box(.8, .2, .14, mat(C.brass, .3, .8), 0, 1.36, .05)); const page = plate(2.3, 2.5, .03, 0xfdf6e6, 720, (x, W, H) => { x.fillStyle = "#fdf6e6"; x.fillRect(0, 0, W, H); x.fillStyle = G.ink; x.font = "750 74px Anek"; x.fillText("Today", 60, 118); x.font = "550 50px Anek"; rows.forEach((r, i) => { const y = 208 + i * 144; x.strokeStyle = "#23786b"; x.lineWidth = 8; x.strokeRect(60, y, 74, 74); x.fillText(r, 172, y + 54); }); }); page.position.z = .07; board.add(page);
    const ticks = rows.map((_, i) => { const m = mat(0x2f9e7c, .4), k = new THREE.Group(); k.add(rod(V(-.1, 0, 0), V(-.02, -.09, 0), .03, m), rod(V(-.02, -.09, 0), V(.15, .15, 0), .03, m)); k.position.set(-1.115 + 97 / 720 * 2.23, 1.21 - (245 + i * 144) / 783 * 2.425, .14); board.add(k); return k; });
    const pts = [[0, .5], [.07, .48], [.17, .36], [.22, .12], [.25, -.12], [.36, -.26], [.36, -.3], [0, -.3]].map(p => new THREE.Vector2(...p)), bell = new THREE.Group(), brass = new THREE.MeshStandardMaterial({ color: 0xe7a93a, roughness: .28, metalness: .7, side: THREE.DoubleSide }); bell.add(mesh(new THREE.LatheGeometry(pts, 40), brass), mesh(new THREE.SphereGeometry(.085, 16, 12), brass, 0, -.36, 0), mesh(new THREE.TorusGeometry(.07, .022, 8, 20), brass, 0, .55, 0)); bell.position.set(1.5, .35, .2); bell.scale.setScalar(1.35); g.add(bell);
    const note = word("Reminder", 1.05, "#ffcf66"); note.position.set(1.5, -.6, .3); g.add(note);
    return { group: g, still: 6.5, tick(t) {
      t %= 9; const when = [.9, 1.9, 2.9, 7], out = 1 - ease(seg(t, 8.5, 8.8)); ticks.forEach((k, i) => k.scale.setScalar(Math.max(.0001, pop(seg(t, when[i], when[i] + .3)) * out)));
      const ring = seg(t, 4.2, 4.5) * (1 - seg(t, 6.3, 6.8)); bell.rotation.z = Math.sin(t * 22) * .32 * ring; note.scale.setScalar(Math.max(.0001, pop(seg(t, 4.4, 4.7)) * (1 - ease(seg(t, 6.9, 7.2)))));
    } };
  },

  // A real little game. The mouse moves the paddle; without a mouse it plays alone.
  "game-hive"() {
    const all = new THREE.Group(), g = new THREE.Group(), W = 1.85, H = 1.35; all.add(g); g.scale.setScalar(.88); g.position.y = -.1; g.add(box(3.98, 2.98, .08, mat(0x10231f, .8), 0, 0, -.12)); const edge = mat(C.wood, .55); g.add(box(4.1, .12, .3, edge, 0, H + .16, 0), box(.12, 3.1, .3, edge, -W - .15, 0, 0), box(.12, 3.1, .3, edge, W + .15, 0, 0));
    const colors = [0xf0a63a, 0xffcf66, 0x5cbf9f, 0x4f9fd4], bricks = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const b = box(.47, .19, .2, mat(colors[r], .45), -1.56 + c * .52, 1.15 - r * .25, 0); g.add(b); bricks.push(b); }
    const ball = mesh(new THREE.SphereGeometry(.09, 20, 14), mat(0xfdf6e6, .25)), pad = mesh(new THREE.CapsuleGeometry(.07, .52, 6, 14).rotateZ(Math.PI / 2), mat(0xe48a4a, .35), 0, -1.24, 0); g.add(ball, pad);
    let vx = 1.35, vy = 2, end = 0; const reset = () => { bricks.forEach(b => b.visible = true); ball.position.set(-.4, -.6, 0); vx = 1.35; vy = 2; end = 0; }; reset();
    return { group: all, still: 0, reset, tick(t, dt, m) {
      const want = m.play ? m.at / .88 : ball.position.x + Math.sin(t * 1.7) * .22; pad.position.x += (Math.max(-W + .33, Math.min(W - .33, want)) - pad.position.x) * (1 - Math.exp(-dt * (m.play ? 22 : 13)));
      for (let n = 0; n < 2; n++) {
        const p = ball.position, d = dt / 2; p.x += vx * d; p.y += vy * d;
        if (Math.abs(p.x) > W - .09) { p.x = Math.sign(p.x) * (W - .09); vx = -vx; } if (p.y > H - .02) { p.y = H - .02; vy = -Math.abs(vy); }
        if (vy < 0 && p.y < -1.08 && p.y > -1.3 && Math.abs(p.x - pad.position.x) < .42) { vy = Math.abs(vy); vx = Math.max(-2, Math.min(2, (p.x - pad.position.x) * 5)); if (Math.abs(vx) < .3) vx = .4; }
        if (p.y < -1.75) { p.set(pad.position.x, -1, 0); vy = 2; }
        for (const b of bricks) if (b.visible && Math.abs(p.x - b.position.x) < .32 && Math.abs(p.y - b.position.y) < .18) { b.visible = false; if (Math.abs(p.x - b.position.x) > .27) vx = -vx; else vy = -vy; break; }
      }
      if (!bricks.some(b => b.visible) && (end += dt) > 1) reset();
    } };
  },

  // Messages pass a reader and drop into the right box.
  spam() {
    const g = new THREE.Group(), wall = (c) => mat(c, .7), bin = (x, c, name) => { const b = new THREE.Group(), m = wall(c); b.add(box(1.5, .06, .8, m, 0, -.42, 0), box(1.5, .85, .06, m, 0, 0, -.4), box(1.5, .7, .06, m, 0, -.08, .4), box(.06, .85, .8, m, -.75, 0, 0), box(.06, .85, .8, m, .75, 0, 0)); const t = word(name, 1.05); t.position.set(0, -.08, .46); b.add(t); b.position.set(x, -1.02, 0); g.add(b); };
    bin(-1.15, 0x23786b, "Normal"); bin(1.15, 0xd98a33, "Spam");
    const gate = new THREE.Group(), glow = new THREE.MeshBasicMaterial({ color: 0xffd98a }); gate.add(mesh(new THREE.TorusGeometry(.72, .075, 12, 48), mat(0x2c8590, .4, .4)), mesh(new THREE.TorusGeometry(.63, .022, 8, 48), glow)); gate.position.set(0, .68, -.25); g.add(gate);
    const list = [["See you|at 5 pm", 0], ["You won|a prize!", 1], ["Class is|at 10", 0], ["Free cash,|call now", 1]].map(([s, bad]) => { const l = letter(1.02, 0xfdf6e6, s); g.add(l); return { l, bad }; });
    return { group: g, still: 2.2, tick(t) {
      const each = 1.9, all = each * list.length; list.forEach(({ l, bad }, i) => { const s = (t - i * each + all * 9) % all, live = t > i * each && s < 3; l.visible = live; if (!live) return; const x = bad ? 1.15 : -1.15, fall = seg(s, 0, 1), move = seg(s, 1.25, 2.4), k = ease(move); l.position.set(x * k, 1.12 - .44 * ease(fall) + Math.sin(move * Math.PI) * .12 - 1.75 * k * k, .25 * (1 - k)); l.rotation.set(-.15, 0, (bad ? -1 : 1) * .3 * Math.sin(move * Math.PI)); l.scale.setScalar(ease(seg(s, 0, .3)) * (1 - .3 * k) * (1 - seg(s, 2.6, 2.9)) + .0001); });
      const s = t % each, i = Math.floor(t / each) % list.length; glow.color.set(s > .9 && s < 1.6 ? (list[i].bad ? 0xf0a63a : 0x7fe0bd) : 0x35564f);
    } };
  },

  // The till reads each item and prints the receipt.
  smartbill() {
    const g = new THREE.Group(), body = mat(0x2c6a63, .5), till = new THREE.Group(); till.position.set(.85, -.75, 0); g.add(till);
    till.add(box(1.7, .7, 1, body, 0, -.2, 0), box(1.5, .06, .8, mat(0x17302b, .5), 0, .18, 0), box(1.2, .2, .04, mat(0xe9d3a4, .6), 0, -.25, .51)); const back = box(1.7, .5, .3, body, 0, .3, -.34); till.add(back);
    const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .05, .1), mat(0xf6efe0, .5), 15), m4 = new THREE.Matrix4(); for (let i = 0; i < 15; i++) keys.setMatrixAt(i, m4.setPosition(-.5 + i % 5 * .2, .23, -.02 + Math.floor(i / 5) * .15)); till.add(keys);
    const lines = [["Rice", "400"], ["Tea", "150"], ["Soap", "50"], ["Discount 5%", "-30"], ["Total", "570"]], art = paint(512, 860, (x, W, H) => { x.fillStyle = "#fffdf5"; x.fillRect(0, 0, W, H); x.fillStyle = G.ink; x.textAlign = "center"; x.font = "750 74px Anek"; x.fillText("SmartBill", W / 2, 110); lines.forEach(([a, b], i) => { const y = 240 + i * 116; x.font = `${i === 4 ? 750 : 520} 54px Anek`; x.textAlign = "left"; x.fillText(a, 44, y); x.textAlign = "right"; x.fillText(b, W - 44, y); if (i === 3) x.fillRect(44, y + 38, W - 88, 5); }); });
    const slip = mesh(new THREE.PlaneGeometry(1.2, 2.02).translate(0, 1.01, 0), new THREE.MeshStandardMaterial({ map: art, roughness: .8, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: art, emissiveIntensity: .25 }), .85, -.18, -.14, false); g.add(slip);
    g.add(box(2.3, .1, .8, mat(0x17302b, .6), -1.2, -1.1, .1)); const roll = [-2.2, -1.7, -1.2, -.7, -.2].map(x => { const r = mesh(new THREE.CylinderGeometry(.07, .07, .8, 14).rotateX(Math.PI / 2), mat(0x8fa39d, .4, .5), x, -1.02, .1); g.add(r); return r; });
    const goods = [box(.5, .62, .32, mat(0xf6efe0, .9), 0, 0, 0), box(.42, .5, .4, mat(0x4f9150, .7), 0, 0, 0), box(.5, .26, .34, mat(0xf0a63a, .5), 0, 0, 0)], tall = [.62, .5, .26]; goods.forEach(b => g.add(b)); const beam = mesh(new THREE.PlaneGeometry(.04, .7), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: .85 }), -.25, -.65, .1, false); beam.rotation.y = .6; g.add(beam);
    const cut = [.2, .335, .47, .605, .74, 1];
    return { group: g, still: 7, tick(t) {
      t %= 9; let k = .16 * ease(seg(t, .1, .5)); goods.forEach((b, i) => { const s = t - .4 - i * 1.4, go = seg(s, 0, 1.5); b.position.set(-2.3 + go * 2.2, -.95 + tall[i] / 2, .1); b.scale.setScalar(Math.max(.0001, ease(seg(s, 0, .3)) * (1 - ease(seg(s, 1.35, 1.6))))); if (s > 1.4) k = Math.max(k, cut[i] + (cut[i + 1] - cut[i]) * ease(seg(s, 1.4, 1.8))); });
      if (t > 5.2) k = cut[3] + (1 - cut[3]) * ease(seg(t, 5.2, 6.2)); beam.visible = t > 1.2 && t < 5 && Math.sin(t * 18) > -.2; if (t < 5) roll.forEach(r => r.rotation.z = -t * 6);
      const out = ease(seg(t, 8.5, 8.9)); slip.scale.set(1, Math.max(.0001, k * (1 - out)), 1); art.repeat.y = k; art.offset.y = 1 - k; slip.position.x = .85;
    } };
  }
};

// Spice that flies out when a jar opens
function makeBurst(id) {
  const s = spices[id], n = 70, r = seeded(id.length * 31 + 7), colors = s.cable ? [0x3f97d6, 0x8cc4ea] : s.colors, geo = new THREE.OctahedronGeometry(.05), o = new THREE.InstancedMesh(geo, mat(0xffffff, .6), n), d = new THREE.Object3D(), c = new THREE.Color();
  const way = Array.from({ length: n }, (_, i) => { o.setColorAt(i, c.set(colors[Math.floor(r() * colors.length)])); const a = r() * 6.3; return { x: Math.cos(a) * (.4 + r() * 1.9), z: Math.sin(a) * (.2 + r() * .7), y: 2.6 + r() * 2.6, w: r() * .25, s: .6 + r() * .9 }; });
  o.frustumCulled = false;
  return { mesh: o, tick(t) { o.visible = t < 1.7; if (!o.visible) return; way.forEach((p, i) => { const k = Math.max(0, t - p.w); d.position.set(p.x * k * 1.2, p.y * k - 2.6 * k * k, p.z * k); d.rotation.set(k * 7, k * 9, 0); d.scale.setScalar(k > 0 ? p.s * (1 - seg(k, .9, 1.4)) + .0001 : .0001); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.instanceMatrix.needsUpdate = true; } };
}
