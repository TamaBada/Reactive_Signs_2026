// Reactive Signs 2026
// Nadja Kovacs / Tamara Bader / Emma Zhang
//
// REACTIVE SIGNS – "Multitude": Kügelchen mit Monden, Spiralverbindungen und
// flüchtigen X-Chromosomen aus waagerechten Linien. Schwarz-weiß.
//
// Aufbau
//   HINTERGRUND : autonom, ruhig, viele Tiefenschichten, sehr dünne Linien.
//                 Er erzeugt die konstante Tiefe (Spiegelung des Monitors).
//   VORDERGRUND : hier findet die Interaktion statt. Jede erkannte Person
//                 sammelt Kügelchen um sich, die sich zu einem lockeren Muster
//                 verbinden. Mehrere Personen bilden unabhängige Gebilde.
//   MONDE       : kleine Kügelchen umkreisen die großen. Überschneiden sich zwei
//                 Monde, entsteht dort kurz ein X-Chromosom aus vielen
//                 übereinanderliegenden, geschwungenen Linien. Es verschwindet
//                 nach einigen Sekunden sanft.
//   LICHT       : kommt aus der linken oberen Ecke; Schatten fallen nach rechts unten.
//
// Tracking: poster.posNormal (0..1). Für mehrere Personen siehe readPeople().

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
  USER_MATCH_DIST: 0.2,      // Anteil der Bildschirmbreite, um Personen wiederzuerkennen
  USER_TIMEOUT: 1.5,         // Sekunden bis eine verschwundene Person entfernt wird
  MOVE_THRESHOLD: 0.02,      // Zittern des Trackings ignorieren (Bildhöhen pro Sekunde)
  ACTIVITY_GAIN: 5,          // wie stark Bewegung die Aktivität erhöht
  ACTIVITY_DECAY: 5.0,       // Sekunden, bis die Aktivität nach Stillstand abklingt

  // ---------- Anzahl ----------
  FG_COUNT: 170,             // Kügelchen im Vordergrund (Interaktion)
  BG_COUNT: 240,             // Kügelchen im Hintergrund (Tiefe)

  // ---------- Größen ----------
  FG_SIZE_SMALL: [3, 5],     // 70 % der Vordergrund-Kügelchen
  FG_SIZE_MEDIUM: [6, 9],    // 25 %
  FG_SIZE_BIG: [12, 16],     // 5 %
  BG_SIZE: [3, 9],
  MOONS_PER_FG: [1, 3],      // Monde je Vordergrund-Kügelchen
  MOON_BG_CHANCE: 0.3,       // Wahrscheinlichkeit für einen Mond im Hintergrund
  MOON_SIZE: [0.2, 0.36],    // Mondgröße relativ zum Kügelchen
  MOON_ORBIT: [2.2, 4.2],    // Bahnradius relativ zur Kügelchengröße
  MOON_SPEED: [0.5, 1.5],    // Umlaufgeschwindigkeit (rad/s)

  // ---------- Tiefe (Perspektive) ----------
  FOCAL: 900,                // kleiner = stärkere Perspektive
  FG_Z: [-150, 250],         // Tiefenbereich Vordergrund
  BG_Z: [450, 5200],         // Tiefenbereich Hintergrund
  BG_Z_BIAS: 1.4,            // >1 = mehr Kügelchen in der Nähe, <1 = mehr in der Ferne
  USER_Z_NEAR: -180,         // Person nah am Bildschirm: Gebilde kommt nach vorn
  USER_Z_FAR: 320,           // Person weit weg: Gebilde rückt in die Tiefe
  FOG_POWER: 0.8,            // wie schnell ferne Kügelchen verblassen
  BG_MIN_ALPHA: 0.07,        // Helligkeit der fernsten Kügelchen

  // ---------- Bewegung ----------
  BG_DRIFT: 45,              // Radius der ruhigen Hintergrundbewegung
  BG_DRIFT_SPEED: 0.05,      // Tempo der Hintergrundbewegung
  YAW_AMP: 0.16,             // Kameraschwenk im Hintergrund (Parallaxe), rad
  PITCH_AMP: 0.06,
  CAM_SPEED: 0.045,
  FG_DRIFT: 32,              // Radius der freien Bewegung im Vordergrund
  FG_DRIFT_SPEED: 0.12,
  NODE_FOLLOW: 3.0,          // wie schnell Kügelchen ihrem Ziel folgen (höher = schneller)

  // ---------- Interaktion ----------
  INFLUENCE_RADIUS: 0.36,    // Einflussbereich je Person (Anteil der Bildschirmhöhe)
  CLUSTER_RADIUS: 0.17,      // Größe des Gebildes (Anteil der Bildschirmhöhe)
  PULL: 0.9,                 // Stärke, mit der Kügelchen zur Person gezogen werden
  FORM_STRENGTH: 0.35,       // 0 = lose Wolke, 1 = deutliche X-Form (niedrig = nur angedeutet)
  SLOT_NOISE: 0.35,          // Unschärfe der angedeuteten Form
  LEAN: 0.35,                // Neigung der Form je nach Position links/rechts
  NEAR_SQUEEZE: 0.25,        // Form wird schmaler, wenn die Person nah ist

  // ---------- Linien ----------
  LINK_DIST_FG: 150,         // Reichweite der Verbindungen im Vordergrund
  LINK_MAX_FG: 4,            // max. Verbindungen je Kügelchen (Vordergrund)
  LINK_Z_TOL_FG: 260,        // max. Tiefenunterschied für eine Verbindung
  LINK_ALPHA_FG: [210, 40],  // Deckkraft nah -> fern (0..255)
  LINK_W_FG: [3.0, 1.4],     // Linienstärke nah -> fern
  LINK_BOOST_A: 60,          // zusätzliche Deckkraft im Interaktionsbereich
  LINK_BOOST_W: 1.2,         // zusätzliche Stärke im Interaktionsbereich (Faktor)
  HELIX_STRANDS: 2,          // Anzahl Stränge je Verbindung (Spirale)
  HELIX_TURNS: 1.4,          // Windungen je Verbindung
  HELIX_AMP: 0.10,           // Spiralradius relativ zur Linienlänge
  HELIX_SPEED: 0.6,          // Drehgeschwindigkeit der Spirale
  HELIX_SEGMENTS: 10,        // Glätte der Spirale
  LINK_DIST_BG: 170,         // Reichweite im Hintergrund
  LINK_MAX_BG: 3,
  LINK_Z_TOL_BG: 600,
  LINK_ALPHA_BG: 70,         // sehr dünn und leise
  LINK_W_BG: 0.7,

  // ---------- Licht und Schatten (Licht oben links) ----------
  LIGHT_X: -0.12,            // Lichtquelle (Anteil der Breite, negativ = außerhalb)
  LIGHT_Y: -0.12,
  LIGHT_GLOW: 0.10,          // sanfter Lichtschein aus der Ecke
  SHADOW_ALPHA: 0.6,
  SHADOW_OFFSET: 0.45,       // Versatz des Schattens (x Radius)
  SHADOW_SCALE: 1.15,
  SHADOW_BG: false,          // Schatten auch im Hintergrund

  // ---------- Helligkeit ----------
  BRIGHT_FG: 1.0,
  BRIGHT_BG: 0.55,
  BOOST_GLOW: 0.35,          // Kügelchen im Interaktionsbereich leuchten stärker
  BOOST_SIZE: 0.5,           // und werden größer
  FRAME_FADE: 1.0,           // 1 = Bild komplett löschen, <1 = weiche Spuren

  // ---------- X-Chromosom aus Linien ----------
  X_CHANCE: 0.25,            // Wahrscheinlichkeit je Frame bei überschneidenden Monden
  X_IDLE_FACTOR: 0.15,       // Faktor, wenn keine Person in der Nähe ist
  X_COOLDOWN: 6,             // Sekunden Pause für Monde nach einem X
  X_MAX: 4,                  // max. gleichzeitige X
  X_MIN_SPACING: 0.25,       // Mindestabstand zwischen X (Anteil der Bildschirmhöhe)
  X_OVERLAP: 0.9,            // wie stark sich Monde überschneiden müssen
  X_Z_TOL: 70,               // max. Tiefenunterschied der beiden Monde
  X_FADE_IN: 1.4,            // Sekunden
  X_HOLD: 3.5,
  X_FADE_OUT: 2.6,
  X_SIZE: 170,               // halbe Höhe des X
  X_LINES: 48,               // Anzahl waagerechter Linien
  X_ALPHA: 0.8,
  X_LINE_W: 1.2,
  X_WAVE_AMP: 0.035,         // Schwung der Linien (relativ zur Größe)
  X_WAVE_FREQ: 7,            // Wellen je Linie
  X_WAVE_PHASE: 0.55,        // Versatz zwischen den Linien (geometrischer Effekt)
  X_WAVE_SPEED: 0.6,
  X_ROT: [-0.45, 0.45],      // zufällige Drehung (Winkel in rad)
  X_ARM_ANGLE: 0.34,         // Öffnungswinkel der Arme
  X_CURVE: 0.35,             // Krümmung der Arme
  X_WIDTH: 0.17,             // Armbreite
  X_TOP: 0.62,               // Länge der oberen (kurzen) Arme
  X_BOT: 1.0,                // Länge der unteren (langen) Arme
  X_SHADOW_LAYERS: 2,        // Schattenkopien nach rechts unten
  X_SHADOW_OFFSET: 6,
  X_SHADOW_ALPHA: 0.35,

  // ---------- Pulsringe bei Bewegung ----------
  PULSE_ON: true,
  PULSE_INTERVAL: 0.7,       // Sekunden zwischen Ringen
  PULSE_RADIUS: 0.22,        // Anteil der Bildschirmhöhe
  PULSE_LIFE: 2.2,           // Sekunden
  PULSE_ALPHA: 90,

  // ---------- Debug ----------
  DEBUG: false
};

// =====================================================================
//  Ab hier der Code
// =====================================================================
let W, H, K, cx, cy, lightX, lightY;
let nodes = [], fgNodes = [], bgNodes = [], moonsFG = [];
let users = [], xs = [];
let sphereSprite, shadowSprite;
let lastT = 0;

const rr = (r) => random(r[0], r[1]);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
const persp = (z) => CFG.FOCAL / Math.max(1, CFG.FOCAL + z);

function setup() {
  createPosterCanvas();
  noCursor();
  randomSeed(7);
  noiseSeed(7);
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
//  Sprites: Kugel (Licht oben links) und weicher Schatten
// ---------------------------------------------------------------------
function makeSprites() {
  const S = 128;
  sphereSprite = document.createElement('canvas');
  sphereSprite.width = sphereSprite.height = S;
  let c = sphereSprite.getContext('2d');
  const hx = S / 2 + Math.cos(-0.75 * Math.PI) * S * 0.23;
  const hy = S / 2 + Math.sin(-0.75 * Math.PI) * S * 0.23;
  const g = c.createRadialGradient(hx, hy, 0, hx, hy, S * 0.78);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.1, '#f4f4f4');
  g.addColorStop(0.42, '#8a8a8a');
  g.addColorStop(0.78, '#262626');
  g.addColorStop(1, '#000000');
  c.fillStyle = g;
  c.beginPath();
  c.arc(S / 2, S / 2, S / 2 - 1, 0, TWO_PI);
  c.fill();

  shadowSprite = document.createElement('canvas');
  shadowSprite.width = shadowSprite.height = S;
  c = shadowSprite.getContext('2d');
  const sg = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  sg.addColorStop(0, 'rgba(0,0,0,1)');
  sg.addColorStop(0.6, 'rgba(0,0,0,0.7)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sg;
  c.fillRect(0, 0, S, S);
}

// ---------------------------------------------------------------------
//  Welt aufbauen
// ---------------------------------------------------------------------
function makeSlot() {
  // angedeutetes X (zwei gekreuzte Doppelstränge) + freie Kügelchen, stark verrauscht
  if (random() < 0.22) {
    const a = random(TWO_PI), r = sqrt(random());
    return { x: cos(a) * r, y: sin(a) * r };
  }
  const arm = floor(random(4));
  const dirx = arm % 2 === 0 ? -1 : 1;
  const diry = arm < 2 ? -1 : 1;
  const t = pow(random(), 1.3);
  const strand = random() < 0.5 ? -1 : 1;
  let off = (strand * (0.1 + t * 0.2)) * constrain(t * 6, 0.3, 1);
  return {
    x: dirx * 0.85 * t + off + randomGaussian() * CFG.SLOT_NOISE * 0.25,
    y: diry * 1.0 * t + randomGaussian() * CFG.SLOT_NOISE * 0.25
  };
}

function makeMoons(node, count) {
  for (let i = 0; i < count; i++) {
    node.moons.push({
      parent: node,
      orbit: node.size * rr(CFG.MOON_ORBIT),
      speed: rr(CFG.MOON_SPEED) * (random() < 0.5 ? -1 : 1),
      phase: random(TWO_PI),
      ca: cos(random(PI)), sa: 0,
      cb: 0, sb: 0,
      size: node.size * rr(CFG.MOON_SIZE),
      cd: 0,
      px: 0, py: 0, r: 0, wz: 0
    });
    const m = node.moons[node.moons.length - 1];
    m.sa = Math.sqrt(1 - m.ca * m.ca) * (random() < 0.5 ? -1 : 1);
    const b = random(TWO_PI);
    m.cb = cos(b); m.sb = sin(b);
  }
}

function buildWorld() {
  nodes = []; fgNodes = []; bgNodes = []; moonsFG = [];

  for (let i = 0; i < CFG.BG_COUNT; i++) {
    const z = lerp(CFG.BG_Z[0], CFG.BG_Z[1], pow(random(), CFG.BG_Z_BIAS));
    const sc = (CFG.FOCAL + z) / CFG.FOCAL * 1.12;
    const n = {
      layer: 'bg',
      hx: random(-W / 2, W / 2) * sc, hy: random(-H / 2, H / 2) * sc, hz: z,
      x: 0, y: 0, z,
      size: rr(CFG.BG_SIZE) * K,
      seed: random(1000), boost: 0, moons: [],
      px: cx, py: cy, s: 1, wz: z, wx: 0, wy: 0
    };
    n.x = n.hx; n.y = n.hy;
    if (random() < CFG.MOON_BG_CHANCE) makeMoons(n, 1);
    bgNodes.push(n); nodes.push(n);
  }

  for (let i = 0; i < CFG.FG_COUNT; i++) {
    const z = random(CFG.FG_Z[0], CFG.FG_Z[1]);
    const sc = (CFG.FOCAL + z) / CFG.FOCAL;
    const r = random();
    const size = (r < 0.7 ? rr(CFG.FG_SIZE_SMALL) : r < 0.95 ? rr(CFG.FG_SIZE_MEDIUM) : rr(CFG.FG_SIZE_BIG)) * K;
    const a = random(TWO_PI), rad = sqrt(random());
    const n = {
      layer: 'fg',
      hx: random(-W / 2, W / 2) * 1.05 * sc, hy: random(-H / 2, H / 2) * 1.05 * sc, hz: z,
      x: 0, y: 0, z,
      size, seed: random(1000), boost: 0, moons: [],
      slot: makeSlot(),
      cloud: { x: cos(a) * rad, y: sin(a) * rad },
      px: cx, py: cy, s: 1, wz: z, wx: 0, wy: 0
    };
    n.x = n.hx; n.y = n.hy;
    makeMoons(n, floor(random(CFG.MOONS_PER_FG[0], CFG.MOONS_PER_FG[1] + 1)));
    fgNodes.push(n); nodes.push(n);
    for (const m of n.moons) moonsFG.push(m);
  }
}

// ---------------------------------------------------------------------
//  Personen (Tracking)
// ---------------------------------------------------------------------
// Liefert alle erkannten Punkte als normalisierte Werte 0..1.
// Falls die Library mehrere Personen als Liste anbietet (hier probiert:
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
      best = { x: p.x, y: p.y, tx: p.x, ty: p.y, near, act: 0, seen: t, lastRing: 0, rings: [], speed: 0 };
      users.push(best);
    }
    taken.add(best);
    best.tx = p.x; best.ty = p.y; best.seen = t;
    best.nearT = near;
  }

  const k = 1 - Math.exp(-dt / Math.max(0.001, CFG.USER_SMOOTH));
  for (const u of users) {
    const ox = u.x, oy = u.y;
    u.x += (u.tx - u.x) * k;
    u.y += (u.ty - u.y) * k;
    if (u.nearT !== undefined) u.near += (u.nearT - u.near) * k;

    const speed = dt > 0 ? dist(u.x, u.y, ox, oy) / dt / H : 0;
    u.speed = Math.max(0, speed - CFG.MOVE_THRESHOLD);
    u.act *= Math.exp(-dt / Math.max(0.001, CFG.ACTIVITY_DECAY));
    u.act = Math.max(u.act, clamp01(u.speed * CFG.ACTIVITY_GAIN));

    if (CFG.PULSE_ON && u.speed > 0.03 && t - u.lastRing > CFG.PULSE_INTERVAL) {
      u.rings.push({ born: t });
      u.lastRing = t;
    }
    u.rings = u.rings.filter((r) => t - r.born < CFG.PULSE_LIFE);
  }
  users = users.filter((u) => t - u.seen < CFG.USER_TIMEOUT || u.act > 0.02 || u.rings.length);
}

// ---------------------------------------------------------------------
//  Kügelchen bewegen
// ---------------------------------------------------------------------
function updateNodes(dt, t) {
  const follow = 1 - Math.exp(-dt * CFG.NODE_FOLLOW);
  const infl = CFG.INFLUENCE_RADIUS * H;

  for (const n of bgNodes) {
    // autonom und ruhig
    const sp = t * CFG.BG_DRIFT_SPEED;
    n.x = n.hx + (noise(n.seed, sp) - 0.5) * 2 * CFG.BG_DRIFT * (1 + n.hz / 2500);
    n.y = n.hy + (noise(n.seed + 100, sp) - 0.5) * 2 * CFG.BG_DRIFT * (1 + n.hz / 2500);
    n.z = n.hz + (noise(n.seed + 200, sp) - 0.5) * 2 * CFG.BG_DRIFT * 3;
  }

  for (const n of fgNodes) {
    const sp = t * CFG.FG_DRIFT_SPEED;
    const fx = n.hx + (noise(n.seed, sp) - 0.5) * 2 * CFG.FG_DRIFT;
    const fy = n.hy + (noise(n.seed + 100, sp) - 0.5) * 2 * CFG.FG_DRIFT;
    const fz = n.hz + (noise(n.seed + 200, sp) - 0.5) * 2 * CFG.FG_DRIFT;

    // Person mit dem stärksten Einfluss auf dieses Kügelchen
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

    let tx = fx, ty = fy, tz = fz;
    if (best) {
      const u = best;
      const cs = CFG.CLUSTER_RADIUS * H * (0.7 + 0.6 * u.near);
      const squeeze = 1 - CFG.NEAR_SQUEEZE * u.near;
      const lean = (u.x / W - 0.5) * 2 * CFG.LEAN;
      // zwischen loser Wolke und angedeuteter X-Form mischen
      const sx = lerp(n.cloud.x, n.slot.x, CFG.FORM_STRENGTH);
      const sy = lerp(n.cloud.y, n.slot.y, CFG.FORM_STRENGTH);
      const ox = sx * cs * squeeze + sy * cs * lean;
      const oy = sy * cs;
      const zt = lerp(CFG.USER_Z_FAR, CFG.USER_Z_NEAR, u.near) + n.hz * 0.25;
      const st = persp(zt);
      const cxw = (u.x + ox - cx) / st;
      const cyw = (u.y + oy - cy) / st;
      const pull = smooth(bw * CFG.PULL * 2.2);
      tx = lerp(fx, cxw, pull);
      ty = lerp(fy, cyw, pull);
      tz = lerp(fz, zt, pull);
    }
    n.boost += ((best ? clamp01(bw * 2.2) : 0) - n.boost) * 0.1;
    n.x += (tx - n.x) * follow;
    n.y += (ty - n.y) * follow;
    n.z += (tz - n.z) * follow;
  }
}

// ---------------------------------------------------------------------
//  Projektion (Perspektive, Hintergrund mit sanftem Kameraschwenk)
// ---------------------------------------------------------------------
function project(dt, t) {
  const yaw = CFG.YAW_AMP * Math.sin(t * CFG.CAM_SPEED * TWO_PI);
  const pitch = CFG.PITCH_AMP * Math.sin(t * CFG.CAM_SPEED * TWO_PI * 0.7 + 1);
  const cy1 = Math.cos(yaw), sy1 = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const z0 = (CFG.BG_Z[0] + CFG.BG_Z[1]) * 0.3;

  for (const n of nodes) {
    let wx = n.x, wy = n.y, wz = n.z;
    if (n.layer === 'bg') {
      const dz = wz - z0;
      const x1 = wx * cy1 + dz * sy1;
      const z1 = -wx * sy1 + dz * cy1;
      const y1 = wy * cp - z1 * sp;
      const z2 = wy * sp + z1 * cp;
      wx = x1; wy = y1; wz = z2 + z0;
    }
    const s = persp(wz);
    n.s = s; n.wx = wx; n.wy = wy; n.wz = wz;
    n.px = cx + wx * s;
    n.py = cy + wy * s;

    for (const m of n.moons) {
      m.phase += m.speed * dt;
      const c = Math.cos(m.phase) * m.orbit;
      const sn = Math.sin(m.phase) * m.orbit;
      // Bahnebene: um X gekippt, dann um Z gedreht
      const x0 = c, y0 = sn * m.ca, z0m = sn * m.sa;
      const mx = wx + x0 * m.cb - y0 * m.sb;
      const my = wy + x0 * m.sb + y0 * m.cb;
      const mz = wz + z0m;
      const ms = persp(mz);
      m.wz = mz;
      m.px = cx + mx * ms;
      m.py = cy + my * ms;
      m.r = m.size * ms;
    }
  }
}

// ---------------------------------------------------------------------
//  X-Chromosom: Überschneidung zweier Monde
// ---------------------------------------------------------------------
function detectOverlaps(t) {
  xs = xs.filter((x) => t - x.born < CFG.X_FADE_IN + CFG.X_HOLD + CFG.X_FADE_OUT);
  if (xs.length >= CFG.X_MAX) return;

  const infl = CFG.INFLUENCE_RADIUS * H;
  const m = moonsFG;
  for (let i = 0; i < m.length; i++) {
    const a = m[i];
    if (a.cd > t || a.r < 1) continue;
    for (let j = i + 1; j < m.length; j++) {
      const b = m[j];
      if (b.cd > t || b.r < 1 || a.parent === b.parent) continue;
      const dx = a.px - b.px, dy = a.py - b.py;
      const lim = (a.r + b.r) * CFG.X_OVERLAP;
      if (dx * dx + dy * dy > lim * lim) continue;
      if (Math.abs(a.wz - b.wz) > CFG.X_Z_TOL) continue;

      const mx = (a.px + b.px) / 2, my = (a.py + b.py) / 2;
      let near = false;
      for (const u of users) {
        if (u.act > 0.05 && dist(mx, my, u.x, u.y) < infl * 1.2) { near = true; break; }
      }
      if (random() > (near ? CFG.X_CHANCE : CFG.X_CHANCE * CFG.X_IDLE_FACTOR)) continue;

      let free = true;
      for (const x of xs) {
        if (dist(mx, my, x.x, x.y) < CFG.X_MIN_SPACING * H) { free = false; break; }
      }
      if (!free) continue;

      const s = persp((a.wz + b.wz) / 2);
      xs.push({
        x: mx, y: my,
        L: CFG.X_SIZE * K * s * random(0.75, 1.25),
        rot: rr(CFG.X_ROT),
        born: t,
        seed: random(100)
      });
      a.cd = b.cd = t + CFG.X_COOLDOWN;
      if (xs.length >= CFG.X_MAX) return;
      break;
    }
  }
}

// waagerechte Linien, deren Länge der Silhouette eines X-Chromosoms folgt
function drawChromosome(ctx, X, t) {
  const age = t - X.born;
  let env;
  if (age < CFG.X_FADE_IN) env = smooth(age / CFG.X_FADE_IN);
  else if (age < CFG.X_FADE_IN + CFG.X_HOLD) env = 1;
  else env = 1 - smooth((age - CFG.X_FADE_IN - CFG.X_HOLD) / CFG.X_FADE_OUT);
  if (env <= 0.003) return;

  const A = CFG.X_ARM_ANGLE;
  const tanA = Math.tan(A), cosA = Math.cos(A);
  const top = CFG.X_TOP, bot = CFG.X_BOT;
  const mid = (bot - top) / 2;
  const ca = Math.cos(X.rot), sa = Math.sin(X.rot);
  const L = X.L;

  // Schatten nach rechts unten (vom Licht weg)
  let dx = X.x - lightX, dy = X.y - lightY;
  const dl = Math.hypot(dx, dy) || 1;
  dx /= dl; dy /= dl;

  for (let layer = CFG.X_SHADOW_LAYERS; layer >= 0; layer--) {
    const offX = dx * layer * CFG.X_SHADOW_OFFSET * K;
    const offY = dy * layer * CFG.X_SHADOW_OFFSET * K;
    const layerAlpha = layer === 0 ? 1 : CFG.X_SHADOW_ALPHA / layer;
    const tone = layer === 0 ? 255 : 150;

    for (let i = 0; i < CFG.X_LINES; i++) {
      const yN = lerp(-top, bot, (i + 0.5) / CFG.X_LINES);
      const arm = yN > 0 ? bot : top;
      const r = Math.abs(yN) / arm;
      const pinch = 0.4 + 0.6 * Math.min(1, Math.abs(yN) / 0.14);
      const cap = r > 0.82 ? Math.sqrt(Math.max(0, 1 - Math.pow((r - 0.82) / 0.18, 2))) : 1;
      const hw = (CFG.X_WIDTH * pinch * cap) / cosA;
      if (cap < 0.05) continue;

      const xc = yN * tanA * (1 + CFG.X_CURVE * Math.abs(yN));
      const ax = Math.abs(xc);
      const ivs = ax < hw ? [[-(ax + hw), ax + hw]] : [[xc - hw, xc + hw], [-xc - hw, -xc + hw]];

      const strong = i % 9 < 3;
      const a = env * layerAlpha * CFG.X_ALPHA * (strong ? 1 : 0.7);
      ctx.strokeStyle = `rgba(${tone},${tone},${tone},${a})`;
      ctx.lineWidth = (strong ? 1.5 : 1) * CFG.X_LINE_W * K * (layer === 0 ? 1 : 0.8);

      for (const [x0, x1] of ivs) {
        const steps = Math.max(5, Math.ceil(((x1 - x0) * L) / 4));
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const xn = lerp(x0, x1, s / steps);
          const wave = CFG.X_WAVE_AMP * Math.sin(xn * CFG.X_WAVE_FREQ + i * CFG.X_WAVE_PHASE + t * CFG.X_WAVE_SPEED + X.seed);
          const lx = xn * L;
          const ly = (yN - mid + wave) * L;
          const px = X.x + lx * ca - ly * sa + offX;
          const py = X.y + lx * sa + ly * ca + offY;
          if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
  }
}

// ---------------------------------------------------------------------
//  Zeichnen
// ---------------------------------------------------------------------
function fogAlpha(z) {
  const d = clamp01(z / CFG.BG_Z[1]);
  return lerp(1, CFG.BG_MIN_ALPHA, Math.pow(d, CFG.FOG_POWER));
}

function drawSphere(ctx, px, py, r, alpha, shadow) {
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
  ctx.rotate(ang + 0.75 * Math.PI);      // Glanzlicht Richtung Lichtquelle
  ctx.globalAlpha = alpha;
  ctx.drawImage(sphereSprite, -r, -r, r * 2, r * 2);
  ctx.restore();
}

function drawLayerSpheres(ctx, list, bright, shadow) {
  const items = [];
  for (const n of list) {
    const bs = 1 + n.boost * CFG.BOOST_SIZE;
    const al = Math.min(1, fogAlpha(n.wz) * bright * (1 + n.boost * CFG.BOOST_GLOW));
    const r = n.size * n.s * bs;
    if (r > 0.4 && n.px > -r && n.px < W + r && n.py > -r && n.py < H + r) {
      items.push({ z: n.wz, px: n.px, py: n.py, r, al });
    }
    for (const m of n.moons) {
      const mr = m.r * bs;
      if (mr > 0.4 && m.px > -mr && m.px < W + mr && m.py > -mr && m.py < H + mr) {
        items.push({ z: m.wz, px: m.px, py: m.py, r: mr, al });
      }
    }
  }
  items.sort((a, b) => b.z - a.z);      // von fern nach nah
  for (const it of items) drawSphere(ctx, it.px, it.py, it.r, it.al, shadow);
  ctx.globalAlpha = 1;
}

// Verbindung als Spirale (mehrere umeinander gewundene Stränge)
function drawHelix(ctx, ax, ay, bx, by, amp, phase, strands, segs, turns) {
  const dx = bx - ax, dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  ctx.beginPath();
  for (let s = 0; s < strands; s++) {
    const off = (s / strands) * TWO_PI;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const o = amp * Math.sin(PI * u) * Math.sin(TWO_PI * turns * u + phase + off);
      const x = ax + dx * u + nx * o;
      const y = ay + dy * u + ny * o;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
}

function drawLinksFG(ctx, t) {
  const list = fgNodes;
  const n = list.length;
  const cnt = new Uint8Array(n);
  const maxD = CFG.LINK_DIST_FG * K;
  for (let i = 0; i < n; i++) {
    const a = list[i];
    for (let j = i + 1; j < n; j++) {
      if (cnt[i] >= CFG.LINK_MAX_FG) break;
      if (cnt[j] >= CFG.LINK_MAX_FG) continue;
      const b = list[j];
      if (Math.abs(a.px - b.px) > maxD) continue;
      if (Math.abs(a.wz - b.wz) > CFG.LINK_Z_TOL_FG) continue;
      const dd = Math.hypot(a.px - b.px, a.py - b.py);
      if (dd >= maxD) continue;

      const f = dd / maxD;
      const boost = Math.max(a.boost, b.boost);
      const fog = (fogAlpha(a.wz) + fogAlpha(b.wz)) / 2;
      const al = Math.min(1, ((lerp(CFG.LINK_ALPHA_FG[0], CFG.LINK_ALPHA_FG[1], f) + boost * CFG.LINK_BOOST_A) / 255) * CFG.BRIGHT_FG * fog);
      const sc = (a.s + b.s) / 2;
      ctx.strokeStyle = `rgba(255,255,255,${al})`;
      ctx.lineWidth = Math.max(0.5, lerp(CFG.LINK_W_FG[0], CFG.LINK_W_FG[1], f) * K * sc * (1 + boost * CFG.LINK_BOOST_W));
      const amp = dd * CFG.HELIX_AMP * (0.6 + 0.8 * boost);
      const phase = t * CFG.HELIX_SPEED + ((i * 12.9898 + j * 78.233) % TWO_PI);
      drawHelix(ctx, a.px, a.py, b.px, b.py, amp, phase, CFG.HELIX_STRANDS, CFG.HELIX_SEGMENTS, CFG.HELIX_TURNS);
      cnt[i]++; cnt[j]++;
    }
  }
}

function drawLinksBG(ctx) {
  const list = bgNodes;
  const n = list.length;
  const cnt = new Uint8Array(n);
  const maxD = CFG.LINK_DIST_BG * K;
  ctx.beginPath();
  // je Verbindung eigene Deckkraft: nach Stärke gruppiert zeichnen
  for (let i = 0; i < n; i++) {
    const a = list[i];
    for (let j = i + 1; j < n; j++) {
      if (cnt[i] >= CFG.LINK_MAX_BG) break;
      if (cnt[j] >= CFG.LINK_MAX_BG) continue;
      const b = list[j];
      if (Math.abs(a.px - b.px) > maxD) continue;
      if (Math.abs(a.wz - b.wz) > CFG.LINK_Z_TOL_BG) continue;
      const dd = Math.hypot(a.px - b.px, a.py - b.py);
      if (dd >= maxD) continue;
      const f = dd / maxD;
      const fog = (fogAlpha(a.wz) + fogAlpha(b.wz)) / 2;
      const al = (CFG.LINK_ALPHA_BG / 255) * (1 - f) * CFG.BRIGHT_BG * fog * 2.2;
      ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, al)})`;
      ctx.lineWidth = Math.max(0.3, CFG.LINK_W_BG * K * Math.sqrt((a.s + b.s) / 2));
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.stroke();
      cnt[i]++; cnt[j]++;
    }
  }
}

function drawPulses(ctx, t) {
  if (!CFG.PULSE_ON) return;
  for (const u of users) {
    for (const r of u.rings) {
      const p = (t - r.born) / CFG.PULSE_LIFE;
      const rad = smooth(p) * CFG.PULSE_RADIUS * H;
      ctx.strokeStyle = `rgba(255,255,255,${(CFG.PULSE_ALPHA / 255) * (1 - p) * (1 - p)})`;
      ctx.lineWidth = 1.5 * K;
      ctx.beginPath();
      ctx.arc(u.x, u.y, rad, 0, TWO_PI);
      ctx.stroke();
    }
  }
}

function draw() {
  readSize();
  const t = millis() / 1000;
  const dt = Math.min(Math.max(t - lastT, 0), 0.1);
  lastT = t;
  const ctx = drawingContext;

  updateUsers(dt, t);
  updateNodes(dt, t);
  project(dt, t);
  detectOverlaps(t);

  // Hintergrund löschen
  if (CFG.FRAME_FADE >= 1) {
    background(0);
  } else {
    noStroke();
    fill(0, 255 * CFG.FRAME_FADE);
    rect(0, 0, W, H);
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Lichtschein aus der linken oberen Ecke
  if (CFG.LIGHT_GLOW > 0) {
    const R = Math.max(W, H) * 0.95;
    const g = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, R);
    g.addColorStop(0, `rgba(255,255,255,${CFG.LIGHT_GLOW})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // 1) Hintergrund: ruhig, dünn, tief
  drawLinksBG(ctx);
  drawLayerSpheres(ctx, bgNodes, CFG.BRIGHT_BG, CFG.SHADOW_BG);

  // 2) Vordergrund: Interaktion
  drawLinksFG(ctx, t);
  drawPulses(ctx, t);
  for (const X of xs) drawChromosome(ctx, X, t);
  drawLayerSpheres(ctx, fgNodes, CFG.BRIGHT_FG, true);

  ctx.restore();

  if (CFG.DEBUG) {
    noStroke();
    fill(255);
    for (const u of users) {
      circle(u.x, u.y, 14 * K);
      textSize(14 * K);
      text('act ' + u.act.toFixed(2) + ' near ' + u.near.toFixed(2), u.x + 12 * K, u.y);
    }
    text('users ' + users.length + '  X ' + xs.length, 10 * K, 20 * K);
  }
}
