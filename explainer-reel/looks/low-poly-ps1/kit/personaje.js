// Personaje low-poly PS1: cráneo en caja con la cara como faceta frontal plana,
// texturas de 16 a 128 px pintadas por código, y variantes de atuendo.
// Depende del motor (Geo, tex, px, grain, mat) que entrega la skill low-poly-explainer.

const { face, faceTex, makeOfficial, REST } = (() => {
const { Geo, tex, px, grain, mat } = Lib;
const SKIN = '#e2bd95', SKIN2 = '#c49b6f', SKIN3 = '#9d7450', SKIN4 = '#75543a', FELD = '#5c6150', FELD2 = '#4c5041', FELD3 = '#6d7260', DARK = '#171518', DARK2 = '#232024', BOOT = '#15130f', BELT = '#2c2318', COLLAR = '#3a4230', HAIR = '#c9a662', HAIR2 = '#e8cc90', HAIR3 = '#a8873f', EYE = '#7d9aa6', BROW = '#7a5a2c', MOUTH = '#7e4038', RED = '#a8201f', RED2 = '#8c1a19';

const poly = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); };
function hard(g, w, h) { const d = g.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 100 ? 255 : 0; g.putImageData(d, 0, 0); }

// face: one full-bleed 64x64 picture mapped onto a flat plate on the front of the head,
// so nothing depends on a projection and no texel ever gets smeared across a side facet.
function faceTex(eyes = 'open', brow = 0) {
  return tex(64, 64, (g, r) => {
    px(g, 0, 0, 64, 64, SKIN);
    const m = (f) => { f(1); f(-1); }, X = (s, x) => 32 + s * x;

    // ---- hair fringe under the cap, parted to one side ----
    poly(g, [[0, 0], [64, 0], [64, 9], [48, 13], [32, 9], [16, 13], [0, 8]], HAIR);
    grain(g, r, 64, 13, 80, [HAIR2, HAIR3], 1, 0, 0);
    px(g, 24, 0, 2, 10, HAIR2); px(g, 26, 0, 1, 8, HAIR3);

    // ---- brow ridge, then the brows ----
    px(g, 14, 20, 36, 1, SKIN2);
    m((s) => { const cx = X(s, 11); for (let i = -4; i <= 4; i++) px(g, cx + i * 2 - 1, Math.round(23 + brow * s * i * -.6), 2, 2, BROW); });

    // ---- eyes ----
    m((s) => {
      const cx = X(s, 11), y = 28;
      if (eyes === 'closed') { px(g, cx - 6, y + 2, 12, 1, SKIN3); px(g, cx - 6, y + 3, 12, 2, SKIN4); return; }
      const wide = eyes === 'wide';
      const rows = wide ? [8, 10, 12, 12, 12, 12, 10, 8] : [8, 11, 12, 12, 11, 8], oy = wide ? y - 1 : y;
      px(g, cx - 6, oy - 1, 12, 1, SKIN3);
      rows.forEach((w, i) => px(g, cx - (w >> 1), oy + i, w, 1, '#f6f1e4'));
      const ir = wide ? [5, 7, 7, 7, 5] : [5, 7, 7, 5], iy = oy + 1;
      ir.forEach((w, i) => px(g, cx - (w >> 1), iy + i, w, 1, i === 0 ? '#394e56' : EYE));
      px(g, cx - 2, iy + 1, 4, 3, '#111517');
      px(g, cx - 3, iy, 2, 1, '#ffffff');
      px(g, cx - 5, oy + rows.length, 10, 1, SKIN2);
    });

    // ---- nose ----
    px(g, 29, 26, 6, 13, SKIN2); px(g, 31, 26, 2, 12, SKIN);
    px(g, 28, 38, 8, 2, SKIN2); px(g, 28, 39, 2, 2, SKIN4); px(g, 34, 39, 2, 2, SKIN4);
    px(g, 28, 41, 8, 1, SKIN3);

    // ---- mouth ----
    px(g, 25, 46, 14, 1, SKIN3);
    px(g, 24, 47, 16, 2, MOUTH);
    px(g, 25, 49, 14, 1, '#c28376');
    px(g, 26, 51, 12, 1, SKIN3);

    // ---- chin and jaw into the collar ----
    px(g, 26, 54, 12, 3, SKIN); px(g, 22, 57, 20, 2, SKIN2);
    px(g, 10, 60, 44, 4, SKIN3);
    grain(g, r, 26, 8, 10, ['rgba(70,48,30,.18)'], 1, 19, 53);

    hard(g, 64, 64);
  }, 41);
}
// the skull behind the plate: cylindrical, so hair and skin wrap evenly with no smearing
const headT = tex(64, 64, (g, r) => {
  px(g, 0, 0, 64, 64, SKIN2);
  px(g, 0, 0, 64, 18, HAIR); grain(g, r, 64, 18, 90, [HAIR2, HAIR3], 1, 0, 0);
  for (let x = 0; x < 64; x += 3) px(g, x, 16 + ((x * 7) % 4), 2, 3, HAIR3);
  px(g, 0, 54, 64, 10, SKIN2);
}, 42);
const FACES = {}; const face = (k) => FACES[k] || (FACES[k] = faceTex(...({ open: ['open', 0], closed: ['closed', 0], wide: ['wide', -.3], worried: ['open', .9], tired: ['closed', .2] }[k] || [k, 0])));

// cap band + visor, painted flat
// Bergmütze: soft field cap with a turned-up fold near the bottom edge and a small front button, not a stiff peaked cap
const capT = tex(64, 32, (g, r) => {
  px(g, 0, 0, 64, 32, FELD); grain(g, r, 64, 32, 60, [FELD2, FELD3], 2);
  px(g, 0, 20, 64, 2, FELD3); px(g, 0, 22, 64, 9, FELD2); grain(g, r, 64, 9, 40, [FELD3, FELD], 1, 0, 22);
  for (let x = 0; x < 64; x += 8) { px(g, x, 20, 4, 2, FELD3); px(g, x + 4, 29, 4, 2, FELD); }
  hard(g, 64, 32);
}, 51);
const buttonT = tex(8, 8, (g) => { px(g, 0, 0, 8, 8, '#8a8070'); px(g, 2, 2, 4, 4, '#55504a'); }, 52);
// party armband: red cloth and white disc, emblem abstracted to a lozenge to match the street banners
const bandT = tex(32, 32, (g, r) => {
  px(g, 0, 0, 32, 32, RED); grain(g, r, 32, 32, 60, [RED2, RED], 2);
  px(g, 0, 11, 32, 2, '#1a1512'); px(g, 0, 19, 32, 2, '#1a1512');
  const cx = 16, cy = 15, R = 10; for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= R * R) px(g, x, y, 1, 1, '#ece4d4');
  for (let k = -7; k <= 7; k++) { const w = 7 - Math.abs(k); px(g, cx - w, cy + k, w * 2 + 1, 1, '#17120f'); }
  hard(g, 32, 32);
}, 59);
// tunic: feldgrau wool, breast pockets, dark collar tabs, no insignia rendered — cut and colour read as period military dress
const bodyT = tex(128, 64, (g, r) => {
  px(g, 0, 0, 128, 64, FELD); grain(g, r, 128, 64, 260, [FELD2, FELD3, FELD], 2);
  for (const x of [8, 56, 72, 120]) px(g, x, 0, 1, 64, FELD2);
  px(g, 0, 0, 128, 10, COLLAR); grain(g, r, 128, 10, 40, [FELD2], 1);
  poly(g, [[22, 0], [42, 0], [40, 8], [24, 8]], COLLAR2());
  // breast pockets
  px(g, 14, 20, 16, 14, FELD2); px(g, 14, 20, 16, 2, FELD3); px(g, 20, 22, 4, 2, DARK2);
  px(g, 98, 20, 16, 14, FELD2); px(g, 98, 20, 16, 2, FELD3); px(g, 104, 22, 4, 2, DARK2);
  // buttons down the front
  for (const y of [14, 26, 38, 50]) px(g, 62, y, 4, 4, DARK2);
  hard(g, 128, 64);
  function COLLAR2() { return DARK2; }
}, 53);
const slvT = tex(32, 32, (g, r) => { px(g, 0, 0, 32, 32, FELD); grain(g, r, 32, 32, 60, [FELD2, FELD3], 2); px(g, 0, 27, 32, 2, FELD2); px(g, 0, 29, 32, 3, DARK2); }, 54);
const beltT = tex(32, 16, (g) => { px(g, 0, 0, 32, 16, BELT); px(g, 13, 2, 6, 12, '#4a3a22'); px(g, 14, 3, 4, 10, BELT); }, 55);
const breechT = tex(32, 32, (g, r) => { px(g, 0, 0, 32, 32, FELD2); grain(g, r, 32, 32, 50, [FELD, FELD3], 2); }, 56);
const bootT = tex(16, 32, (g, r) => { px(g, 0, 0, 16, 32, BOOT); grain(g, r, 16, 32, 30, [DARK2, '#0d0b08'], 1); px(g, 0, 0, 16, 3, '#2c2822'); }, 57);
const gloveT = tex(16, 16, (g) => { px(g, 0, 0, 16, 16, '#8a7860'); }, 58);

// the son's outfit: navy suit, white shirt, dark tie, and the Chilean presidential sash
const suitT = tex(128, 64, (g, r) => {
  px(g, 0, 0, 128, 64, '#2a3350'); grain(g, r, 128, 64, 220, ['#232c46', '#333d5c', '#2a3350'], 2);
  poly(g, [[26, 0], [38, 0], [36, 30], [32, 40], [28, 30]], '#e6e4de');
  poly(g, [[30, 4], [34, 4], [35, 36], [32, 44], [29, 36]], '#5e1a1c');
  poly(g, [[18, 0], [26, 0], [31, 30], [24, 25]], '#1e2740'); poly(g, [[46, 0], [38, 0], [33, 30], [40, 25]], '#1e2740');
  for (const y of [40, 50]) px(g, 62, y, 3, 3, '#1a2238');
  px(g, 95, 0, 2, 64, '#232c46'); hard(g, 128, 64);
}, 71);
const suitSlvT = tex(32, 32, (g, r) => { px(g, 0, 0, 32, 32, '#2a3350'); grain(g, r, 32, 32, 60, ['#232c46', '#333d5c'], 2); px(g, 0, 28, 32, 4, '#e6e4de'); }, 72);
const trouserT = tex(32, 32, (g, r) => { px(g, 0, 0, 32, 32, '#242c44'); grain(g, r, 32, 32, 50, ['#1e2640', '#2d364f'], 2); }, 73);
const handT = tex(16, 16, (g, r) => { px(g, 0, 0, 16, 16, '#d9b48c'); grain(g, r, 16, 16, 18, ['#c49b6f'], 1); }, 76);
const shoeT = tex(16, 32, (g, r) => { px(g, 0, 0, 16, 32, '#1a1714'); grain(g, r, 16, 32, 20, ['#262220'], 1); }, 74);
// the sash: blue, white and red along its length, with a star on the white
const sashT = tex(16, 64, (g, r) => {
  // the three stripes run along the sash, so across its width you read blue, white, red
  px(g, 0, 0, 5, 64, '#1b3a8c'); px(g, 5, 0, 6, 64, '#efeee9'); px(g, 11, 0, 5, 64, '#b4232a');
  grain(g, r, 16, 64, 40, ['rgba(0,0,0,.10)'], 1);
}, 75);
const REST = { x: 0, y: 0, z: 0, ry: 0, rx: 0, rz: 0, sq: 1, hip: 0, tw: 0, lean: 0, side: 0, hx: 0, hy: 0, hz: 0, lz: .16, lx: 0, le: -.25, ly: 0, rz_: .16, rx_: 0, re: -.25, ry_: 0, lh: 0, rh: 0, ll: 0, rl: 0, jaw: 0, face: 'open' };
function makeOfficial(side = 0, civil = false) {
  const butch = civil === 'butcher', suit = civil === true;       // 'butcher': shirt, apron, bare head; true: the president's suit
  const root = new THREE.Group(), mats = []; let tris = 0;
  const M = (o) => { const m = mat({ affine: .6, ...o }); mats.push(m); return m; };
  const add = (parent, geo, m, pos, name) => { tris += geo.tris; const o = new THREE.Mesh(geo.build(17 + mats.length), m); o.frustumCulled = false; if (pos) o.position.set(...pos); parent.add(o); if (name) o.name = name; return o; };
  const grp = (parent, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); parent.add(o); return o; };
  const mBody = M(butch ? { color: 0xe6e1d2 } : { map: civil ? suitT : bodyT, color: civil ? 0x2a3350 : 0x5c6150 }), mFace = M({ map: face('open'), color: 0xe2bd95, affine: 0 }), mHead = M({ map: headT, color: 0xc49b6f }), mSlv = M(butch ? { color: 0xe6e1d2 } : { map: civil ? suitSlvT : slvT, color: civil ? 0x2a3350 : 0x5c6150 }), mBreech = M(butch ? { color: 0x5a5a62 } : { map: civil ? trouserT : breechT, color: civil ? 0x242c44 : 0x4c5041 }), mBoot = M(butch ? { color: 0x2a1d14 } : { map: civil ? shoeT : bootT, color: civil ? 0x1a1714 : 0x15130f }), mBelt = M({ map: beltT, color: 0x2c2318 }), mGlove = M({ map: civil ? handT : gloveT, color: civil ? 0xd9b48c : 0xcfc2aa }), mCap = M({ map: capT, color: 0x5c6150 }), mBtn = M({ map: buttonT, color: 0x8a8070, affine: 0 }), mHair = M({ color: 0xc9a662 }), mBand = M({ map: bandT, color: 0xa8201f, affine: 0 }), mSash = M({ map: sashT, color: 0xefeee9, affine: 0 });

  const bod = grp(root, 0, .54, 0);
  // torso: slim build, buttoned tunic
  add(bod, new Geo().loft([{ y: -.02, rx: .205, rz: .155 }, { y: .14, rx: .245, rz: .18 }, { y: .38, rx: .255, rz: .18 }, { y: .60, rx: .20, rz: .15 }], 6, { map: 'face', rot: Math.PI / 6, cap1: false }), mBody);
  if (!civil) add(bod, new Geo().loft([{ y: .0, rx: .215, rz: .165 }, { y: .10, rx: .225, rz: .175 }], 6, { rot: Math.PI / 6 }), mBelt);
  // legs: slim, breeches tucked into tall boots
  const leg = (s) => {
    const g = grp(bod, s * .11, .0, 0);
    add(g, new Geo().loft([{ y: -.18, rx: .078, rz: .078 }, { y: -.02, rx: .105, rz: .105 }, { y: .18, rx: .125, rz: .12 }], 5, { rot: Math.PI / 4, cap0: false, cap1: false }), mBreech);
    add(g, new Geo().loft([{ y: -.46, rx: .068, rz: .082 }, { y: -.16, rx: .082, rz: .09 }], 5, { rot: Math.PI / 4, cap0: false, cap1: false }), civil ? mBreech : mBoot);
    add(g, new Geo().hexa((x, y, z) => [x * (z > 0 ? .09 : .075), (civil ? -.47 : -.49) + y * (civil ? .025 : .035), .03 + z * .12]), mBoot);
    return g;
  };
  const LL = leg(-1), RL = leg(1);
  // head + cap, fitted close so the band sits above the brow
  const neck = grp(bod, 0, .58, 0), head = grp(neck, 0, .02, 0);
  // the skull is a tapered box so the front is one flat facet; the face is exactly that facet,
  // drawn as its own quad at full texture resolution with no projection in between.
  const HS = (x, y, z) => [x * (y > 0 ? .126 : .104), y > 0 ? .44 : -.03, z * (y > 0 ? .132 : .116)];
  add(head, new Geo().hexa(HS, { front: null }), mHead);
  add(head, new Geo().hexa(HS, { back: null, left: null, right: null, top: null, bottom: null }), mFace);
  // the presidential sash, shoulder to opposite hip, standing just proud of the chest
  if (suit) {
    const S = new Geo(), A = [[-.20, .50], [-.10, .38], [.02, .24], [.14, .10]], hw = .050;
    for (let i = 0; i < A.length - 1; i++) {
      const [x0, y0] = A[i], [x1, y1] = A[i + 1];
      const zf = (x) => .205 - Math.abs(x) * .28;
      S.quad([x0 - hw, y0, zf(x0 - hw)], [x0 + hw, y0 + .035, zf(x0 + hw)], [x1 + hw, y1 + .035, zf(x1 + hw)], [x1 - hw, y1, zf(x1 - hw)],
             [0, i / 3], [1, i / 3], [1, (i + 1) / 3], [0, (i + 1) / 3]);
    }
    add(bod, S, mSash);
  }
  if (butch) {
    // butcher's apron: a bib to the chest, a skirt over the hips, a neck strap and a few stains
    const mApr = M({ color: 0xf3efe3 }), mStain = M({ color: 0x9a2f2a });
    add(bod, new Geo().box(.40, .86, .03, 0, .13, .205), mApr);
    for (const sx of [-1, 1]) add(bod, new Geo().box(.035, .30, .03, sx * .13, .64, .19), mApr);
    for (const [x, y, w, h] of [[-.08, .02, .07, .06], [.10, .22, .05, .09], [.0, -.18, .09, .05], [-.12, .36, .04, .05]]) add(bod, new Geo().box(w, h, .01, x, y, .225), mStain);
  }
  const cap = grp(head, 0, .405, 0);
  if (!civil) {
    add(cap, new Geo().loft([{ y: 0, rx: .145, rz: .150 }, { y: .06, rx: .150, rz: .155 }, { y: .14, rx: .105, rz: .110 }], 10, { map: 'cyl', cap1: true }), mCap);
    add(cap, new Geo().box(.03, .03, .01, 0, .03, .150), mBtn);
  }
  // arms: slim sleeve, elbow, glove
  const arm = (s) => {
    const sh = grp(bod, s * .165, .54, 0); add(sh, new Geo().loft([{ y: -.27, rx: .07, rz: .07 }, { y: .03, rx: .085, rz: .085 }], 4, { rot: Math.PI / 4, cap0: false, cap1: false, vr: [.3, 1] }), mSlv);
    if (s === -1 && !civil) add(sh, new Geo().hexa((x, y, z) => z > 0 ? [x * .082, -.10 + y * .05, .082] : [x * .078, -.10 + y * .048, -.02], { back: null, top: null, bottom: null, left: null, right: null }), mBand, null, 'band');
    const el = grp(sh, 0, -.27, 0); add(el, new Geo().loft([{ y: -.24, rx: .062, rz: .062 }, { y: .01, rx: .07, rz: .07 }], 4, { rot: Math.PI / 4, cap0: false, cap1: false, vr: [0, .7] }), mSlv);
    const hd = grp(el, 0, -.24, 0); add(hd, new Geo().hexa((x, y, z) => [x * (y > 0 ? .055 : .07), -.07 + y * .07, z * (y > 0 ? .042 : .038)]), mGlove);
    return { sh, el, hd };
  };
  const AL = arm(-1), AR = arm(1);
  // a bolt-action rifle, carried in the right hand and steadied by the left
  const gun = new THREE.Group(); bod.add(gun); gun.position.set(.13, .50, .22); gun.rotation.set(0, -.28, 0); gun.visible = false;
  const mWood = M({ color: 0x66472a }), mSteel2 = M({ color: 0x3a3d42 });
  add(gun, new Geo().box(.07, .10, .62, 0, 0, .18), mWood);
  add(gun, new Geo().box(.06, .13, .22, 0, -.02, -.20), mWood);
  add(gun, new Geo().box(.035, .035, .78, 0, .03, .62), mSteel2);
  add(gun, new Geo().box(.05, .06, .13, 0, .02, .04), mSteel2);
  add(gun, new Geo().box(.03, .07, .03, .05, .0, .02), mSteel2);
  const flash = new THREE.Group(); gun.add(flash); flash.position.set(0, .03, 1.02); flash.visible = false;
  const mFl1 = M({ color: 0xfff0b0, em: 1 }), mFl2 = M({ color: 0xffb53c, em: 1 });
  // a star burst: crossed spikes around the muzzle plus a hot core and a forward tongue
  for (const a of [0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4]) { const sp = add(flash, new Geo().box(.34, .03, .03, 0, 0, .02), a % (Math.PI / 2) ? mFl2 : mFl1); sp.rotation.z = a; }
  add(flash, new Geo().box(.12, .12, .06, 0, 0, .0), mFl1);
  add(flash, new Geo().box(.08, .08, .30, 0, 0, .18), mFl2);
  const inv = new THREE.Matrix4();
  function pose(q) {
    const p = { ...REST, ...q };
    root.position.set(p.x, p.y, p.z); root.rotation.set(p.rx, p.ry, p.rz); root.scale.set(1 / Math.sqrt(p.sq), p.sq, 1 / Math.sqrt(p.sq));
    bod.position.y = .54 + p.hip; bod.rotation.set(p.lean, p.tw, p.side); head.rotation.set(p.hx, p.hy, p.hz);
    AL.sh.rotation.set(p.lx, p.ly, -p.lz); AL.el.rotation.set(p.le, 0, 0);
    AR.sh.rotation.set(p.rx_, p.ry_, p.rz_); AR.el.rotation.set(p.re, 0, 0);
    LL.rotation.set(p.ll - p.lean, 0, -p.side); RL.rotation.set(p.rl - p.lean, 0, -p.side);
    mFace.uniforms.map.value = face(p.face);
    root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert();
    for (const m of mats) { m.uniforms.uRoot.value.copy(root.matrixWorld); m.uniforms.uRootI.value.copy(inv); m.uniforms.uSide.value = side; }
  }
  const set = (k, v) => { for (const m of mats) m.uniforms[k].value = v; };
  pose({});
  return { root, pose, set, mats, mFace, head, gun, flash, arms: { AL, AR }, bod, get tris() { return tris; } };
}
return { face, faceTex, makeOfficial, REST };
})(); Object.assign(Lib, { face, faceTex, makeOfficial, REST });
