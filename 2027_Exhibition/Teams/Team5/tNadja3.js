// Reactive Signs 2026
// Nadja Kovacs / Tamara Bader / Emma Zhang
//
// GLASKUGELN – Schwarz-weiß, mit Graustufen für Tiefe.
//
//   HINTERGRUND : kleine, ferne Glaskugeln mit hauchdünnen Linien. Autonom und ruhig.
//                 Sie erzeugen die konstante Tiefe.
//   VORDERGRUND : Glaskugeln, Monde und kräftigere Linien sammeln sich nur dort,
//                 wo sich ein von der Kamera erkannter Punkt bewegt. Mehrere Punkte
//                 bilden mehrere unabhängige Gebilde.
//   LICHT       : kommt aus der linken oberen Ecke (Glanzlicht, Schatten, Brennfleck
//                 im Glas gegenüber der Lichtquelle).
//   MONDE       : Die größten Kugeln werden von einer kleineren Kugel umkreist.
//   GRAVUR      : Überlappen sich in seltenen Fällen zwei Monde, erscheint auf den
//                 beiden Mutterkugeln ein eingraviertes X, das innerhalb von 3 Sekunden
//                 langsam wieder verschwindet.
//
// Tracking: poster.posNormal (0..1). Mehrere Punkte: siehe readPeople().

// =====================================================================
//  PARAMETER – hier alles anpassen
//  Größen in "px bei 1080 Pixel Höhe"; sie skalieren mit der Bildschirmhöhe.
// =====================================================================
const CFG = {
  // ---------- Eingabe / Achsen ----------
  INVERT_X: true,            // links/rechts umkehren
  INVERT_Y: true,            // oben/unten umkehren
  SWAP_XY: false,            // X und Y vertauschen
  NEAR_IS_LOW_Y: true,       // true: kleiner Y-Wert der Library = Person nah am Bildschirm
  USER_SMOOTH: 0.12,         // Sekunden, wie träge die Position geglättet wird
  USER_MATCH_DIST: 0.2,      // Anteil der Bildschirmbreite, um Punkte wiederzuerkennen
  USER_TIMEOUT: 1.5,         // Sekunden bis ein verschwundener Punkt entfernt wird
  MOVE_THRESHOLD: 0.02,      // Zittern des Trackings ignorieren (Bildhöhen pro Sekunde)
  ACTIVITY_GAIN: 5,          // wie stark Bewegung die Aktivität erhöht
  ACTIVITY_DECAY: 4.0,       // Sekunden, bis die Aktivität nach Stillstand abklingt

  // ---------- Anzahl ----------
  FG_COUNT: 110,             // Kugeln im Vordergrund (Interaktion)
  BG_COUNT: 140,             // Kugeln im Hintergrund (Tiefe)
  BIG_SHARE: 0.1,            // Anteil der großen Kugeln (nur diese haben einen Mond)

  // ---------- Kugelgrößen (Radius) ----------
  FG_SIZE_SMALL: [4, 8],
  FG_SIZE_MEDIUM: [9, 14],
  FG_SIZE_BIG: [20, 28],
  FG_SHARE_SMALL: 0.6,       // Anteil kleine Kugeln (der Rest nach den großen = mittel)
  BG_SIZE: [1.5, 5],

  // ---------- Glas ----------
  GLASS_BODY: 1.0,           // Dichte des Glaskörpers (Rand dichter als Mitte)
  GLASS_RIM: 1.0,            // Randlicht
  GLASS_CAUSTIC: 1.0,        // Brennfleck gegenüber der Lichtquelle
  GLASS_SPECULAR: 1.0,       // Glanzlicht
  PULSE_AMP: [0.015, 0.04],  // ganz leichtes, unabhängiges Pulsieren
  PULSE_SPEED: [0.4, 1.0],

  // ---------- Monde ----------
  MOON_ORBIT: [2.2, 3.0],    // Bahnradius relativ zur Kugel
  MOON_SIZE: [0.22, 0.3],    // Mondgröße relativ zur Kugel
  MOON_SPEED: [0.35, 0.8],   // Umlaufgeschwindigkeit (rad/s)
  MOON_TILT: [0.35, 1.1],    // Neigung der Bahn (rad)
  ORBIT_ALPHA: 0.09,         // Sichtbarkeit der Mondbahn (ganz subtil, 0 = aus)

  // ---------- Gravur ----------
  ENGRAVE_TIME: 3.0,         // Sekunden, bis das X wieder verschwunden ist
  ENGRAVE_IN: 0.35,          // Sekunden: Einblenden
  ENGRAVE_HOLD: 0.5,         // Sekunden: voll sichtbar (danach langsames Verschwinden)
  HIT_FACTOR: 0.55,          // wie stark sich Monde überlappen müssen (Anteil der Radien)
  HIT_DEPTH: 0.06,           // max. Tiefenunterschied der beiden Monde
  ENGRAVE_CHANCE: 0.7,       // Wahrscheinlichkeit bei einem Treffer
  ENGRAVE_COOLDOWN: 12,      // Sekunden Pause je Kugel
  ENGRAVE_GAP: 3,            // Sekunden Mindestabstand zwischen zwei Gravuren
  X_SIZE: 0.62,              // Größe des X relativ zum Kugelradius
  X_WIDTH: 0.085,            // Furchenbreite
  X_ROT: [-0.4, 0.4],        // zufällige Drehung (rad)

  // ---------- Tiefe ----------
  PERSP: 2.4,                // Stärke der Perspektive
  FG_Z: [0, 0.2],            // Tiefenbereich Vordergrund (0 = nah, 1 = fern)
  BG_Z: [0.35, 1],           // Tiefenbereich Hintergrund
  BG_Z_BIAS: 1.2,            // >1 = mehr Kugeln in der Nähe
  USER_Z_NEAR: -0.04,        // Person nah am Bildschirm: Gebilde kommt nach vorn
  USER_Z_FAR: 0.18,          // Person weit weg: Gebilde rückt in die Tiefe
  FOG_POWER: 0.8,
  FOG_MIN: 0.07,             // Helligkeit der fernsten Kugeln
  CAM_SWAY: 40,              // sanfter Kameraschwenk des Hintergrunds (px)
  CAM_SPEED: 0.04,

  // ---------- Hintergrund-Atmosphäre ----------
  HAZE: 0.05,                // heller Dunst in der Tiefe
  VIGNETTE: 0.55,            // Abdunkeln der Ränder
  LIGHT_GLOW: 0.08,          // Lichtschein aus der linken oberen Ecke

  // ---------- Bewegung ----------
  BG_DRIFT: 40,
  BG_DRIFT_SPEED: 0.05,
  FG_DRIFT: 28,
  FG_DRIFT_SPEED: 0.1,

  // ---------- Physik (Vordergrund) ----------
  SPRING_FREE: 1.0,          // Feder zur Ruheposition ohne Person
  SPRING_USER: 6,            // Feder zur Person
  DAMPING: 3.4,              // Dämpfung (höher = zäher)
  MAX_SPEED: 800,
  USER_DRAG: 2.0,            // Mitreißen durch die Bewegung der Person
  REPEL_PAD: 2.6,            // Abstand, den Kugeln halten (x Radien); Monde brauchen Platz
  REPEL_K: 12,
  LINK_SPRING: 1.2,
  LINK_REST: 0.8,            // Ruhelänge der Linienfedern (Anteil von LINK_DIST_FG)
  Z_FOLLOW: 2.5,

  // ---------- Interaktion ----------
  INFLUENCE_RADIUS: 0.42,    // Reichweite je Punkt (Anteil der Bildschirmhöhe)
  CLUSTER_RADIUS: 0.17,      // Größe des Gebildes (Anteil der Bildschirmhöhe)
  PULL: 0.9,                 // Stärke, mit der Kugeln zum Punkt gezogen werden
  FORM_STRENGTH: 0.5,        // 0 = lose Wolke, 1 = klare Spiralarme
  FORM_ARMS: 3,
  FORM_TWIST: 1.4,
  SWIRL_SPEED: 0.1,          // langsame Drehung des Gebildes (rad/s)
  LEAN: 0.25,
  NEAR_SQUEEZE: 0.2,
  IDLE_VIS: 0.18,            // Sichtbarkeit der Vordergrund-Kugeln ohne Bewegung
  VIS_RATE: 2.0,             // wie schnell sie ein- und ausblenden
  BOOST_SIZE: 0.12,          // Kugeln im Interaktionsbereich werden leicht größer

  // ---------- Linien (gerade) ----------
  LINK_DIST_FG: 150,         // Reichweite im Vordergrund
  LINK_MAX_FG: 3,
  LINK_Z_TOL_FG: 0.2,
  LINK_ALPHA_FG: [0.75, 0.2],  // Deckkraft nah -> fern
  LINK_W_FG: [1.7, 0.8],
  LINK_GLOW: 0.14,           // weicher Schein um die Linien
  LINK_BOOST_A: 0.2,
  LINK_BOOST_W: 0.5,
  LINK_DIST_BG: 170,         // im Hintergrund: schwächer als bei der Interaktion
  LINK_MAX_BG: 2,
  LINK_Z_TOL_BG: 0.3,
  LINK_ALPHA_BG: 0.12,
  LINK_W_BG: 0.5,

  // ---------- Licht und Schatten (Licht oben links) ----------
  LIGHT_X: -0.12,            // Lichtquelle (Anteil der Breite, negativ = außerhalb)
  LIGHT_Y: -0.12,
  SHADOW_ALPHA: 0.4,
  SHADOW_OFFSET: 0.5,        // Versatz des Schattens (x Radius)
  SHADOW_SCALE: 1.15,

  // ---------- Debug ----------
  DEBUG: false
};

// =====================================================================
//  Ab hier der Code
// =====================================================================
let W, H, K, cx, cy, lightX, lightY;
let particles = [], fg = [], bg = [], bigs = [];
let fgLinks = [], bgLinks = [];
let users = [];
let glassSprite, shadowSprite;
let lastT = 0, lastEngrave = -999;
const items = [];

const rr = (r) => random(r[0], r[1]);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
const persp = (z) => 1 / (1 + Math.max(-0.5, z) * CFG.PERSP);
const fogOf = (z) => lerp(1, CFG.FOG_MIN, Math.pow(clamp01(z), CFG.FOG_POWER));

function setup() {
  createPosterCanvas();
  noCursor();
  randomSeed(11);
  noiseSeed(11);
  readSize();
  makeSprites();
  buildWorld();
  background(0);
}

function readSize() {
  W = width; H = height;
  K = H / 1080;
  cx = W / 2; cy = H / 2;
  lightX = CFG.LIGHT_X * W;
  lightY = CFG.LIGHT_Y * H;
}

// ---------------------------------------------------------------------
//  Glaskugel (Licht oben links): dichter Rand, Randlicht, Glanzlicht,
//  Brennfleck auf der der Lichtquelle gegenüberliegenden Seite
// ---------------------------------------------------------------------
function makeSprites() {
  const S = 192, R = S / 2 - 3, C = S / 2;
  glassSprite = document.createElement('canvas');
  glassSprite.width = glassSprite.height = S;
  let c = glassSprite.getContext('2d');
  const dx = -Math.SQRT1_2, dy = -Math.SQRT1_2;       // Richtung zum Licht

  // Glaskörper: Mitte durchsichtig, Rand dichter (Fresnel)
  const b = CFG.GLASS_BODY;
  const body = c.createRadialGradient(C, C, R * 0.15, C, C, R);
  body.addColorStop(0, `rgba(255,255,255,${0.03 * b})`);
  body.addColorStop(0.55, `rgba(255,255,255,${0.06 * b})`);
  body.addColorStop(0.85, `rgba(255,255,255,${0.16 * b})`);
  body.addColorStop(1, `rgba(255,255,255,${0.34 * b})`);
  c.fillStyle = body;
  c.beginPath();
  c.arc(C, C, R, 0, Math.PI * 2);
  c.fill();

  c.globalCompositeOperation = 'source-atop';

  // Brennfleck: das Licht wird durch die Kugel gebündelt, gegenüber der Lichtquelle
  const fx = C - dx * R * 0.42, fy = C - dy * R * 0.42;
  const caustic = c.createRadialGradient(fx, fy, 0, fx, fy, R * 0.55);
  caustic.addColorStop(0, `rgba(255,255,255,${0.5 * CFG.GLASS_CAUSTIC})`);
  caustic.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = caustic;
  c.fillRect(0, 0, S, S);

  // heller Saum am Rand gegenüber dem Licht
  const ex = C - dx * R, ey = C - dy * R;
  const crescent = c.createRadialGradient(ex, ey, 0, ex, ey, R * 0.5);
  crescent.addColorStop(0, `rgba(255,255,255,${0.35 * CFG.GLASS_CAUSTIC})`);
  crescent.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = crescent;
  c.fillRect(0, 0, S, S);

  // Randlicht: auf der Lichtseite am hellsten
  const rim = c.createLinearGradient(C + dx * R, C + dy * R, C - dx * R, C - dy * R);
  rim.addColorStop(0, `rgba(255,255,255,${0.9 * CFG.GLASS_RIM})`);
  rim.addColorStop(1, `rgba(255,255,255,${0.4 * CFG.GLASS_RIM})`);
  c.strokeStyle = rim;
  c.lineWidth = 2.6;
  c.beginPath();
  c.arc(C, C, R - 1.3, 0, Math.PI * 2);
  c.stroke();

  // Glanzlicht (Spiegelung der Lichtquelle) oben links
  c.save();
  c.translate(C + dx * R * 0.5, C + dy * R * 0.5);
  c.rotate(Math.atan2(dy, dx) + Math.PI / 2);
  c.scale(1, 0.55);
  const sp = c.createRadialGradient(0, 0, 0, 0, 0, R * 0.22);
  sp.addColorStop(0, `rgba(255,255,255,${0.95 * CFG.GLASS_SPECULAR})`);
  sp.addColorStop(0.5, `rgba(255,255,255,${0.35 * CFG.GLASS_SPECULAR})`);
  sp.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = sp;
  c.fillRect(-R, -R, R * 2, R * 2);
  c.restore();

  // Schatten
  shadowSprite = document.createElement('canvas');
  shadowSprite.width = shadowSprite.height = 128;
  c = shadowSprite.getContext('2d');
  const sg = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  sg.addColorStop(0, 'rgba(0,0,0,1)');
  sg.addColorStop(0.6, 'rgba(0,0,0,0.7)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sg;
  c.fillRect(0, 0, 128, 128);
}

// ---------------------------------------------------------------------
//  Welt aufbauen
// ---------------------------------------------------------------------
// Erzeugt eine Kugel. layer: 'bg' (Tiefe) oder 'fg' (Interaktion), big: große Kugel.
function spawn(layer, big) {
  const isBg = layer === 'bg';
  const z = isBg
    ? lerp(CFG.BG_Z[0], CFG.BG_Z[1], pow(random(), CFG.BG_Z_BIAS))
    : random(CFG.FG_Z[0], CFG.FG_Z[1]);
  const s = persp(z);
  const spread = 1.1 / s;
  const r = random();
  const size = (isBg ? rr(CFG.BG_SIZE)
    : big ? rr(CFG.FG_SIZE_BIG)
    : r < CFG.FG_SHARE_SMALL ? rr(CFG.FG_SIZE_SMALL)
    : rr(CFG.FG_SIZE_MEDIUM)) * K;

  const p = {
    layer, big,
    z, hz: z,
    hx: random(-W / 2, W / 2) * spread,
    hy: random(-H / 2, H / 2) * spread,
    x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0,
    tx: 0, ty: 0, tz: z, pull: 0, user: null,
    size, seed: random(1000),
    vis: isBg ? 1 : CFG.IDLE_VIS,
    boost: 0,
    pAmp: rr(CFG.PULSE_AMP), pSpd: rr(CFG.PULSE_SPEED), pPh: random(TWO_PI),
    pf: 1,
    moon: null, engrave: null, cd: 0,
    px: cx, py: cy, s: s, rd: size
  };
  p.x = p.hx; p.y = p.hy;

  if (!isBg) {
    // Platz im Gebilde: lose Wolke oder Spiralarm
    const a = random(TWO_PI), rad = sqrt(random());
    p.cloud = { x: cos(a) * rad, y: sin(a) * rad };
    const arm = floor(random(CFG.FORM_ARMS));
    const rs = sqrt(random());
    p.arm = { r: rs, th: (arm * TWO_PI) / CFG.FORM_ARMS + rs * CFG.FORM_TWIST * PI + randomGaussian() * 0.25 };
  }

  if (big) {
    const tilt = rr(CFG.MOON_TILT);
    p.moon = {
      orbit: size * rr(CFG.MOON_ORBIT),
      size: size * rr(CFG.MOON_SIZE),
      speed: rr(CFG.MOON_SPEED) * (random() < 0.5 ? -1 : 1),
      phase: random(TWO_PI),
      tilt, cosT: Math.cos(tilt), sinT: Math.sin(tilt),
      rot: random(TWO_PI),
      px: 0, py: 0, r: 1, z: z, depth: 0
    };
  }
  return p;
}

function buildWorld() {
  particles = []; fg = []; bg = []; bigs = [];
  for (let i = 0; i < CFG.BG_COUNT; i++) {
    const p = spawn('bg', false);
    bg.push(p); particles.push(p);
  }
  const nBig = Math.max(4, Math.round(CFG.FG_COUNT * CFG.BIG_SHARE));
  for (let i = 0; i < CFG.FG_COUNT; i++) {
    const p = spawn('fg', i < nBig);
    fg.push(p); particles.push(p);
    if (p.moon) bigs.push(p);
  }
}

// ---------------------------------------------------------------------
//  Punkte der Kamera (Tracking)
// ---------------------------------------------------------------------
// Liefert alle erkannten Punkte als normalisierte Werte 0..1.
// Falls die Library mehrere Punkte als Liste anbietet (hier probiert:
// poster.people / positions / points / tracked / users), werden alle genutzt.
// Sonst wird der einzelne Punkt poster.posNormal verwendet.
function readPeople() {
  const out = [];
  const src = poster.people || poster.positions || poster.points || poster.tracked || poster.users;
  if (Array.isArray(src) && src.length) {
    for (const p of src) {
      if (!p) continue;
      let nx, ny;
      if (p.posNormal) { nx = p.posNormal.x; ny = p.posNormal.y; }
      else if (p.x !== undefined && p.y !== undefined) {
        nx = p.x > 1 ? p.x / width : p.x;
        ny = p.y > 1 ? p.y / height : p.y;
      }
      if (Number.isFinite(nx) && Number.isFinite(ny)) out.push({ nx: clamp01(nx), ny: clamp01(ny) });
    }
  } else if (poster.posNormal && Number.isFinite(poster.posNormal.x) && Number.isFinite(poster.posNormal.y)) {
    out.push({ nx: clamp01(poster.posNormal.x), ny: clamp01(poster.posNormal.y) });
  }
  return out;
}

function mapPoint(nx, ny) {
  let a = nx, b = ny;
  if (CFG.SWAP_XY) { const t = a; a = b; b = t; }
  if (CFG.INVERT_X) a = 1 - a;
  if (CFG.INVERT_Y) b = 1 - b;
  return { x: a * W, y: b * H };
}

function updateUsers(dt, t) {
  const det = readPeople();
  const taken = new Set();

  for (const d of det) {
    const p = mapPoint(d.nx, d.ny);
    const near = CFG.NEAR_IS_LOW_Y ? 1 - d.ny : d.ny;

    let best = null, bd = CFG.USER_MATCH_DIST * W;
    for (const u of users) {
      if (taken.has(u)) continue;
      const dd = dist(p.x, p.y, u.tx, u.ty);
      if (dd < bd) { bd = dd; best = u; }
    }
    if (!best) {
      best = { x: p.x, y: p.y, tx: p.x, ty: p.y, near, nearT: near, act: 0, seen: t, vx: 0, vy: 0 };
      users.push(best);
    }
    taken.add(best);
    best.tx = p.x; best.ty = p.y; best.seen = t; best.nearT = near;
  }

  const k = 1 - Math.exp(-dt / Math.max(0.001, CFG.USER_SMOOTH));
  for (const u of users) {
    const ox = u.x, oy = u.y;
    u.x += (u.tx - u.x) * k;
    u.y += (u.ty - u.y) * k;
    u.near += (u.nearT - u.near) * k;
    if (dt > 0) {
      u.vx += ((u.x - ox) / dt - u.vx) * 0.2;
      u.vy += ((u.y - oy) / dt - u.vy) * 0.2;
    }
    const speed = dt > 0 ? dist(u.x, u.y, ox, oy) / dt / H : 0;
    u.act *= Math.exp(-dt / Math.max(0.001, CFG.ACTIVITY_DECAY));
    u.act = Math.max(u.act, clamp01(Math.max(0, speed - CFG.MOVE_THRESHOLD) * CFG.ACTIVITY_GAIN));
  }
  users = users.filter((u) => t - u.seen < CFG.USER_TIMEOUT || u.act > 0.02);
}

// ---------------------------------------------------------------------
//  Bewegung: Hintergrund autonom, Vordergrund physikalisch
// ---------------------------------------------------------------------
function updateParticles(dt, t) {
  const infl = CFG.INFLUENCE_RADIUS * H;

  for (const n of bg) {
    const sp = t * CFG.BG_DRIFT_SPEED;
    const f = 1 + n.hz;
    n.x = n.hx + (noise(n.seed, sp) - 0.5) * 2 * CFG.BG_DRIFT * f;
    n.y = n.hy + (noise(n.seed + 100, sp) - 0.5) * 2 * CFG.BG_DRIFT * f;
  }

  // Ziele und Sichtbarkeit
  for (const n of fg) {
    const sp = t * CFG.FG_DRIFT_SPEED;
    const fx = n.hx + (noise(n.seed, sp) - 0.5) * 2 * CFG.FG_DRIFT;
    const fy = n.hy + (noise(n.seed + 100, sp) - 0.5) * 2 * CFG.FG_DRIFT;
    const fz = n.hz + (noise(n.seed + 200, sp) - 0.5) * 0.02;

    // der Punkt mit dem stärksten Einfluss auf diese Kugel
    let best = null, bw = 0;
    for (const u of users) {
      if (u.act < 0.02) continue;
      const R = infl * (0.7 + 0.6 * u.near);
      const d = dist(n.px, n.py, u.x, u.y);
      if (d < R) {
        const w = Math.pow(1 - d / R, 1.5) * u.act;
        if (w > bw) { bw = w; best = u; }
      }
    }

    n.tx = fx; n.ty = fy; n.tz = fz; n.pull = 0; n.user = null;
    if (best) {
      const u = best;
      const cs = CFG.CLUSTER_RADIUS * H * (0.7 + 0.6 * u.near);
      const squeeze = 1 - CFG.NEAR_SQUEEZE * u.near;
      const lean = (u.x / W - 0.5) * 2 * CFG.LEAN;
      // Spiralarme drehen sich differenziell (innen schneller)
      const ang = n.arm.th + (CFG.SWIRL_SPEED * t) / (0.35 + n.arm.r);
      const sx = lerp(n.cloud.x, cos(ang) * n.arm.r, CFG.FORM_STRENGTH);
      const sy = lerp(n.cloud.y, sin(ang) * n.arm.r, CFG.FORM_STRENGTH);
      const ox = sx * cs * squeeze + sy * cs * lean;
      const oy = sy * cs;
      const zt = lerp(CFG.USER_Z_FAR, CFG.USER_Z_NEAR, u.near) + n.hz * 0.3;
      const st = persp(zt);
      const pull = smooth(bw * CFG.PULL * 2.2);
      n.tx = lerp(fx, (u.x + ox - cx) / st, pull);
      n.ty = lerp(fy, (u.y + oy - cy) / st, pull);
      n.tz = lerp(fz, zt, pull);
      n.pull = pull;
      n.user = u;
    }

    // Kugeln erscheinen nur dort, wo sich ein Punkt bewegt
    const visT = CFG.IDLE_VIS + (1 - CFG.IDLE_VIS) * clamp01(bw * 3);
    n.vis += (visT - n.vis) * (1 - Math.exp(-dt * CFG.VIS_RATE));
    n.boost += (clamp01(bw * 2.2) - n.boost) * 0.1;
  }

  // Kräfte
  for (const n of fg) {
    const k = lerp(CFG.SPRING_FREE, CFG.SPRING_USER, n.pull);
    n.ax = (n.tx - n.x) * k;
    n.ay = (n.ty - n.y) * k;
    if (n.user) {
      n.ax += (n.user.vx / n.s) * n.pull * CFG.USER_DRAG;
      n.ay += (n.user.vy / n.s) * n.pull * CFG.USER_DRAG;
    }
  }

  // Abstoßung: Kugeln (und die Bahnen großer Kugeln) halten Abstand
  const nf = fg.length;
  for (let i = 0; i < nf; i++) {
    const a = fg[i];
    for (let j = i + 1; j < nf; j++) {
      const b = fg[j];
      if (Math.abs(a.z - b.z) > 0.12) continue;
      const ra = a.moon ? a.size * 1.5 : a.size;
      const rb = b.moon ? b.size * 1.5 : b.size;
      const dx = a.x - b.x, dy = a.y - b.y;
      const minD = (ra + rb) * CFG.REPEL_PAD * 0.8;
      if (Math.abs(dx) > minD || Math.abs(dy) > minD) continue;
      const d = Math.hypot(dx, dy) || 0.01;
      if (d < minD) {
        const f = (minD - d) * CFG.REPEL_K;
        a.ax += (dx / d) * f; a.ay += (dy / d) * f;
        b.ax -= (dx / d) * f; b.ay -= (dy / d) * f;
      }
    }
  }

  // Linien wirken wie weiche Federn
  for (const l of fgLinks) {
    const a = l.a, b = l.b;
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 0.01;
    const rest = (CFG.LINK_REST * CFG.LINK_DIST_FG * K) / ((a.s + b.s) / 2);
    const f = (d - rest) * CFG.LINK_SPRING;
    a.ax += (dx / d) * f; a.ay += (dy / d) * f;
    b.ax -= (dx / d) * f; b.ay -= (dy / d) * f;
  }

  // Integration
  const damp = Math.exp(-CFG.DAMPING * dt);
  const zf = 1 - Math.exp(-dt * CFG.Z_FOLLOW);
  for (const n of fg) {
    n.vx = (n.vx + n.ax * dt) * damp;
    n.vy = (n.vy + n.ay * dt) * damp;
    const sp = Math.hypot(n.vx, n.vy);
    if (sp > CFG.MAX_SPEED) { n.vx *= CFG.MAX_SPEED / sp; n.vy *= CFG.MAX_SPEED / sp; }
    n.x += n.vx * dt;
    n.y += n.vy * dt;
    n.z += (n.tz - n.z) * zf;
  }
}

// ---------------------------------------------------------------------
//  Projektion, Pulsieren, Monde
// ---------------------------------------------------------------------
function project(dt, t) {
  const sway = CFG.CAM_SWAY * Math.sin(t * CFG.CAM_SPEED * TWO_PI) * K;

  for (const n of particles) {
    const s = persp(n.z);
    n.s = s;
    n.px = cx + n.x * s + (n.layer === 'bg' ? sway * (1 - s) : 0);
    n.py = cy + n.y * s;
    n.pf = 1 + n.pAmp * Math.sin(t * n.pSpd + n.pPh);
    n.rd = n.size * s * n.pf * (1 + n.boost * CFG.BOOST_SIZE);

    // Gravur: Zustand
    if (n.engrave && t - n.engrave.t0 >= CFG.ENGRAVE_TIME) n.engrave = null;

    const m = n.moon;
    if (m) {
      m.phase += m.speed * dt;
      // Bahn als geneigte Ellipse; Tiefe aus der Neigung
      const ex = Math.cos(m.phase) * m.orbit;
      const ey = Math.sin(m.phase) * m.orbit * m.cosT;
      const cr = Math.cos(m.rot), sr = Math.sin(m.rot);
      m.depth = Math.sin(m.phase) * m.sinT;          // >0 = vor der Kugel
      m.px = n.px + (ex * cr - ey * sr) * s;
      m.py = n.py + (ex * sr + ey * cr) * s;
      m.r = Math.max(1.2, m.size * s * (1 + 0.18 * m.depth));
      m.z = n.z - 0.02 * m.depth;
    }
  }
}

// Zwei Monde überlappen sich (selten) -> beide Mutterkugeln zeigen ein X
function detectHits(t) {
  if (t - lastEngrave < CFG.ENGRAVE_GAP) return;
  const infl = CFG.INFLUENCE_RADIUS * H;

  for (let i = 0; i < bigs.length; i++) {
    const a = bigs[i];
    if (a.engrave || a.cd > t || a.vis < 0.5) continue;
    for (let j = i + 1; j < bigs.length; j++) {
      const b = bigs[j];
      if (b.engrave || b.cd > t || b.vis < 0.5) continue;
      const ma = a.moon, mb = b.moon;
      const dx = ma.px - mb.px, dy = ma.py - mb.py;
      const lim = (ma.r + mb.r) * CFG.HIT_FACTOR;
      if (dx * dx + dy * dy > lim * lim) continue;
      if (Math.abs(ma.z - mb.z) > CFG.HIT_DEPTH) continue;
      if (random() > CFG.ENGRAVE_CHANCE) continue;

      a.engrave = { t0: t, rot: rr(CFG.X_ROT) };
      b.engrave = { t0: t, rot: rr(CFG.X_ROT) };
      a.cd = b.cd = t + CFG.ENGRAVE_TIME + CFG.ENGRAVE_COOLDOWN;
      lastEngrave = t;
      return;
    }
  }
}

// ---------------------------------------------------------------------
//  Linien aufbauen (gerade Verbindungen)
// ---------------------------------------------------------------------
function buildLinks() {
  fgLinks = [];
  const nf = fg.length;
  const cnt = new Uint8Array(nf);
  const maxF = CFG.LINK_DIST_FG * K;
  for (let i = 0; i < nf; i++) {
    const a = fg[i];
    if (a.vis < 0.12) continue;
    for (let j = i + 1; j < nf; j++) {
      if (cnt[i] >= CFG.LINK_MAX_FG) break;
      if (cnt[j] >= CFG.LINK_MAX_FG) continue;
      const b = fg[j];
      if (b.vis < 0.12) continue;
      if (Math.abs(a.px - b.px) > maxF) continue;
      if (Math.abs(a.z - b.z) > CFG.LINK_Z_TOL_FG) continue;
      const dd = Math.hypot(a.px - b.px, a.py - b.py);
      if (dd >= maxF || dd < a.rd + b.rd) continue;
      fgLinks.push({ a, b, f: dd / maxF });
      cnt[i]++; cnt[j]++;
    }
  }

  bgLinks = [];
  const nb = bg.length;
  const cb = new Uint8Array(nb);
  const maxB = CFG.LINK_DIST_BG * K;
  for (let i = 0; i < nb; i++) {
    const a = bg[i];
    for (let j = i + 1; j < nb; j++) {
      if (cb[i] >= CFG.LINK_MAX_BG) break;
      if (cb[j] >= CFG.LINK_MAX_BG) continue;
      const b = bg[j];
      if (Math.abs(a.px - b.px) > maxB) continue;
      if (Math.abs(a.z - b.z) > CFG.LINK_Z_TOL_BG) continue;
      const dd = Math.hypot(a.px - b.px, a.py - b.py);
      if (dd >= maxB) continue;
      bgLinks.push({ a, b, f: dd / maxB });
      cb[i]++; cb[j]++;
    }
  }
}

// ---------------------------------------------------------------------
//  Zeichnen
// ---------------------------------------------------------------------
function drawGlass(ctx, px, py, r, alpha, shadow) {
  const lx = lightX - px, ly = lightY - py;
  const ang = Math.atan2(ly, lx);
  if (shadow) {
    const ds = Math.hypot(lx, ly) || 1;
    const sx = px - (lx / ds) * r * CFG.SHADOW_OFFSET;
    const sy = py - (ly / ds) * r * CFG.SHADOW_OFFSET;
    const rs = r * CFG.SHADOW_SCALE;
    ctx.globalAlpha = alpha * CFG.SHADOW_ALPHA;
    ctx.drawImage(shadowSprite, sx - rs, sy - rs, rs * 2, rs * 2);
  }
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(ang + 0.75 * Math.PI);      // Glanzlicht zeigt zur Lichtquelle
  ctx.globalAlpha = alpha;
  ctx.drawImage(glassSprite, -r, -r, r * 2, r * 2);
  ctx.restore();
}

// eingraviertes, geschwungenes X; Furche mit Schatten oben links und Licht unten rechts
function drawEngraving(ctx, n, alpha) {
  const e = n.engrave;
  if (!e) return;
  const env = e.env;                         // wird in drawLayer gesetzt
  if (env <= 0.003) return;

  const r = n.rd;
  const L = r * CFG.X_SIZE, w = Math.max(0.8, r * CFG.X_WIDTH);
  let lx = lightX - n.px, ly = lightY - n.py;
  const ll = Math.hypot(lx, ly) || 1;
  lx /= ll; ly /= ll;
  const o = w * 0.5;

  const stroke = (ox, oy, style, width) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(-L + ox, -L + oy);
    ctx.bezierCurveTo(-L * 0.25 + ox, -L * 0.55 + oy, L * 0.25 + ox, L * 0.55 + oy, L + ox, L + oy);
    ctx.moveTo(L + ox, -L + oy);
    ctx.bezierCurveTo(L * 0.25 + ox, -L * 0.55 + oy, -L * 0.25 + ox, L * 0.55 + oy, -L + ox, L + oy);
    ctx.stroke();
  };

  ctx.save();
  ctx.translate(n.px, n.py);
  ctx.rotate(e.rot);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.9, 0, TWO_PI);
  ctx.clip();
  ctx.lineCap = 'round';
  const a = env * alpha;
  // Schattenkante: zur Lichtquelle hin
  stroke(lx * o, ly * o, `rgba(0,0,0,${0.55 * a})`, w);
  // mattierter Furchengrund (Glas wirkt hier milchig)
  stroke(0, 0, `rgba(255,255,255,${0.5 * a})`, w * 0.8);
  // Lichtkante: von der Lichtquelle weg
  stroke(-lx * o, -ly * o, `rgba(255,255,255,${0.85 * a})`, w * 0.35);
  ctx.restore();
}

function drawLayer(ctx, list, shadow, t) {
  items.length = 0;
  for (const n of list) {
    items.push({ k: 's', z: n.z, n });
    if (n.moon) {
      items.push({ k: 'o', z: n.z + 0.001, n });
      items.push({ k: 'm', z: n.moon.z, n });
    }
  }
  items.sort((a, b) => b.z - a.z);      // von fern nach nah

  for (const it of items) {
    const n = it.n;
    const fog = fogOf(it.z);
    if (it.k === 'o') {
      // ganz subtile Mondbahn
      if (CFG.ORBIT_ALPHA <= 0 || n.vis < 0.05) continue;
      const m = n.moon;
      const cr = Math.cos(m.rot), sr = Math.sin(m.rot);
      ctx.strokeStyle = `rgba(255,255,255,${CFG.ORBIT_ALPHA * fog * n.vis})`;
      ctx.lineWidth = Math.max(0.4, 0.8 * K * n.s);
      ctx.beginPath();
      ctx.ellipse(n.px, n.py, m.orbit * n.s, m.orbit * m.cosT * n.s, m.rot, 0, TWO_PI);
      ctx.stroke();
    } else if (it.k === 's') {
      const al = clamp01(fog * n.vis);
      const r = n.rd;
      if (r > 0.4 && al > 0.004 && n.px > -r && n.px < W + r && n.py > -r && n.py < H + r) {
        drawGlass(ctx, n.px, n.py, r, al, shadow);
        if (n.engrave) {
          const e = n.engrave, age = t - e.t0;
          const T = CFG.ENGRAVE_TIME, fi = CFG.ENGRAVE_IN, ho = CFG.ENGRAVE_HOLD;
          e.env = age < fi ? smooth(age / fi) : age < fi + ho ? 1 : 1 - smooth((age - fi - ho) / Math.max(0.01, T - fi - ho));
          drawEngraving(ctx, n, al);
        }
      }
    } else {
      const m = n.moon;
      const al = clamp01(fog * n.vis);
      if (al > 0.004 && m.px > -m.r && m.px < W + m.r && m.py > -m.r && m.py < H + m.r) {
        drawGlass(ctx, m.px, m.py, m.r, al, false);
      }
    }
  }
  ctx.globalAlpha = 1;
}

// gerade Linien: Ansatz am Kugelrand, Verlauf passend zur Tiefe der Enden
function drawLinksFG(ctx) {
  ctx.lineCap = 'round';
  for (const l of fgLinks) {
    const a = l.a, b = l.b;
    const dx = b.px - a.px, dy = b.py - a.py;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d;
    const x1 = a.px + ux * a.rd * 0.92, y1 = a.py + uy * a.rd * 0.92;
    const x2 = b.px - ux * b.rd * 0.92, y2 = b.py - uy * b.rd * 0.92;

    const boost = Math.max(a.boost, b.boost);
    const base = clamp01(lerp(CFG.LINK_ALPHA_FG[0], CFG.LINK_ALPHA_FG[1], l.f) + boost * CFG.LINK_BOOST_A);
    const va = base * fogOf(a.z) * a.vis;
    const vb = base * fogOf(b.z) * b.vis;
    const w = Math.max(0.5, lerp(CFG.LINK_W_FG[0], CFG.LINK_W_FG[1], l.f) * K * ((a.s + b.s) / 2) * (1 + boost * CFG.LINK_BOOST_W));

    // weicher Schein
    ctx.strokeStyle = `rgba(255,255,255,${((va + vb) / 2) * CFG.LINK_GLOW})`;
    ctx.lineWidth = w * 3.4;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    // Kern
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, `rgba(255,255,255,${va})`);
    g.addColorStop(1, `rgba(255,255,255,${vb})`);
    ctx.strokeStyle = g;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
}

function drawLinksBG(ctx) {
  ctx.lineCap = 'butt';
  for (const l of bgLinks) {
    const a = l.a, b = l.b;
    const al = CFG.LINK_ALPHA_BG * (1 - l.f) * ((fogOf(a.z) + fogOf(b.z)) / 2) * 2.2;
    if (al < 0.004) continue;
    ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, al)})`;
    ctx.lineWidth = Math.max(0.3, CFG.LINK_W_BG * K * Math.sqrt((a.s + b.s) / 2));
    ctx.beginPath();
    ctx.moveTo(a.px, a.py);
    ctx.lineTo(b.px, b.py);
    ctx.stroke();
  }
}

function drawBackdrop(ctx) {
  if (CFG.HAZE > 0) {
    const R = Math.max(W, H) * 0.8;
    const g = ctx.createRadialGradient(cx, cy * 0.92, 0, cx, cy * 0.92, R);
    g.addColorStop(0, `rgba(255,255,255,${CFG.HAZE})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  if (CFG.LIGHT_GLOW > 0) {
    const R = Math.max(W, H) * 0.95;
    const g = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, R);
    g.addColorStop(0, `rgba(255,255,255,${CFG.LIGHT_GLOW})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawVignette(ctx) {
  if (CFG.VIGNETTE <= 0) return;
  const R = Math.hypot(W, H) / 2;
  const g = ctx.createRadialGradient(cx, cy, R * 0.35, cx, cy, R);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${CFG.VIGNETTE})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function draw() {
  readSize();
  const t = millis() / 1000;
  const dt = Math.min(Math.max(t - lastT, 0), 0.05);
  lastT = t;
  const ctx = drawingContext;

  updateUsers(dt, t);
  updateParticles(dt, t);
  project(dt, t);
  detectHits(t);
  buildLinks();

  background(0);
  ctx.save();
  ctx.lineJoin = 'round';

  drawBackdrop(ctx);

  // Hintergrund: ruhig, hauchdünn, tief
  drawLinksBG(ctx);
  drawLayer(ctx, bg, false, t);

  // Vordergrund: Interaktion
  drawLinksFG(ctx);
  drawLayer(ctx, fg, true, t);

  drawVignette(ctx);
  ctx.restore();

  if (CFG.DEBUG) {
    noStroke();
    fill(255);
    for (const u of users) {
      circle(u.x, u.y, 14 * K);
      textSize(14 * K);
      text('act ' + u.act.toFixed(2) + ' near ' + u.near.toFixed(2), u.x + 12 * K, u.y);
    }
    text('punkte ' + users.length, 10 * K, 20 * K);
  }
}
