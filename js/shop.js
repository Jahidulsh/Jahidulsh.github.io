// Builds the 3D shop: shelves, jars, sacks, mill, shopkeeper, network switch and cables.
// Everything here is made from simple shapes. There are no downloaded 3D models.

const C = {
  wall: 0x1c5c52, wallDark: 0x123f39, wood: 0x8a5c36, woodDark: 0x54361f, rice: 0xf6efe0, teal: 0x23786b,
  turmeric: 0xe9a625, chilli: 0x96452b, cumin: 0x8a5a2b, coriander: 0xa39a4c, brass: 0xc99a4b, steel: 0xb4c0bf
};
const WIRES = [0x4f9fd4, 0xe9b13c, 0x7fbf72, 0xa985c4, 0xf1e8d4, 0xe0903f, 0x55b9ae, 0xc9cfa0];     // cable colours
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Same "random" numbers on every visit
function seeded(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

function mat(color, rough = .7, metal = 0, extra = {}) { return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }); }
function mesh(geo, material, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = shadow; return m;
}
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const tube = (points, r, m, seg = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), seg, r, 8), m);

function paint(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Joins all parts that never move into a few big ones. This is what keeps the page fast.
function bake(root) {
  root.updateMatrixWorld(true);
  const back = root.matrixWorld.clone().invert(), groups = new Map(), done = [];
  (function walk(o) {
    if (o.userData.live) return;
    const m = o.material;
    if (o.isMesh && !o.isInstancedMesh && m.isMeshStandardMaterial && !m.map && !m.alphaMap && !m.transparent && !m.vertexColors) {
      const key = [m.roughness < .5 ? .36 : .86, m.metalness > .3 ? .75 : 0, m.side, o.castShadow].join();
      if (!groups.has(key)) groups.set(key, []); groups.get(key).push(o); done.push(o);
    }
    o.children.forEach(walk);
  })(root);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3(), mx = new THREE.Matrix4();
  groups.forEach((list, key) => {
    const [rough, metal, side, shadow] = key.split(","); let nv = 0, ni = 0;
    list.forEach(o => { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni); let a = 0, b = 0;
    list.forEach(o => {
      const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, c = o.material.color; mx.multiplyMatrices(back, o.matrixWorld); nm.getNormalMatrix(mx);
      if (g.index) for (let i = 0; i < g.index.count; i++) idx[b++] = a + g.index.getX(i); else for (let i = 0; i < p.count; i++) idx[b++] = a + i;
      for (let i = 0; i < p.count; i++, a++) { v.fromBufferAttribute(p, i).applyMatrix4(mx).toArray(pos, a * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(nor, a * 3); c.toArray(col, a * 3); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: +rough, metalness: +metal, side: +side })); m.castShadow = m.receiveShadow = shadow === "true"; root.add(m);
  });
  done.forEach(o => { while (o.children.length) o.parent.attach(o.children[0]); o.removeFromParent(); o.geometry.dispose(); });
}

// Many small seeds, flakes or grains in one object
function grains(kind, places, colors, size, rnd, simple) {
  const geo = simple ? new THREE.OctahedronGeometry(1).scale(kind === "seed" ? .5 : 1, kind === "flake" ? .5 : 1.1, kind === "seed" ? .5 : 1) : { seed: new THREE.SphereGeometry(1, 6, 4).scale(.42, 1.25, .42), ball: new THREE.SphereGeometry(1, 7, 5), flake: new THREE.TetrahedronGeometry(1.05).scale(1, .35, .8), crumb: new THREE.IcosahedronGeometry(.8, 0) }[kind];
  const im = new THREE.InstancedMesh(geo, mat(0xffffff, .62), places.length), o = new THREE.Object3D(), col = new THREE.Color();
  places.forEach((p, i) => {
    const s = size * (.8 + rnd() * .45); o.position.copy(p.at); o.scale.setScalar(p.big ? s * 1.5 : s);
    o.rotation.set(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    im.setColorAt(i, col.set(p.color || colors[Math.floor(rnd() * colors.length)]));
  });
  im.castShadow = false; im.receiveShadow = true; return im;
}

// Places on the side and top of the filling inside a jar
function jarPlaces(n, rnd, r = .262, h = .46) {
  const side = Math.round(n * .8);
  return Array.from({ length: n }, (_, i) => {
    if (i < side) { const a = i * 2.39996, y = (i + .5) / side * h; return { at: V(Math.cos(a) * r, y + .05, Math.sin(a) * r) }; }
    const a = i * 2.39996, q = Math.sqrt((i - side + .5) / (n - side)) * r; return { at: V(Math.cos(a) * q, h + .055 + (r - q) * .12, Math.sin(a) * q) };
  });
}

// Small drawings for the jar labels
const marks = {
  "network-labs"(x) { const p = [[60, 20], [20, 88], [100, 88], [60, 62]]; x.lineWidth = 7; [[0, 3], [1, 3], [2, 3], [1, 2]].forEach(([a, b]) => { x.beginPath(); x.moveTo(...p[a]); x.lineTo(...p[b]); x.stroke(); }); p.forEach(q => { x.beginPath(); x.arc(...q, 14, 0, 7); x.fill(); }); },
  attendx(x) { const g = ["1110111", "1010101", "1110111", "0001000", "1110110", "1010011", "1110101"]; g.forEach((r, j) => [...r].forEach((c, i) => c === "1" && x.fillRect(8 + i * 15, 8 + j * 15, 15.5, 15.5))); },
  gobuddy(x) { x.beginPath(); x.moveTo(60, 112); x.bezierCurveTo(16, 62, 22, 8, 60, 8); x.bezierCurveTo(98, 8, 104, 62, 60, 112); x.fill(); x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(60, 46, 16, 0, 7); x.fill(); x.globalCompositeOperation = "source-over"; },
  detector(x) { x.beginPath(); x.moveTo(60, 6); x.lineTo(106, 24); x.lineTo(100, 74); x.lineTo(60, 114); x.lineTo(20, 74); x.lineTo(14, 24); x.fill(); x.strokeStyle = "#f6efe0"; x.lineWidth = 11; x.beginPath(); x.moveTo(38, 58); x.lineTo(54, 75); x.lineTo(84, 40); x.stroke(); },
  "smart-task"(x) { x.lineWidth = 8; [18, 54, 90].forEach((y, i) => { x.strokeRect(10, y - 9, 20, 20); x.fillRect(44, y - 4, 66 - i * 14, 9); }); x.lineWidth = 7; x.beginPath(); x.moveTo(12, 14); x.lineTo(20, 24); x.lineTo(38, 2); x.stroke(); },
  "game-hive"(x) { [[60, 32], [34, 77], [86, 77]].forEach(([a, b], n) => { x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(a + 27 * Math.sin(k * Math.PI / 3), b + 27 * Math.cos(k * Math.PI / 3)); x.closePath(); n ? (x.lineWidth = 7, x.stroke()) : x.fill(); }); },
  spam(x) { x.fillRect(8, 24, 104, 74); x.strokeStyle = "#f6efe0"; x.lineWidth = 8; x.beginPath(); x.moveTo(12, 28); x.lineTo(60, 68); x.lineTo(108, 28); x.stroke(); },
  smartbill(x) { [0, 11, 18, 33, 42, 58, 65, 78, 90, 97].forEach((a, i) => x.fillRect(8 + a, 12, i % 3 ? 5 : 9, 96)); }
};

function jarLabel(id, name, tint) {
  return paint(1024, 520, (x, w, h) => {
    x.fillStyle = "#f6efe0"; x.fillRect(0, 0, w, h);
    x.fillStyle = tint; x.fillRect(0, 0, w, 58); x.fillRect(0, h - 58, w, 58);
    x.strokeStyle = "#f6efe0"; x.lineWidth = 5; x.setLineDash([18, 14]); [29, h - 29].forEach(y => { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }); x.setLineDash([]);
    const mark = document.createElement("canvas"); mark.width = mark.height = 240; const m = mark.getContext("2d");
    m.scale(2, 2); m.fillStyle = m.strokeStyle = tint; m.lineCap = m.lineJoin = "round"; marks[id](m); x.drawImage(mark, 78, 145, 230, 230);
    x.fillStyle = "#2a1a12"; x.textBaseline = "middle";
    const words = name.length > 10 ? name.split(" ").reduce((l, t) => { (l[l.length - 1] + " " + t).trim().length <= 11 ? l[l.length - 1] = (l[l.length - 1] + " " + t).trim() : l.push(t); return l; }, [""]).filter(Boolean) : [name];
    let size = 148; do { size -= 4; x.font = `750 ${size}px Anek`; } while (Math.max(...words.map(t => x.measureText(t).width)) > 540 || size * words.length > 310);
    words.forEach((t, i) => x.fillText(t, 350, h / 2 + 8 + (i - (words.length - 1) / 2) * size * .94));
  });
}

const spices = {
  "network-labs": { name: "Cisco networking labs", fill: 0x2f6f9f, tint: "#22618a", lid: 0x2a6a94, cable: true },
  attendx: { name: "AttendX", kind: "ball", colors: [0x211915, 0x3a2c24, 0x17110e], fill: 0x1d1512, size: .026, n: 520, tint: "#2a1a12", lid: 0x2b211c },
  gobuddy: { name: "GoBuddy", kind: "seed", colors: [0x8fa852, 0xa9bb67, 0x71893a], fill: 0x66792f, size: .036, n: 420, tint: "#4f7030", lid: 0x5b7f36 },
  detector: { name: "Fake Product Detector", kind: "flake", colors: [0xa5502f, 0x8a3d24, 0xc07a45, 0xd8ab62], fill: 0x6d311d, size: .034, n: 560, tint: "#7c4a86", lid: 0x7c4a86, chain: true },
  "smart-task": { name: "Smart-Task", kind: "seed", colors: [0xfaf4e6, 0xefe4cc, 0xfffcf3], fill: 0xe6d9bd, size: .025, n: 760, tint: "#12685d", lid: 0x12685d },
  "game-hive": { name: "The Game Hive", kind: "crumb", colors: [0xf5b321, 0xe8970f, 0xffc948], fill: 0xdb900e, size: .021, n: 640, tint: "#c57a08", lid: 0xe0a01c },
  spam: { name: "SMS spam detection", kind: "ball", colors: [0xb99a5b, 0xa88848, 0xcaad6f], fill: 0x7d6430, size: .02, n: 1034, wrong: 36, tint: "#8a5a2b", lid: 0x8a5a2b },
  smartbill: { name: "SmartBill", kind: "seed", colors: [0x8a5a2b, 0x6f431c, 0xa87540], fill: 0x5f3a18, size: .027, n: 640, tint: "#7a4a28", lid: 0x7a3f1c }
};

function makeJar(id, near = true) {
  const s = spices[id], g = new THREE.Group(), rnd = seeded(id.length * 97 + id.charCodeAt(1));
  const inner = s.cable ? .25 : .286 - s.size * (near ? 1 : 1.75) * (s.wrong && near ? 2 : s.kind === "seed" ? 1.55 : 1.2);      // keeps every grain behind the label
  g.add(mesh(new THREE.CylinderGeometry(inner, inner, .48, 40), mat(s.fill, .85), 0, .29, 0));
  if (s.cable) {                                           // a coil of blue network cable instead of a spice
    class Coil extends THREE.Curve { getPoint(t) { const a = t * Math.PI * 2 * 11; return V(Math.cos(a) * .255, .07 + t * .47 + Math.sin(a * 3.1) * .006, Math.sin(a) * .255); } }
    g.add(mesh(new THREE.TubeGeometry(new Coil(), near ? 420 : 150, .0215, near ? 7 : 4), mat(0x3f97d6, .32)));
  } else {
    const places = jarPlaces(s.n, rnd, inner);
    if (s.wrong) { const bad = new Set(); while (bad.size < s.wrong) bad.add(Math.floor(rnd() * s.n)); bad.forEach(i => { places[i].color = 0x2f7fc0; places[i].big = true; }); }
    const some = near ? places : places.filter((_, i) => i % 4 === 0).map(p => ({ ...p, at: p.at.clone() }));
    g.userData.grains = grains(s.kind, some, s.colors, near ? s.size : s.size * 1.75, rnd, !near); g.add(g.userData.grains);
  }
  const glass = mesh(new THREE.CylinderGeometry(.292, .292, .66, near ? 40 : 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xe4f6f1, transparent: true, opacity: .17, roughness: .06, metalness: .25, depthWrite: false, side: near ? THREE.DoubleSide : THREE.FrontSide }), 0, .345, 0, false);
  glass.renderOrder = 2; g.add(glass);
  g.add(mesh(new THREE.TorusGeometry(.285, .014, 8, 48).rotateX(Math.PI / 2), mat(0xcfe8e2, .1, .1, { transparent: true, opacity: .55 }), 0, .02, 0, false));
  // The lid is a separate part with a hinge at the back, so the jar can open
  const cap = new THREE.Group(), LY = .67, LZ = -.3; cap.position.set(0, LY, LZ); g.add(cap); g.userData.cap = cap;
  cap.add(mesh(new THREE.CylinderGeometry(.302, .302, .115, 48), mat(s.lid, .38, .45), 0, .725 - LY, -LZ));
  cap.add(mesh(new THREE.TorusGeometry(.302, .011, 8, 48).rotateX(Math.PI / 2), mat(C.brass, .3, .8), 0, .675 - LY, -LZ));
  const wrap = mesh(new THREE.CylinderGeometry(.297, .297, .3, 40, 1, true, -1.02, 2.04), new THREE.MeshStandardMaterial({ map: jarLabel(id, s.name, s.tint), roughness: .75 }), 0, .32, 0, false);
  wrap.renderOrder = 3; g.add(wrap);
  // The network socket on the lid
  cap.add(box(.13, .07, .12, mat(0x15201f, .5), 0, .815 - LY, -LZ));
  const led = mesh(new THREE.SphereGeometry(.011, 8, 8), new THREE.MeshBasicMaterial({ color: 0x7dffb0 }), .045, .835 - LY, .062 - LZ, false); cap.add(led);
  if (s.chain && near) {
    const link = new THREE.TorusGeometry(.041, .0115, 6, 12), m = mat(C.steel, .25, .85), n = 34;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, l = mesh(link, m, Math.cos(a) * .325, .565 + Math.sin(a * 2) * .008, Math.sin(a) * .325, false); l.rotation.set(i % 2 ? Math.PI / 2 : 0, Math.PI / 2 - a, 0, "YXZ"); l.scale.x = 1.35; g.add(l); }
    const lock = new THREE.Group(); lock.add(box(.12, .1, .045, mat(C.brass, .3, .8), 0, -.055, 0), mesh(new THREE.TorusGeometry(.038, .011, 8, 20, Math.PI), m, 0, -.005, 0)); lock.position.set(.13, .54, .31); g.add(lock);
  }
  led.userData.live = true; g.userData.led = led; if (!near) led.removeFromParent();
  if (near) { cap.userData.live = true; bake(cap); bake(g); }
  return g;
}

function plug(color) {                                      // a network cable plug, about 0.15 long
  const g = new THREE.Group();
  g.add(box(.058, .085, .05, mat(0xe9f3f1, .15, 0, { transparent: true, opacity: .8 }), 0, 0, 0), box(.05, .06, .046, mat(color, .4), 0, .07, 0));
  return g;
}

// Heap of ground spice
function heap(r, h, color, rnd, coarse = 0) {
  const geo = new THREE.SphereGeometry(r, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.min(1, Math.hypot(x, z) / r); p.setY(i, h * Math.pow(1 - q, .85) + (rnd() - .5) * .012); }
  geo.computeVertexNormals(); const g = new THREE.Group(); g.add(mesh(geo, mat(color, .95)));
  if (coarse) g.add(grains(coarse, Array.from({ length: 130 }, (_, i) => { const a = i * 2.39996, q = Math.sqrt((i + .5) / 130) * r * .95; return { at: V(Math.cos(a) * q, h * Math.pow(1 - q / r, .85) + .008, Math.sin(a) * q) }; }), [color, new THREE.Color(color).multiplyScalar(.75).getHex(), new THREE.Color(color).lerp(new THREE.Color(0xffffff), .2).getHex()], .034, rnd, true));
  return g;
}

function sack(x, z, r, color, rnd, coarse) {
  const g = new THREE.Group(), jute = mat(0xb08a55, .95);
  const pts = [[.0, 0], [.82, .0], [1.04, .16], [1.08, .5], [.98, .86], [1.0, .95]].map(([a, b]) => new THREE.Vector2(a * r, b * r * 1.55));
  g.add(mesh(new THREE.LatheGeometry(pts, 30), new THREE.MeshStandardMaterial({ color: 0xb08a55, roughness: .95, side: THREE.DoubleSide })));
  g.add(mesh(new THREE.TorusGeometry(r * .98, r * .13, 10, 30).rotateX(Math.PI / 2), jute, 0, r * 1.47, 0));
  const top = heap(r * .93, r * .72, color, rnd, coarse); top.position.y = r * 1.42; g.add(top); g.position.set(x, 0, z); return g;
}

function bowl(x, y, z, color, rnd, coarse) {
  const g = new THREE.Group(), pts = [[0, 0], [.12, 0], [.2, .06], [.245, .14], [.265, .145]].map(p => new THREE.Vector2(...p));
  g.add(mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: C.brass, roughness: .28, metalness: .8, side: THREE.DoubleSide })));
  const t = heap(.235, .19, color, rnd, coarse); t.position.y = .115; g.add(t); g.position.set(x, y, z); return g;
}

// The spice mill: hopper, grinding drum, turning wheel and falling powder
function mill() {
  const g = new THREE.Group(), red = mat(0x2c8590, .45, .35), iron = mat(0x46525a, .4, .7), steel = mat(C.steel, .3, .75);
  [[-.4, -.28], [.4, -.28], [-.4, .28], [.4, .28]].forEach(([x, z]) => g.add(box(.08, .72, .08, iron, x, .36, z)));
  g.add(box(1, .09, .74, iron, 0, .74, 0));
  const drum = mesh(new THREE.CylinderGeometry(.36, .36, .4, 36).rotateX(Math.PI / 2), red, 0, 1.12, .02); g.add(drum);
  g.add(mesh(new THREE.TorusGeometry(.36, .03, 10, 36), steel, 0, 1.12, .22), mesh(new THREE.CylinderGeometry(.09, .09, .12, 20).rotateX(Math.PI / 2), steel, 0, 1.12, .27));
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(mesh(new THREE.SphereGeometry(.022, 8, 8), steel, Math.cos(a) * .27, 1.12 + Math.sin(a) * .27, .225)); }
  const hop = mesh(new THREE.CylinderGeometry(.42, .13, .46, 4, 1, true).rotateY(Math.PI / 4), new THREE.MeshStandardMaterial({ color: C.steel, roughness: .35, metalness: .7, side: THREE.DoubleSide }), 0, 1.72, 0); g.add(hop);
  const load = heap(.29, .14, C.chilli, seeded(8), "flake"); load.position.y = 1.86; g.add(load);
  const chute = box(.2, .3, .16, red, 0, .8, .3); chute.rotation.x = -.5; g.add(chute);
  const wheel = new THREE.Group(); wheel.position.set(.5, 1.12, -.02); wheel.rotation.y = Math.PI / 2;
  wheel.add(mesh(new THREE.TorusGeometry(.33, .045, 12, 40), iron)); for (let i = 0; i < 5; i++) { const s = box(.05, .62, .035, iron, 0, 0, 0); s.rotation.z = i / 5 * Math.PI; wheel.add(s); }
  g.add(wheel);
  const pile = bowl(0, .02, .62, 0xb06a2c, seeded(4)); pile.scale.setScalar(1.35); g.add(pile);
  const n = 70, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xd8924a, size: .035, transparent: true, opacity: .95 })); dust.frustumCulled = false; g.add(dust);
  g.userData.tick = (t) => { wheel.rotation.x = t * 3.2; wheel.rotation.order = "YXZ"; for (let i = 0; i < n; i++) { const k = (t * 1.5 + i / n) % 1; pos[i * 3] = Math.sin(i * 7.3) * .05; pos[i * 3 + 1] = .68 - k * k * .4; pos[i * 3 + 2] = .42 + k * .2 + Math.sin(i * 3.1) * .03; } geo.attributes.position.needsUpdate = true; };
  wheel.userData.live = dust.userData.live = true; bake(wheel); bake(g);
  g.userData.tick(0);
  return g;
}

// The shopkeeper. He looks at the visitor, scoops spice, and waves on the last screen.
function keeper() {
  const g = new THREE.Group(), skin = mat(0xb27a50, .6), hair = mat(0x17110f, .55), shirt = mat(0xe9e4d6, .9), apron = mat(0xd99a28, .85), dark = mat(0x111111, .35);
  g.add(mesh(new THREE.CapsuleGeometry(.36, .62, 8, 24).scale(1, 1, .72), shirt, 0, 1.2, 0));
  g.add(mesh(new THREE.CylinderGeometry(.3, .375, .72, 28, 1, true, -1, 2), new THREE.MeshStandardMaterial({ color: 0xd99a28, roughness: .85, side: THREE.DoubleSide }), 0, 1.14, .0));
  g.add(tube([V(-.17, 1.47, .235), V(-.18, 1.66, .16), V(-.12, 1.76, -.05)], .022, apron, 12), tube([V(.17, 1.47, .235), V(.18, 1.66, .16), V(.12, 1.76, -.05)], .022, apron, 12));
  g.add(mesh(new THREE.CylinderGeometry(.1, .12, .2, 20), skin, 0, 1.8, 0));
  const collar = mesh(new THREE.TorusGeometry(.135, .035, 8, 24).rotateX(Math.PI / 2 - .2), shirt, 0, 1.75, .01); g.add(collar);
  const head = new THREE.Group(); head.position.y = 2.1; g.add(head);
  head.add(mesh(new THREE.SphereGeometry(.27, 36, 28).scale(.92, 1.1, .95), skin));
  head.add(mesh(new THREE.SphereGeometry(.283, 36, 20, 0, Math.PI * 2, 0, 1.25).scale(.94, 1.08, .97), hair, 0, .03, -.03));
  [[-.09, .235, .1, .15, .3], [.07, .25, .1, .155, -.25], [.17, .2, .07, .1, -.6]].forEach(([x, y, z, r, a]) => { const h = mesh(new THREE.SphereGeometry(r, 24, 16).scale(1.15, .62, 1.05), hair, x, y, z); h.rotation.z = a; head.add(h); });
  head.add(mesh(new THREE.SphereGeometry(.275, 32, 16, -.1, Math.PI + .2, 2.0, .9).scale(.925, 1.09, .965), hair, 0, .004, .0));   // beard
  head.add(mesh(new THREE.CapsuleGeometry(.018, .11, 4, 10).rotateZ(Math.PI / 2), hair, 0, -.075, .252));                              // moustache
  const smile = mesh(new THREE.TorusGeometry(.05, .009, 8, 18, Math.PI * .8).rotateZ(Math.PI * 1.1), mat(0xa85a4c, .5), 0, -.085, .258, false); head.add(smile);
  head.add(mesh(new THREE.SphereGeometry(.034, 12, 10).scale(1, 1.2, 1), skin, 0, -.01, .262));
  [-1, 1].forEach(s => {
    head.add(mesh(new THREE.SphereGeometry(.05, 14, 10).scale(.5, 1, .8), skin, s * .25, 0, 0));
    head.add(mesh(new THREE.SphereGeometry(.036, 14, 12).scale(1, 1, .5), mat(0xffffff, .3), s * .095, .045, .235, false), mesh(new THREE.SphereGeometry(.02, 12, 10).scale(1, 1, .5), dark, s * .095, .045, .252, false));
    head.add(mesh(new THREE.TorusGeometry(.068, .0085, 8, 28), mat(0x2a1d14, .3, .4), s * .095, .045, .262, false));
    head.add(mesh(new THREE.CapsuleGeometry(.012, .07, 4, 8).rotateZ(Math.PI / 2 - s * .1), hair, s * .095, .135, .245, false));
    head.add(tube([V(s * .163, .05, .258), V(s * .235, .05, .16), V(s * .255, .03, .02)], .007, mat(0x2a1d14, .3, .4), 10));
  });
  head.add(box(.045, .009, .009, mat(0x2a1d14, .3, .4), 0, .055, .272));
  const arm = (s) => {
    const a = new THREE.Group(); a.position.set(s * .37, 1.62, 0);
    a.add(mesh(new THREE.CapsuleGeometry(.092, .3, 6, 16), shirt, 0, -.19, 0));
    const low = new THREE.Group(); low.position.y = -.38; low.add(mesh(new THREE.CapsuleGeometry(.066, .27, 6, 16), skin, 0, -.17, 0), mesh(new THREE.TorusGeometry(.078, .026, 8, 18).rotateX(Math.PI / 2), shirt, 0, -.015, 0));
    const hand = mesh(new THREE.SphereGeometry(.078, 16, 12).scale(.8, 1.1, .6), skin, 0, -.39, 0); low.add(hand);
    [-.045, -.015, .015, .045].forEach((x, i) => low.add(mesh(new THREE.CapsuleGeometry(.0165, .07, 4, 8), skin, x, -.485 + Math.abs(i - 1.5) * .008, 0)));
    a.add(low); a.low = low; g.add(a); return a;
  };
  const L = arm(-1), R = arm(1);
  const scoop = new THREE.Group(); scoop.add(mesh(new THREE.CylinderGeometry(.014, .014, .2, 10), mat(C.wood, .6), 0, -.1, 0), mesh(new THREE.SphereGeometry(.085, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI), new THREE.MeshStandardMaterial({ color: C.brass, metalness: .8, roughness: .3, side: THREE.DoubleSide }), 0, -.2, 0), mesh(new THREE.SphereGeometry(.07, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .5, 1), mat(C.turmeric, .95), 0, -.2, 0));
  scoop.position.set(0, -.42, .02); scoop.rotation.x = -1.2; L.low.add(scoop);
  g.userData.tick = (t, wave, mx, my) => {
    head.rotation.set(my * .25 + Math.sin(t * .9) * .025, mx * .55 + Math.sin(t * .5) * .09, Math.sin(t * .7) * .03); g.position.y = Math.sin(t * 1.5) * .008;
    L.rotation.set(-.75 + Math.sin(t * 1.3) * .1, 0, -.12); L.low.rotation.x = -.75 + Math.sin(t * 1.3 + .8) * .16;
    const m = (a, b) => a + (b - a) * wave;
    R.rotation.set(m(-.6, -.35), 0, m(.12, 2.35)); R.low.rotation.set(m(-.95, -.15), 0, m(0, .35 + Math.sin(t * 7) * .38));
  };
  [head, L, R, L.low, R.low].forEach(p => p.userData.live = true); [head, L.low, R.low, L, R, g].forEach(bake);
  g.userData.tick(0, 0, 0, 0);
  return g;
}

// Puts the whole shop together. Returns the parts that move.
function makeShop(ids) {
  const g = new THREE.Group(), rnd = seeded(31), wood = mat(C.wood, .6), woodDark = mat(C.woodDark, .7), wall = mat(C.wall, .85);
  const planks = paint(1024, 512, (x, w, h) => { for (let i = 0; i < 16; i++) { const k = .84 + rnd() * .3; x.fillStyle = `rgb(${30 * k | 0},${96 * k | 0},${86 * k | 0})`; x.fillRect(i * 64, 0, 63, h); x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(i * 64 + 62, 0, 2, h); } });
  // Room
  g.add(mesh(new THREE.PlaneGeometry(6.6, 4.3), new THREE.MeshStandardMaterial({ map: planks, roughness: .85 }), 0, 2.15, -1.25));
  g.add(box(.14, 4.3, 1.9, wall, -3.3, 2.15, -.35), box(.14, 4.3, 1.9, wall, 3.3, 2.15, -.35), box(6.74, .12, 1.95, woodDark, 0, 4.3, -.35));
  g.add(box(6.6, .06, 2, mat(0x3a2a20, .9), 0, .0, -.3));
  g.add(box(.26, 4.4, .26, wood, -3.35, 2.2, .62), box(.26, 4.4, .26, wood, 3.35, 2.2, .62));
  // Shelves
  const jars = {}, X = i => -2.62 + i * 1.02, Y = [2.44, 1.4], swY = 3.68;
  Y.forEach(y => { g.add(box(4.35, .08, .62, wood, -1.09, y - .04, -.88)); [-3.05, -.98, .98].forEach(x => g.add(box(.06, .22, .4, woodDark, x, y - .18, -.98))); });
  ids.forEach((id, i) => { jars[id] = { jar: makeJar(id, false), home: V(X(i % 4), Y[i < 4 ? 0 : 1], -.82) }; });
  // Network switch with one cable for every jar
  const sw = new THREE.Group(); sw.position.set(-1.09, swY, -1.03); g.add(sw);
  sw.add(box(2.7, .36, .34, mat(0x1b2b2d, .4, .5), 0, 0, 0), box(2.56, .24, .02, mat(0x0d1718, .5, .3), 0, 0, .172));
  const leds = [], wires = WIRES, cables = [];
  ids.forEach((id, i) => {
    const px = -1.02 + i * .29; sw.add(box(.17, .13, .03, mat(0x2d4144, .5, .4), px, -.02, .18));
    const led = mesh(new THREE.SphereGeometry(.014, 8, 8), new THREE.MeshBasicMaterial({ color: 0x7dffb0 }), px + .05, .085, .19, false); led.userData.live = true; sw.add(led); leds.push(led);
    const h = jars[id].home, a = V(-1.09 + px, swY - .06, -.83), top = V(h.x, h.y + .86, h.z), low = i >= 4;
    const pts = low ? [a, V(a.x, swY - .24, -.5), V(h.x + .5, swY - .34, -.46), V(h.x + .5, 2.46, -.46), V(h.x + .32, 2.33, -.6), V(top.x + .03, top.y + .13, h.z + .02), top] : [a, V(a.x, swY - .19, -.6), V((a.x + h.x) / 2 + .05, swY - .22, -.55), V(top.x + .03, top.y + .09, h.z + .06), top];
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", .4);
    g.add(mesh(new THREE.TubeGeometry(curve, 44, .019, 6), mat(wires[i], .4)));
    const p = plug(wires[i]); p.position.copy(top).y += .01; g.add(p);
    const q = plug(wires[i]); q.position.set(a.x, a.y + .02, a.z + .03); q.rotation.x = 1.9; g.add(q);
    const pulse = [0].map(k => { const m = mesh(new THREE.SphereGeometry(.036, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), 0, 0, 0, false); m.userData = { k, live: true }; g.add(m); return m; });
    cables.push({ curve, pulse, led, id, speed: .16 + (i * 7 % 5) * .025, off: i * .37 });
  });
  // Wall clock that shows the real time in Dhaka
  const clock = new THREE.Group(), pale = mat(0xf6efe0, .8), ink = mat(0x1d2b28, .7); clock.position.set(2.1, 3.42, -1.18); g.add(clock);
  clock.add(mesh(new THREE.CylinderGeometry(.4, .4, .07, 40).rotateX(Math.PI / 2), mat(C.brass, .35, .7)), mesh(new THREE.CylinderGeometry(.35, .35, .02, 40).rotateX(Math.PI / 2), pale, 0, 0, .035));
  for (let i = 0; i < 12; i++) { const t = box(.018, i % 3 ? .04 : .075, .01, ink, Math.sin(i * Math.PI / 6) * .295, Math.cos(i * Math.PI / 6) * .295, .05); t.rotation.z = -i * Math.PI / 6; clock.add(t); }
  const hand = (l, w, m) => { const h = new THREE.Group(); h.add(box(w, l, .01, m, 0, l / 2 - .03, .056)); clock.add(h); return h; };
  const hands = [hand(.2, .026, ink), hand(.285, .018, ink)]; { const d = new Date(Date.now() + 6 * 36e5), mi = d.getUTCMinutes(), ho = d.getUTCHours() + mi / 60; hands[0].rotation.z = -ho * Math.PI / 6; hands[1].rotation.z = -mi * Math.PI / 30; }
  // Counter with bowls and a scale
  g.add(box(6.3, .1, .86, wood, 0, 1.05, .52), box(6.2, 1, .7, mat(C.wallDark, .8), 0, .52, .5));
  for (let i = 0; i < 6; i++) g.add(box(.86, .62, .03, mat(i % 2 ? 0x246f62 : 0x1c5a50, .8), -2.55 + i * 1.02, .53, .86));
  [[-2.55, C.turmeric], [-1.9, C.chilli], [-1.25, C.coriander, "seed"], [-.6, 0xf5ecd8], [.05, C.cumin, "seed"]].forEach(([x, c, k]) => g.add(bowl(x, 1.1, .56, c, rnd, k)));
  const scale = new THREE.Group(), br = mat(C.brass, .28, .85); scale.position.set(2.72, 1.1, .5); g.add(scale);
  scale.add(mesh(new THREE.CylinderGeometry(.15, .18, .05, 28), br, 0, .025, 0), mesh(new THREE.CylinderGeometry(.018, .025, .66, 12), br, 0, .36, 0));
  const beam = new THREE.Group(); beam.position.y = .69; scale.add(beam); beam.add(box(.78, .025, .025, br, 0, 0, 0), mesh(new THREE.SphereGeometry(.035, 14, 10), br, 0, .02, 0));
  const pans = [-1, 1].map(s => { const p = new THREE.Group(); p.position.x = s * .38; [-.1, .1].forEach(x => p.add(tube([V(0, 0, 0), V(x, -.36, 0)], .004, br, 2))); p.add(mesh(new THREE.SphereGeometry(.15, 24, 10, 0, Math.PI * 2, 0, .9).rotateX(Math.PI).scale(1, .7, 1), new THREE.MeshStandardMaterial({ color: C.brass, metalness: .85, roughness: .28, side: THREE.DoubleSide }), 0, -.31, 0)); if (s < 0) { const h = heap(.1, .07, C.turmeric, rnd); h.position.y = -.38; p.add(h); } else p.add(mesh(new THREE.CylinderGeometry(.045, .05, .09, 16), mat(0x46525a, .4, .7), 0, -.35, 0)); beam.add(p); return p; });
  // Sacks in front of the shop
  g.add(sack(-2.75, 1.72, .4, C.chilli, rnd, "flake"), sack(-1.8, 1.8, .42, C.turmeric, rnd), sack(-.85, 1.72, .4, 0xf6efe0, rnd, "seed"), sack(.08, 1.8, .38, C.cumin, rnd, "seed"));
  const m = mill(); m.position.set(2.2, 0, 1.75); m.rotation.y = -.35; m.scale.setScalar(.88); g.add(m);
  const man = keeper(); const manBox = new THREE.Group(); manBox.position.set(1.62, 0, -.3); manBox.add(man); g.add(manBox);
  // Striped awning
  const stripes = paint(1024, 64, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? "#f3ead7" : "#23786b"; x.fillRect(i * 64, 0, 64, h); } });
  const cloth = mesh(new THREE.PlaneGeometry(7.1, 1.1), new THREE.MeshStandardMaterial({ map: stripes, roughness: .85, side: THREE.DoubleSide }), 0, 4.4, 1.0); cloth.rotation.x = -1.22; g.add(cloth);
  for (let i = 0; i < 16; i++) { const f = mesh(new THREE.CircleGeometry(.222, 20, Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xf3ead7 : 0x23786b, roughness: .85, side: THREE.DoubleSide }), -3.33 + i * .444, 4.215, 1.518); g.add(f); }
  // Name sign with bulbs
  const sign = new THREE.Group(); sign.position.set(0, 5.1, .6); g.add(sign);
  sign.add(box(5.3, 1, .16, wood, 0, 0, 0));
  // The last line changes every few seconds, so every field gets its turn
  const specials = ["networks", "mobile apps", "web apps", "games", "AI models", "smart contracts", "computer vision"];
  const face = paint(2048, 352, () => {}), pen = face.image.getContext("2d");
  const write = (i) => {
    const x = pen, h = 352; x.fillStyle = "#10332e"; x.fillRect(0, 0, 2048, h); x.textBaseline = "alphabetic"; x.fillStyle = "#ffcf66"; x.font = "800 250px AnekSign"; x.fillText("সিহাব", 80, 262);
    const left = 80 + x.measureText("সিহাব").width + 90; x.fillStyle = "rgba(255,207,102,.45)"; x.fillRect(left - 48, 54, 6, h - 108);
    x.fillStyle = "#fdf6e6"; x.font = "780 expanded 170px Anek"; const w = x.measureText("CODE MASALA").width, room = 2048 - 80 - left; if (w > room) x.font = `780 expanded ${Math.floor(170 * room / w)}px Anek`; x.fillText("CODE MASALA", left, 178);
    x.font = "600 92px Anek"; x.fillStyle = "#8fd6c2"; x.fillText("Today's special:", left, 296); const q = x.measureText("Today's special: ").width; x.fillStyle = "#ffcf66"; x.fillText(specials[i % specials.length], left + q, 296); face.needsUpdate = true;
  }; write(0);
  sign.add(mesh(new THREE.PlaneGeometry(5.1, .82), new THREE.MeshStandardMaterial({ map: face, emissive: 0xffffff, emissiveMap: face, emissiveIntensity: .5, roughness: .75 }), 0, 0, .085, false));
  const at = []; for (let i = 0; i <= 20; i++) at.push([-2.62 + i * .262, .5], [-2.62 + i * .262, -.5]); [-.25, 0, .25].forEach(y => at.push([-2.62, y], [2.62, y]));
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.036, 8, 6), new THREE.MeshBasicMaterial(), at.length), mm = new THREE.Matrix4();
  at.forEach(([x, y], i) => { bulbs.setMatrixAt(i, mm.setPosition(x, y, .12)); bulbs.setColorAt(i, new THREE.Color(0xffdf9a)); }); sign.add(bulbs);
  // Hanging lamps
  const glow = paint(128, 128, (x) => { const r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,214,140,.95)"); r.addColorStop(.25, "rgba(255,180,90,.4)"); r.addColorStop(1, "rgba(255,160,60,0)"); x.fillStyle = r; x.fillRect(0, 0, 128, 128); });
  const lamps = [1.02, 3.0].map(x => { const l = new THREE.Group(); l.position.set(x, 3.55, .3); l.add(mesh(new THREE.CylinderGeometry(.006, .006, 1, 6), mat(0x222222), 0, .55, 0, false), mesh(new THREE.ConeGeometry(.2, .16, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x1f8175, side: THREE.DoubleSide, roughness: .4 }), 0, .03, 0, false), mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), 0, -.07, 0, false)); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(1.5); s.position.y = -.07; l.add(s); const p = new THREE.PointLight(0xffc47a, 9, 6, 1.7); p.position.y = -.16; l.add(p); l.userData.light = p; g.add(l); return l; });
  // Ground with a pool of light
  const floor = paint(512, 512, (x) => { const r = x.createRadialGradient(256, 256, 20, 256, 256, 256); r.addColorStop(0, "#fff"); r.addColorStop(.5, "#aaa"); r.addColorStop(.98, "#000"); x.fillStyle = r; x.fillRect(0, 0, 512, 512); });
  const ground = mesh(new THREE.CircleGeometry(6.4, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x31443d, alphaMap: floor, transparent: true, roughness: .55, metalness: .1 }), 0, -.02, .6); ground.castShadow = false;
  ground.material.alphaMap.colorSpace = THREE.NoColorSpace; floor.needsUpdate = true; g.add(ground);
  Object.values(jars).forEach(j => { j.jar.position.copy(j.home); g.add(j.jar); });
  [m, manBox, beam, ...lamps].forEach(o => o.userData.live = true); pans.forEach(p => { p.userData.live = true; bake(p); }); bake(beam); bake(g);
  return { group: g, jars, cables, bulbs, lamps, mill: m, man, beam, pans, write };
}

// The turning table in the projects section: eight jars around one network switch
function makeTable(ids) {
  const g = new THREE.Group(), R = 2.15, jars = [], hits = [], area = new THREE.CylinderGeometry(.55, .55, 1.5, 10), hidden = new THREE.MeshBasicMaterial({ visible: false });
  const rings = paint(1024, 1024, (x) => { x.fillStyle = "#7b5130"; x.fillRect(0, 0, 1024, 1024); const rnd = seeded(5); for (let i = 0; i < 46; i++) { x.strokeStyle = `rgba(${rnd() > .5 ? "40,22,10" : "190,140,90"},${.08 + rnd() * .14})`; x.lineWidth = 2 + rnd() * 9; x.beginPath(); x.arc(512, 512, 12 + i * 11 + rnd() * 5, 0, 7); x.stroke(); } });
  const top = mesh(new THREE.CircleGeometry(2.86, 72).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: rings, roughness: .5 }), 0, .001, 0, false); g.add(top);
  g.add(mesh(new THREE.CylinderGeometry(2.9, 2.82, .2, 72, 1, true), mat(C.woodDark, .6), 0, -.1, 0, false), mesh(new THREE.TorusGeometry(2.88, .035, 8, 90).rotateX(Math.PI / 2), mat(C.brass, .3, .8), 0, 0, 0, false));
  g.add(mesh(new THREE.CylinderGeometry(.5, .56, .1, 8), mat(0x24322f, .4, .5), 0, .05, 0), mesh(new THREE.CylinderGeometry(.42, .42, 1.15, 8).rotateY(Math.PI / 8), mat(0x1c2a28, .4, .5), 0, .65, 0), mesh(new THREE.CylinderGeometry(.46, .46, .06, 8).rotateY(Math.PI / 8), mat(C.brass, .3, .8), 0, 1.25, 0));
  const shade = paint(128, 128, (x) => { const r = x.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, "rgba(10,6,2,.75)"); r.addColorStop(.6, "rgba(10,6,2,.35)"); r.addColorStop(1, "rgba(10,6,2,0)"); x.fillStyle = r; x.fillRect(0, 0, 128, 128); });
  const shadeMat = new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }), pulses = [], leds = [];
  ids.forEach((id, i) => {
    const a = i / ids.length * Math.PI * 2, sin = Math.sin(a), cos = Math.cos(a), box3 = new THREE.Group(); box3.position.set(sin * R, 0, cos * R); box3.rotation.y = a; g.add(box3);
    const s = mesh(new THREE.PlaneGeometry(1.9, 1.9).rotateX(-Math.PI / 2), shadeMat, 0, .008, 0, false); s.renderOrder = 1; box3.add(s); box3.userData.live = true;
    const hit = mesh(area, hidden, 0, .75, 0, false); hit.userData.i = i; box3.add(hit); hits.push(hit);
    const out = r => V(sin * r, 0, cos * r), from = out(.44); from.y = 1.02;
    const mid = out(1.05); mid.y = 1.95; const near = out(1.7); near.y = 1.95; const end = out(R); end.y = 1.36;
    const curve = new THREE.CatmullRomCurve3([from, mid, near, end]); g.add(mesh(new THREE.TubeGeometry(curve, 36, .026, 7), mat(WIRES[i], .4), 0, 0, 0, false));
    const p = plug(WIRES[i]); p.scale.setScalar(1.5); p.position.copy(end); p.userData.live = true; g.add(p);
    const dot = mesh(new THREE.SphereGeometry(.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff3cf }), 0, 0, 0, false); dot.userData.live = true; g.add(dot); pulses.push({ dot, curve });
    const l = mesh(new THREE.SphereGeometry(.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8dffba }), sin * .4, .82, cos * .4, false); l.userData.live = true; g.add(l); leds.push(l);
    jars.push({ id, holder: box3, jar: null, plug: p, end, curve });
  });
  bake(g);
  return { group: g, jars, pulses, leds, hits };
}
