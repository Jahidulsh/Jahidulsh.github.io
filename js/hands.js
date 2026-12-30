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
    point: [[.04, .06, .04], [.62, .85, .42], [.78, 1.0, .5], [.86, 1.0, .5], [.22, .30, .28]],
    press: [[.20, .10, .02], [.62, .85, .42], [.78, 1.0, .5], [.86, 1.0, .5], [.22, .30, .28]],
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
    const bind = M.bind.map(b => { const m = E(b); return side < 0 ? flipX.clone().multiply(m).multiply(flipX) : m; }), inv = bind.map(b => b.clone().invert()), local = bind.map((b, i) => M.parent[i] < 0 ? b.clone() : inv[M.parent[i]].clone().multiply(b)), world = bind.map(() => new T.Matrix4());
    const shade = new T.Mesh(new T.PlaneGeometry(1, 1), tools.flat("#0c1413", 1, { map: tools.glow, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.renderOrder = 2; shade.visible = false; scene.add(shade);
    // Bend the fingers in the space of the hand
    function fingers(q) {
      for (const j of order) { const w = world[j]; if (j === root) { w.copy(bind[j]); continue; } w.copy(world[M.parent[j]]).multiply(local[j]); const nm = M.names[j]; let a = 0, tw = 0;
        for (let f = 0; f < 4; f++) if (nm.startsWith(FING[f])) { if (nm.endsWith("proximal")) a = q[f * 3]; else if (nm.endsWith("intermediate")) a = q[f * 3 + 1]; else if (nm.endsWith("distal")) a = q[f * 3 + 2]; }
        if (nm.startsWith("thumb")) { if (nm.endsWith("metacarpal")) { tw = q[12] * -side * .8; a = q[12] * .35; } else if (nm.endsWith("proximal")) a = q[13]; else if (nm.endsWith("distal")) a = q[14]; }
        if (a) w.multiply(rx(turnX, -a)); if (tw) w.multiply(ry(turnY, tw)); }
    }
    const tipOf = (pose) => { fingers(flat(POSES[pose])); return V().setFromMatrixPosition(world[id("index-finger-tip")]); }, tips = { point: tipOf("point"), press: tipOf("press") };
    return { side, mesh, bones, inv, world, fingers, tips, shade, p: V(), f: V(0, 0, -1), n: V(0, 1, 0), q: flat(POSES.rest), S: V(), goal: null, out: 1, far: 9, on: false };
  });

  // Where should the wrist be so that the pointing finger touches p? "in" = something upright, "down" = something on the desk
  function finger(i, p, how, S, lift = 0) {
    const a = arms[i], f = V(p.x - S.x, 0, p.z - S.z).normalize(), pitch = how === "in" ? clamp((p.y - 1.2) * .06, -.1, .16) - .04 : -.24; f.y = Math.tan(pitch); f.normalize(); const n = V(0, 1, 0).addScaledVector(f, -f.y).normalize(), z = f.clone().negate(), x = V().crossVectors(n, z), pose = lift > .12 ? "point" : "press", t = a.tips[pose];
    const w = p.clone().addScaledVector(x, -t.x).addScaledVector(n, -t.y).addScaledVector(z, -t.z); if (how === "in") w.addScaledVector(f, -lift - .05); else w.y += lift + .05; return { p: w, f, n, pose };
  }
  function update(dt, calm) {
    let busy = false;
    for (const a of arms) {
      const g = a.goal; a.on = !!g; const show = calm ? (g ? 0 : 1) : clamp(a.out + (g ? -dt : dt) * 2.6); if (show !== a.out) busy = true;
      if (g) { if (a.out >= .999 || calm) { a.p.copy(g.p); a.f.copy(g.f); a.n.copy(g.n); a.q = flat(POSES[g.pose]); a.S.copy(g.S); } const k = 1 - Math.exp(-dt * (g.speed || 11)); a.p.lerp(g.p, k); a.f.lerp(g.f, k); a.n.lerp(g.n, k); a.S.lerp(g.S, 1 - Math.exp(-dt * 7)); const want = flat(POSES[g.pose]); for (let i = 0; i < 15; i++) a.q[i] = mix(a.q[i], want[i] + (g.bend ? g.bend[i] || 0 : 0), 1 - Math.exp(-dt * 16)); a.far = a.p.distanceTo(g.p); if (a.far > .012) busy = true; }
      a.out = show; a.mesh.visible = show < .999; a.shade.visible = a.mesh.visible; if (!a.mesh.visible) continue;
      // Hands come in from below the picture and leave the same way
      const s = show * show * (3 - 2 * show), wrist = A.copy(a.p).lerp(B.copy(a.S), s * .95); wrist.y += Math.sin(s * Math.PI) * .7; Z.copy(a.f).negate().normalize(); Y.copy(a.n).addScaledVector(Z, -a.n.dot(Z)).normalize(); X.crossVectors(Y, Z);
      const hand = tmp.set(X.x, Y.x, Z.x, wrist.x, X.y, Y.y, Z.y, wrist.y, X.z, Y.z, Z.z, wrist.z, 0, 0, 0, 1).clone(); a.fingers(a.q); for (let j = 0; j < J; j++) a.bones[j].copy(hand).multiply(a.world[j]).multiply(a.inv[j]);
      // Forearm and upper arm: two bones to the shoulder, which is outside the picture
      const l1 = M.elbow, l2 = 3.7, dir = C.copy(a.S).sub(wrist); let d = dir.length(); if (d < .01) { dir.set(0, 0, 1); d = 1; } dir.normalize(); const reach = Math.min(d, (l1 + l2) * .998), x = (l1 * l1 - l2 * l2 + reach * reach) / (2 * reach), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pole = V(a.side * .35, -.9, .1); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
      const elbow = V().copy(wrist).addScaledVector(dir, x).addScaledVector(pole, h); if (elbow.y < .75) { elbow.y = .75; elbow.sub(wrist).setLength(l1).add(wrist); if (elbow.y < .6) elbow.y = .6; }      // the arm lies on the desk, never in it
      const z1 = elbow.clone().sub(wrist).normalize(), end = a.S.clone().lerp(B.copy(a.S).addScaledVector(dir, 1), .5), far2 = Math.max(1, end.distanceTo(elbow) / l2), z2 = end.sub(elbow).normalize(), rest1 = V(0, 0, M.start), at1 = wrist.clone().addScaledVector(Z, M.start * .5).addScaledVector(z1, M.start * .5);
      const bone = (b, r, w, z, up, long = 1) => { const yy = up.clone().addScaledVector(z, -up.dot(z)).normalize(), xx = V().crossVectors(yy, z), e = a.bones[b].elements; e[0] = xx.x; e[1] = xx.y; e[2] = xx.z; e[3] = 0; e[4] = yy.x; e[5] = yy.y; e[6] = yy.z; e[7] = 0; e[8] = z.x * long; e[9] = z.y * long; e[10] = z.z * long; e[11] = 0; e[12] = w.x - e[8] * r; e[13] = w.y - e[9] * r; e[14] = w.z - e[10] * r; e[15] = 1; };
      bone(25, M.start, at1, z1, Y); bone(26, M.start + l1, at1.clone().addScaledVector(z1, l1), z2, Y, far2);
      const high = Math.max(0, wrist.y), sx = wrist.x + a.f.x * .9, sz = wrist.z + a.f.z * .9; a.shade.position.set(sx + high * .25, .035, sz + .1 - high * .1); a.shade.scale.setScalar(2.1 + high * .5); a.shade.material.uniforms.uAlpha.value = Math.abs(sx) < 11.4 && sz < 4.1 && sz > -4.3 ? clamp(.50 - high * .17) : 0;
    }
    return busy;
  }
  async function load() { const im = new Image(); im.src = "data:image/webp;base64," + M.skin; await im.decode(); const t = new T.Texture(im); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; skin.value = t; M.skin = null; }
  return { arms, finger, update, load, POSES };
}
