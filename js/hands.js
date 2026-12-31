// My hands on the desk. They follow the pointer of the visitor, touch things, type and hold the console.
// One object for each arm. The fingers bend at the real joints. 10 units = 1 metre.
function makeHands(T, scene, shared, look, tools) {
  const M = window.HANDS, V = (a = 0, b = 0, c = 0) => new T.Vector3(a, b, c), mix = (a, b, t) => a + (b - a) * t, clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), N = 27, J = M.names.length, UP = V(0, 1, 0);
  const raw = atob(M.bin), bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  let at = 0; const P = M.points, take = (K, n) => { const a = new K(bytes.buffer.slice(at, at + n * K.BYTES_PER_ELEMENT)); at += n * K.BYTES_PER_ELEMENT; return a; };
  const pos = take(Int16Array, P * 3), idx = take(Uint16Array, M.triangles * 3), nor = take(Int8Array, P * 3), col = take(Uint8Array, P * 4), bon = take(Uint8Array, P * 4), wei = take(Uint8Array, P * 4), shi = take(Uint8Array, P); M.bin = null;
  const skin = { value: null }, vertex = `uniform mat4 uB[${N}]; uniform float uS, uSide; attribute vec4 paint, bone, weight; attribute float shine; varying vec4 vP; varying vec3 vN, vW, vR, vRn; varying float vS;
    void main(){ vec4 p = vec4(position * uS, 1.); mat4 m = uB[int(bone.x + .5)] * weight.x + uB[int(bone.y + .5)] * weight.y + uB[int(bone.z + .5)] * weight.z + uB[int(bone.w + .5)] * weight.w; vec4 q = m * p; vN = mat3(m) * normal; vW = q.xyz; vP = paint; vS = shine; vR = vec3(p.x * uSide, p.yz); vRn = normal; gl_Position = projectionMatrix * viewMatrix * vec4(q.xyz, 1.); }`;
  const fragment = `precision highp float; ${look} uniform sampler2D uSkin; uniform vec4 uBox; varying vec4 vP; varying vec3 vN, vW, vR, vRn; varying float vS;
    vec3 lamp(vec3 at, vec3 c, vec3 n, float size){ vec3 d = at - vW; float r = length(d); return c * smoothstep(-.35, 1., dot(n, d / r)) / (1. + r * r / size); }
    void main(){
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW), tone = vP.rgb, L = normalize(vec3(-.42, .76, .50)); float ao = vP.a, isSkin = step(abs(vS - .16), .02);
      if (isSkin > .5) { vec2 u = vec2((vR.x - uBox.x) / (uBox.y - uBox.x), (vR.z - uBox.z) / (uBox.w - uBox.z)); float w = smoothstep(-.05, .45, normalize(vRn).y) * smoothstep(1., .85, u.y) * step(0., u.x) * step(u.x, 1.) * step(0., u.y); tone *= mix(vec3(1.), texture2D(uSkin, clamp(u, 0., 1.)).rgb * 2.318, w); }
      vec3 base = pow(tone, vec3(2.2)); float k = dot(n, L), h = n.y * .5 + .5; vec3 soft3 = mix(vec3(smoothstep(-.1, 1., k)), smoothstep(vec3(-.45, -.22, -.16), vec3(1.), vec3(k)), isSkin);
      vec3 day = base * (mix(vec3(.30, .27, .25), vec3(.66, .70, .76), h) * ao + soft3 * vec3(1.20, 1.09, .96) * mix(ao, 1., .4));
      vec3 night = base * (mix(vec3(.10, .085, .075), vec3(.20, .19, .20), h) * ao + (lamp(vec3(-7.6, 3.6, -2.2), vec3(2.6, 1.6, .85), n, 34.) + lamp(vec3(7., 1.2, -3.6), vec3(2.2, 1.25, .6), n, 26.) + soft3 * vec3(.50, .39, .30)) * mix(ao, 1., .35));
      vec3 H = normalize(L + v); float s = pow(max(dot(n, H), 0.), mix(60., 18., isSkin)) * vS, rim = pow(1. - clamp(dot(n, v), 0., 1.), 4.) * .05 * ao; day += s * .55 + rim; night += s * vec3(.30, .21, .13) + rim * vec3(.7, .45, .25);
      gl_FragColor = vec4(screen(film(mix(day, night, uMode))) + grain(gl_FragCoord.xy) / 255., 1.);
    }`;
  const E = (a) => new T.Matrix4().set(...a, 0, 0, 0, 1), flipX = new T.Matrix4().set(-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);

  // ---------- Poses: how much each finger bends at its three joints (thumb: bend, and turn over the palm)
  const POSES = {
    //        index            middle           ring             little           thumb
    point: [[.20, .12, .05], [1.12, 1.40, .8], [1.20, 1.45, .8], [1.22, 1.45, .8], [.16, .62, .70]],
    press: [[.34, .14, .04], [1.12, 1.40, .8], [1.20, 1.45, .8], [1.22, 1.45, .8], [.16, .62, .70]],
    aim: [[.02, .06, .04], [.90, 1.15, .6], [1.05, 1.25, .7], [1.12, 1.25, .7], [.20, .50, .50]],
    aimed: [[.12, .10, .03], [.90, 1.15, .6], [1.05, 1.25, .7], [1.12, 1.25, .7], [.20, .50, .50]],
    rest: [[.16, .22, .12], [.20, .26, .14], [.24, .28, .15], [.28, .30, .15], [.05, .12, .10]],
    type: [[.10, .26, .16], [.12, .28, .16], [.14, .28, .16], [.16, .26, .15], [.05, .12, .12]],
    mouse: [[.12, .20, .12], [.13, .22, .13], [.24, .36, .20], [.32, .42, .22], [.12, .15, .20]],
    hold: [[.62, .85, .40], [.66, .90, .42], [.70, .90, .42], [.72, .85, .42], [-.12, .10, .16]]
  };
  const flat = (p) => p.flat(), FING = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"], id = (n) => M.names.indexOf(n), root = id("wrist");
  const order = [root]; for (let k = 0; k < order.length; k++) M.parent.forEach((p, i) => { if (p === order[k]) order.push(i); });
  const turnX = new T.Matrix4(), turnY = new T.Matrix4(), tmp = new T.Matrix4(), A = V(), B = V(), C = V(), X = V(), Y = V(), Z = V();
  const rx = (m, a) => { const c = Math.cos(a), s = Math.sin(a); return m.set(1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1); }, ry = (m, a) => { const c = Math.cos(a), s = Math.sin(a); return m.set(c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1); };

  const arms = [-1, 1].map((side) => {                                                     // -1 = left, 1 = right
    const g = new T.BufferGeometry(), p = side < 0 ? pos.slice() : pos, n = side < 0 ? nor.slice() : nor, ix = side < 0 ? idx.slice() : idx; if (side < 0) { for (let i = 0; i < P; i++) { p[i * 3] *= -1; n[i * 3] *= -1; } for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } }
    g.setAttribute("position", new T.BufferAttribute(p, 3, true)); g.setAttribute("normal", new T.BufferAttribute(n, 3, true)); g.setAttribute("paint", new T.BufferAttribute(col, 4, true)); g.setAttribute("bone", new T.BufferAttribute(bon, 4, false)); g.setAttribute("weight", new T.BufferAttribute(wei, 4, true)); g.setAttribute("shine", new T.BufferAttribute(shi, 1, true)); g.setIndex(new T.BufferAttribute(ix, 1)); if (side > 0) g.setDrawRange(0, M.noWatch * 3);
    const bones = Array.from({ length: N }, () => new T.Matrix4()), mesh = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: vertex, fragmentShader: fragment, uniforms: { uMode: shared.uMode, uB: { value: bones }, uS: { value: M.scale }, uSide: { value: side }, uSkin: skin, uBox: { value: { x: M.box[0], y: M.box[1], z: M.box[2], w: M.box[3], isVector4: true } } } }));
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = -2; mesh.visible = false; scene.add(mesh);
    const touch = [], arm = []; { let h = 0, k = 0; for (let i = 0; i < P; i++) { let b = 0; for (let j = 1; j < 4; j++) if (wei[i * 4 + j] > wei[i * 4 + b]) b = j; const main = bon[i * 4 + b]; if (main < 25) { if (h++ % 16 === 0) touch.push(i); } else if (main === 25 && k++ % 12 === 0) arm.push(i); } }
    const bind = M.bind.map(b => { const m = E(b); return side < 0 ? flipX.clone().multiply(m).multiply(flipX) : m; }), inv = bind.map(b => b.clone().invert()), local = bind.map((b, i) => M.parent[i] < 0 ? b.clone() : inv[M.parent[i]].clone().multiply(b)), world = bind.map(() => new T.Matrix4());
    const shade = new T.Mesh(new T.PlaneGeometry(1, 1), tools.flat("#0c1413", 1, { map: tools.glow, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.renderOrder = 2; shade.visible = false; scene.add(shade);
    // Bend the fingers in the space of the hand
    function fingers(q) {
      for (const j of order) { const w = world[j]; if (j === root) { w.copy(bind[j]); continue; } w.copy(world[M.parent[j]]).multiply(local[j]); const nm = M.names[j]; let a = 0, tw = 0;
        for (let f = 0; f < 4; f++) if (nm.startsWith(FING[f])) { if (nm.endsWith("proximal")) a = q[f * 3]; else if (nm.endsWith("intermediate")) a = q[f * 3 + 1]; else if (nm.endsWith("distal")) a = q[f * 3 + 2]; }
        if (nm.startsWith("thumb")) { if (nm.endsWith("metacarpal")) { tw = q[12] * -side * .8; a = q[12] * .35; } else if (nm.endsWith("proximal")) a = q[13]; else if (nm.endsWith("distal")) a = q[14]; }
        if (a) w.multiply(rx(turnX, -a)); if (tw) w.multiply(ry(turnY, tw)); }
    }
    const tipOf = (pose) => { fingers(flat(POSES[pose])); return V().setFromMatrixPosition(world[id("index-finger-tip")]); }, tips = Object.fromEntries(["point", "press", "aim", "aimed"].map(n => [n, tipOf(n)]));
    return { side, touch, arm, fix: 0, rise: 0, high: 0, how: "down", mesh, bones, inv, world, fingers, tips, shade, p: V(), f: V(0, 0, -1), n: V(0, 1, 0), q: flat(POSES.rest), S: V(), goal: null, out: 1, far: 9, on: false };
  });

  // Where should the wrist be so that the pointing finger touches p? "in" = something upright, "down" = something on the desk
  function finger(i, p, how, S, lift = 0) {
    const a = arms[i], f = V(p.x - S.x, 0, p.z - S.z).normalize(), pitch = how === "in" ? mix(-.42, .30, clamp((p.y - .55) / .9)) : -.46; f.applyAxisAngle(UP, how === "in" ? .62 : .30); f.y = Math.tan(pitch); f.normalize(); const n = V(0, 1, 0).addScaledVector(f, -f.y).normalize(), z = f.clone().negate(), x = V().crossVectors(n, z), pose = how === "in" ? lift > .12 ? "aim" : "aimed" : lift > .12 ? "point" : "press", t = a.tips[pose];
    const w = p.clone().addScaledVector(x, -t.x).addScaledVector(n, -t.y).addScaledVector(z, -t.z); if (how === "in") w.addScaledVector(f, -lift - .06); else w.y += lift + .05; return { p: w, f, n, pose, how };
  }
  // How deep are these points of the skin inside a thing? Below zero means that there is air between them.
  const field = tools.field, heightAt = (x, z, wide) => { const F = field, u = Math.round((x - F.x0) / F.step), v = Math.round((z - F.z0) / F.step); return u < 0 || v < 0 || u >= F.w || v >= F.h ? -9 : (wide ? F.wide : F.y)[v * F.w + u]; };
  function depth(a, list, wide, part = 0) {                                                  // part 1: only tall things, part 2: only low things
    let deep = -9; const at = a.mesh.geometry.attributes.position.array; for (const i of list) { const x = at[i * 3] / 32767 * M.scale, y = at[i * 3 + 1] / 32767 * M.scale, z = at[i * 3 + 2] / 32767 * M.scale; let X1 = 0, Y1 = 0, Z1 = 0, tip = false; for (let k = 0; k < 4; k++) { const w = wei[i * 4 + k] / 255; if (!w) continue; const b = bon[i * 4 + k], e = a.bones[b].elements; if (b > 6 && b < 10) tip = true; X1 += w * (e[0] * x + e[4] * y + e[8] * z + e[12]); Y1 += w * (e[1] * x + e[5] * y + e[9] * z + e[13]); Z1 += w * (e[2] * x + e[6] * y + e[10] * z + e[14]); } const h = heightAt(X1, Z1, wide && !tip), d = h - Y1; if (d > deep && !(part === 1 && h < .5 || part === 2 && h >= .5)) deep = d; } return deep;
  }
  function update(dt, calm) {
    let busy = false;
    for (const a of arms) {
      const g = a.goal; a.on = !!g; const show = calm ? (g ? 0 : 1) : clamp(a.out + (g ? -dt : dt) * 2.6); if (show !== a.out) busy = true;
      if (g) { if (a.out >= .999 || calm) { a.p.copy(g.p); a.f.copy(g.f); a.n.copy(g.n); a.q = flat(POSES[g.pose]); a.S.copy(g.S); a.fix = a.rise = a.high = 0; } a.how = g.how || (g.pose === "hold" ? "hold" : "lie"); const k = 1 - Math.exp(-dt * (g.speed || 11)); a.p.lerp(g.p, k); a.f.lerp(g.f, k); a.n.lerp(g.n, k); a.S.lerp(g.S, 1 - Math.exp(-dt * 7)); const want = flat(POSES[g.pose]); for (let i = 0; i < 15; i++) a.q[i] = mix(a.q[i], want[i] + (g.bend ? g.bend[i] || 0 : 0), 1 - Math.exp(-dt * 16)); a.far = a.p.distanceTo(g.p); if (a.far > .012) busy = true; }
      a.out = show; a.mesh.visible = show < .999; a.shade.visible = a.mesh.visible; if (!a.mesh.visible) continue;
      // Hands come in from below the picture and leave the same way
      const s = show * show * (3 - 2 * show), wrist = A.copy(a.p).lerp(B.copy(a.S), s * .95); wrist.y += Math.sin(s * Math.PI) * .7; Z.copy(a.f).negate().normalize(); Y.copy(a.n).addScaledVector(Z, -a.n.dot(Z)).normalize(); X.crossVectors(Y, Z);
      a.fingers(a.q); const base = wrist.clone(), pose = () => { wrist.copy(base); if (a.how === "in") { wrist.addScaledVector(a.f, -a.fix); wrist.y += a.rise; } else wrist.y += a.fix; const hand = tmp.set(X.x, Y.x, Z.x, wrist.x, X.y, Y.y, Z.y, wrist.y, X.z, Y.z, Z.z, wrist.z, 0, 0, 0, 1).clone(); for (let j = 0; j < J; j++) a.bones[j].copy(hand).multiply(a.world[j]).multiply(a.inv[j]); }; pose();
      // The hand never goes into a thing: it moves up (or back) until its skin is free. A resting hand comes down until it touches.
      if (field && a.how === "in") {
        if (a.out > .02) a.fix = a.rise = 0; else {
          let n = 0; while (n++ < 24 && a.fix < 1.4 && depth(a, a.touch, false, 1) > .03) { a.fix += .05; pose(); } if (a.fix >= 1.4) { a.fix = 0; pose(); }
          const d = depth(a, a.touch, true, 2) + .02, r = a.rise; a.rise = Math.max(0, a.rise + (d > .004 ? d : Math.max(d, -dt * 1.6))); if (Math.abs(a.rise - r) > .002) { busy = true; pose(); }
          if (n === 1 && a.fix > 0) { const old = a.fix; a.fix = Math.max(0, a.fix - dt * 1.2); pose(); if (depth(a, a.touch, false, 1) > .03) { a.fix = old; pose(); } else busy = true; }
        }
      }
      else if (field && a.how !== "hold") { const least = a.how === "lie" ? -.5 : 0; for (let n = 0; n < 3; n++) { const d = depth(a, a.touch, !g?.tight) + .02; if (d > .004) { a.fix += Math.min(d, calm || n || a.out > 0 ? 9 : dt * 26); pose(); } else { if (!n) { const old = a.fix; a.fix = Math.max(least, a.fix + Math.max(d, calm ? -9 : -dt * 2.4)); if (Math.abs(old - a.fix) > .003) { busy = true; pose(); } } break; } } } else a.fix = 0;
      // Forearm and upper arm: two bones to the shoulder, which is outside the picture
      const l1 = M.elbow, l2 = 3.7, dir = C.copy(a.S).sub(wrist); let d = dir.length(); if (d < .01) { dir.set(0, 0, 1); d = 1; } dir.normalize(); const reach = Math.min(d, (l1 + l2) * .998), x = (l1 * l1 - l2 * l2 + reach * reach) / (2 * reach), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pole = V(a.side * .35, -.9, .1); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
      const elbow = V().copy(wrist).addScaledVector(dir, x).addScaledVector(pole, h); elbow.y += a.high; if (a.high) elbow.sub(wrist).setLength(l1).add(wrist); const floor = field ? Math.max(.75, heightAt(elbow.x, elbow.z, true) + .55) : .75; if (elbow.y < floor) { elbow.y = floor; elbow.sub(wrist).setLength(l1).add(wrist); if (elbow.y < .6) elbow.y = .6; }      // the arm lies on the desk, never in it
      const z1 = elbow.clone().sub(wrist).normalize(), end = a.S.clone().lerp(B.copy(a.S).addScaledVector(dir, 1), .5), far2 = Math.max(1, end.distanceTo(elbow) / l2), z2 = end.sub(elbow).normalize(), rest1 = V(0, 0, M.start), at1 = wrist.clone().addScaledVector(Z, M.start * .5).addScaledVector(z1, M.start * .5);
      const bone = (b, r, w, z, up, long = 1) => { const yy = up.clone().addScaledVector(z, -up.dot(z)).normalize(), xx = V().crossVectors(yy, z), e = a.bones[b].elements; e[0] = xx.x; e[1] = xx.y; e[2] = xx.z; e[3] = 0; e[4] = yy.x; e[5] = yy.y; e[6] = yy.z; e[7] = 0; e[8] = z.x * long; e[9] = z.y * long; e[10] = z.z * long; e[11] = 0; e[12] = w.x - e[8] * r; e[13] = w.y - e[9] * r; e[14] = w.z - e[10] * r; e[15] = 1; };
      bone(25, M.start, at1, z1, Y); bone(26, M.start + l1, at1.clone().addScaledVector(z1, l1), z2, Y, far2);
      if (field && a.how !== "hold") { const d = depth(a, a.arm, false) + .04, old = a.high; a.high = clamp(a.high + (d > .02 ? Math.min(d, dt * 6) : Math.max(d + .1, -dt)), 0, 1.1); if (Math.abs(a.high - old) > .004) busy = true; }
      const high = Math.max(0, wrist.y), sx = wrist.x + a.f.x * .9, sz = wrist.z + a.f.z * .9; a.shade.position.set(sx + high * .25, .035, sz + .1 - high * .1); a.shade.scale.setScalar(2.1 + high * .5); a.shade.material.uniforms.uAlpha.value = Math.abs(sx) < 11.4 && sz < 4.1 && sz > -4.3 ? clamp(.50 - high * .17) : 0;
    }
    return busy;
  }
  async function load() { const im = new Image(); im.src = "data:image/webp;base64," + M.skin; await im.decode(); const t = new T.Texture(im); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; skin.value = t; M.skin = null; }
  return { arms, finger, update, load, POSES };
}
