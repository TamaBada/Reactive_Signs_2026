// Reactive Signs 2026
// Nadja Kovacs / Tamara Bader / Emma Zhang
//
// REACTIVE SIGNS – "Multitude" v2. Schwarz-weiß, mit Graustufen für Tiefe.
//
//   HINTERGRUND : autonom und ruhig, viele Tiefenschichten, unscharfe ferne Kugeln,
//                 hauchdünne gerade Linien, Dunst und Vignette für Raumtiefe.
//   VORDERGRUND : Hier findet die Interaktion statt. Kugeln mit realistischer
//                 Schattierung, Licht aus der linken oberen Ecke. Jede Person
//                 zieht Kugeln an. Die Kugeln verhalten sich physikalisch
//                 (Federn, Trägheit, Abstoßung) und verbinden sich durch gerade Linien.
//   MOND        : Jede Kugel pulsiert leicht und wird von ihrem eigenen kleinen
//                 Kügelchen umkreist. Die Bahn ist ganz subtil sichtbar.
//   VERWANDLUNG : Liegen zwei Monde für einen Moment exakt übereinander, verwandeln
//                 sich ihre beiden Mutterkugeln für einige Sekunden in ein
//                 geschwungenes X aus vielen wellenförmigen Parallellinien, pulsieren
//                 auf und formen sich dann wieder zur Kugel zurück.
//
// Tracking: poster.posNormal (0..1). Mehrere Personen: siehe readPeople().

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
  FG_COUNT: 90,              // Kugeln im Vordergrund (Interaktion)
  BG_COUNT: 150,             // Kugeln im Hintergrund (Tiefe)

  // ---------- Kugelgrößen (Radius) ----------
  FG_SIZE_SMALL: [5, 9],
  FG_SIZE_MEDIUM: [10, 16],
  FG_SIZE_BIG: [20, 30],
  FG_SHARE_SMALL: 0.55,      // Anteil kleine Kugeln
  FG_SHARE_MEDIUM: 0.33,     // Anteil mittlere (Rest = große)
  BG_SIZE: [2, 8],

  // ---------- Helligkeitsstufen (Graustufen) ----------
  ALBEDO_LEVELS: [0.38, 0.58, 0.78, 1.0],  // mögliche Helligkeiten einzelner Kugeln
  BRIGHT_FG: 1.0,
  BRIGHT_BG: 0.5,
  MATERIAL_SHARE: [0.45, 0.40, 0.15],      // Perle, matt, glänzend

  // ---------- Pulsieren (jede Kugel unabhängig) ----------
  PULSE_AMP: [0.03, 0.07],   // Größenschwankung
  PULSE_SPEED: [0.5, 1.3],   // rad/s
  PULSE_BRIGHT: 0.12,        // Helligkeitsschwankung

  // ---------- Mond und Bahn ----------
  MOON_ORBIT: [2.0, 3.0],    // Bahnradius relativ zur Kugel
  MOON_SIZE: [0.14, 0.22],   // Mondgröße relativ zur Kugel
  MOON_SPEED: [0.5, 1.3],    // Umlaufgeschwindigkeit (rad/s)
  MOON_BG_CHANCE: 0.5,       // Anteil der Hintergrundkugeln mit Mond
  MOON_MIN_PX: 1.4,          // Mindestgröße des Monds in Pixeln
  ORBIT_ALPHA: 0.14,         // Sichtbarkeit der Mondbahn (ganz subtil)
  ORBIT_SEGMENTS: 48,
  ORBIT_W: 0.8,
  ORBIT_BG: false,           // Mondbahnen auch im Hintergrund zeigen

  // ---------- Tiefe (Perspektive und Schärfe) ----------
  FOCAL: 900,                // kleiner = stärkere Perspektive
  FG_Z: [-150, 250],         // Tiefenbereich Vordergrund
  BG_Z: [450, 5200],         // Tiefenbereich Hintergrund
  BG_Z_BIAS: 1.3,            // >1 = mehr Kugeln in der Nähe, <1 = mehr in der Ferne
  USER_Z_NEAR: -180,         // Person nah am Bildschirm: Gebilde kommt nach vorn
  USER_Z_FAR: 320,           // Person weit weg: Gebilde rückt in die Tiefe
  FOG_POWER: 0.8,            // wie schnell ferne Kugeln verblassen
  BG_MIN_ALPHA: 0.06,        // Helligkeit der fernsten Kugeln
  FOCUS_Z: 60,               // Schärfeebene
  DOF_RANGE: 1600,           // Abstand von der Schärfeebene bis zur stärksten Unschärfe
  DOF_GROW: 0.22,            // unscharfe Kugeln werden größer (Bokeh)
  DOF_DIM: 0.4,              // und leiser

  // ---------- Hintergrund-Atmosphäre ----------
  HAZE: 0.06,                // heller Dunst in der Tiefe des Raums
  HAZE_X: 0.5,               // Lage des Dunsts (Anteil Breite/Höhe)
  HAZE_Y: 0.46,
  VIGNETTE: 0.6,             // Abdunkeln der Ränder
  LIGHT_GLOW: 0.09,          // Lichtschein aus der linken oberen Ecke
  GRAIN: 0.03,               // feines Filmkorn (0 = aus)

  // ---------- Bewegung ----------
  BG_DRIFT: 45,              // Radius der ruhigen Hintergrundbewegung
  BG_DRIFT_SPEED: 0.05,      // Tempo der Hintergrundbewegung
  YAW_AMP: 0.16,             // Kameraschwenk im Hintergrund (Parallaxe), rad
  PITCH_AMP: 0.06,
  CAM_SPEED: 0.045,
  FG_DRIFT: 30,              // Radius der freien Bewegung im Vordergrund
  FG_DRIFT_SPEED: 0.12,

  // ---------- Physik (Vordergrund) ----------
  SPRING_FREE: 1.2,          // Feder zur Ruheposition ohne Person
  SPRING_USER: 7,            // Feder zur Person
  DAMPING: 3.2,              // Dämpfung (höher = zäher)
  MAX_SPEED: 900,            // Höchstgeschwindigkeit
  USER_DRAG: 2.5,            // Mitreißen durch die Bewegung der Person
  REPEL_PAD: 2.4,            // Abstand, den Kugeln zueinander halten (x Radien)
  REPEL_K: 14,               // Stärke der Abstoßung
  LINK_SPRING: 1.5,          // Linien wirken wie Federn
  LINK_REST: 0.8,            // Ruhelänge der Federn (Anteil von LINK_DIST_FG)
  Z_FOLLOW: 3.0,             // wie schnell die Tiefe dem Ziel folgt

  // ---------- Interaktion ----------
  INFLUENCE_RADIUS: 0.36,    // Einflussbereich je Person (Anteil der Bildschirmhöhe)
  CLUSTER_RADIUS: 0.17,      // Größe des Gebildes (Anteil der Bildschirmhöhe)
  PULL: 0.9,                 // Stärke, mit der Kugeln zur Person gezogen werden
  FORM_STRENGTH: 0.5,        // 0 = lose Wolke, 1 = klare Spiralarme
  FORM_ARMS: 3,              // Anzahl der Spiralarme
  FORM_TWIST: 1.6,           // Windung der Arme
  SWIRL_SPEED: 0.12,         // Drehung des Gebildes (rad/s)
  LEAN: 0.3,                 // Neigung je nach Position links/rechts
  NEAR_SQUEEZE: 0.2,         // Gebilde wird schmaler, wenn die Person nah ist
  BOOST_GLOW: 0.3,           // Kugeln im Interaktionsbereich leuchten stärker
  BOOST_SIZE: 0.25,          // und werden größer

  // ---------- Linien (gerade) ----------
  LINK_DIST_FG: 170,         // Reichweite der Verbindungen im Vordergrund
  LINK_MAX_FG: 3,            // max. Verbindungen je Kugel
  LINK_Z_TOL_FG: 260,        // max. Tiefenunterschied für eine Verbindung
  LINK_ALPHA_FG: [0.75, 0.18], // Deckkraft nah -> fern
  LINK_W_FG: [1.7, 0.8],     // Linienstärke nah -> fern
  LINK_GLOW: 0.16,           // weicher Schein um die Linien
  LINK_BOOST_A: 0.2,         // zusätzliche Deckkraft im Interaktionsbereich
  LINK_BOOST_W: 0.6,         // zusätzliche Stärke im Interaktionsbereich (Faktor)
  LINK_DIST_BG: 190,         // Reichweite im Hintergrund
  LINK_MAX_BG: 2,
  LINK_Z_TOL_BG: 600,
  LINK_ALPHA_BG: 0.16,       // sehr dünn und leise
  LINK_W_BG: 0.5,

  // ---------- Licht und Schatten (Licht oben links) ----------
  LIGHT_X: -0.12,            // Lichtquelle (Anteil der Breite, negativ = außerhalb)
  LIGHT_Y: -0.12,
  SHADOW_ALPHA: 0.5,
  SHADOW_OFFSET: 0.5,        // Versatz des Schattens (x Radius)
  SHADOW_SCALE: 1.2,
  SHADOW_BG: false,

  // ---------- Verwandlung Kugel -> X ----------
  X_HIT_PX: 9,               // so nah müssen sich zwei Monde kommen (px)
  X_HIT_RADII: 0.7,          // oder: Überdeckung relativ zu den Mondradien
  X_Z_TOL: 160,              // max. Tiefenunterschied der beiden Monde
  X_MIN_R: 6,                // Mutterkugeln brauchen mindestens diesen Radius (px)
  X_CHANCE: 0.6,             // Wahrscheinlichkeit bei einem Treffer
  X_IDLE_FACTOR: 0.25,       // Faktor, wenn keine Person in der Nähe ist
  X_COOLDOWN: 8,             // Sekunden Pause nach einer Verwandlung
  X_MAX_PAIRS: 3,            // max. gleichzeitige Paare
  X_IN: 0.9,                 // Sekunden: Kugel -> X
  X_HOLD: 2.6,               // Sekunden: X pulsiert
  X_OUT: 1.2,                // Sekunden: X -> Kugel
  X_SIZE_FACTOR: 1.15,       // Größe des X relativ zur Kugel
  X_LINE_SPACING: 2.6,       // Abstand der Linien (px)
  X_LINES_MAX: 44,
  X_ALPHA: 0.9,
  X_LINE_W: 1.1,
  X_WAVE_AMP: 0.05,          // Schwung der Linien
  X_WAVE_FREQ: 6.5,          // Wellen je Linie
  X_WAVE_PHASE: 0.28,        // Versatz zwischen den Linien (geometrischer Effekt)
  X_WAVE_SPEED: 1.1,
  X_PULSE: 0.12,             // Aufpulsieren des X
  X_PULSE_SPEED: 5,
  X_ROT: [-0.4, 0.4],        // zufällige Drehung (rad)
  X_ARM_ANGLE: 0.34,         // Öffnungswinkel der Arme
  X_CURVE: 0.3,              // Krümmung der Arme
  X_SWING: 0.07,             // S-Schwung der Arme
  X_WIDTH: 0.18,             // Armbreite
  X_TOP: 0.62,               // Länge der oberen (kurzen) Arme
  X_BOT: 1.0,                // Länge der unteren (langen) Arme
  FLASH_ALPHA: 0.5,          // kurzes Aufleuchten beim Treffer
  FLASH_LIFE: 0.45,

  // ---------- Debug ----------
  DEBUG: false
};

// =====================================================================
//  Ab hier der Code
// =====================================================================
let W, H, K, cx, cy, lightX, lightY;
let nodes = [], fgNodes = [], bgNodes = [], moonsFG = [];
let fgLinks = [], bgLinks = [];
let users = [], flashes = [];
let SPR = [], shadowSprite, grainCanvas;
let lastT = 0;
const items = [];

const rr = (r) => random(r[0], r[1]);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
const persp = (z) => CFG.FOCAL / Math.max(1, CFG.FOCAL + z);
const gray = (v) => `rgb(${v | 0},${v | 0},${v | 0})`;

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
//  Sprites: realistisch schattierte Kugeln (Licht oben links)
//  3 Materialien x 3 Schärfestufen (scharf, weich, Bokeh)
// ---------------------------------------------------------------------
function makeSphereSprite(mat, variant) {
  const S = 192, R = S / 2 - 2, C = S / 2;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const c = cv.getContext('2d');
  const dx = -Math.SQRT1_2, dy = -Math.SQRT1_2;       // Richtung zum Licht
  const gloss = [0.35, 0.0, 1.0][mat];                // Perle, matt, glänzend
  const peak = [250, 222, 255][mat];
  const spread = [1.6, 1.95, 1.5][mat];
  const flat = [0, 0.28, 0.55][variant];
  const feather = [0.03, 0.2, 0.45][variant];

  // Grundschattierung: Diffuslicht mit weichem Übergang zur Schattenseite
  const hx = C + dx * R * 0.38, hy = C + dy * R * 0.38;
  const g = c.createRadialGradient(hx, hy, 0, hx, hy, R * spread);
  g.addColorStop(0, gray(peak));
  g.addColorStop(0.2, gray(peak * 0.86));
  g.addColorStop(0.5, gray(peak * 0.5));
  g.addColorStop(0.78, gray(peak * 0.15));
  g.addColorStop(1, gray(10));
  c.fillStyle = g;
  c.beginPath();
  c.arc(C, C, R, 0, Math.PI * 2);
  c.fill();

  c.globalCompositeOperation = 'source-atop';

  // zurückgeworfenes Licht am unteren rechten Rand
  const bx = C - dx * R * 0.9, by = C - dy * R * 0.9;
  const bg = c.createRadialGradient(bx, by, 0, bx, by, R * 0.85);
  bg.addColorStop(0, 'rgba(255,255,255,0.18)');
  bg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = bg;
  c.fillRect(0, 0, S, S);

  // Glanzpunkt
  if (gloss > 0) {
    const sx = C + dx * R * 0.46, sy = C + dy * R * 0.46;
    const sg = c.createRadialGradient(sx, sy, 0, sx, sy, R * 0.18);
    sg.addColorStop(0, `rgba(255,255,255,${0.95 * gloss})`);
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sg;
    c.fillRect(0, 0, S, S);
  }

  // unscharfe Varianten: weniger Kontrast
  if (flat > 0) {
    c.fillStyle = `rgba(150,150,150,${flat})`;
    c.fillRect(0, 0, S, S);
  }

  // weicher Rand
  c.globalCompositeOperation = 'destination-in';
  const m = c.createRadialGradient(C, C, 0, C, C, R);
  m.addColorStop(0, 'rgba(0,0,0,1)');
  m.addColorStop(1 - feather, 'rgba(0,0,0,1)');
  m.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = m;
  c.fillRect(0, 0, S, S);
  return cv;
}

function makeSprites() {
  SPR = [];
  for (let mat = 0; mat < 3; mat++) {
    SPR.push([0, 1, 2].map((v) => makeSphereSprite(mat, v)));
  }

  const S = 128;
  shadowSprite = document.createElement('canvas');
  shadowSprite.width = shadowSprite.height = S;
  let c = shadowSprite.getContext('2d');
  const sg = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  sg.addColorStop(0, 'rgba(0,0,0,1)');
  sg.addColorStop(0.6, 'rgba(0,0,0,0.7)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sg;
  c.fillRect(0, 0, S, S);

  // Filmkorn
  grainCanvas = document.createElement('canvas');
  grainCanvas.width = grainCanvas.height = 256;
  c = grainCanvas.getContext('2d');
  const img = c.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
}

// ---------------------------------------------------------------------
//  Welt aufbauen
// ---------------------------------------------------------------------
function pickMaterial() {
  const r = random();
  const s = CFG.MATERIAL_SHARE;
  return r < s[0] ? 0 : r < s[0] + s[1] ? 1 : 2;
}

function createMoon(node) {
  const m = {
    parent: node,
    orbit: node.size * rr(CFG.MOON_ORBIT),
    speed: rr(CFG.MOON_SPEED) * (random() < 0.5 ? -1 : 1),
    phase: random(TWO_PI),
    ca: cos(random(PI)), sa: 0, cb: 0, sb: 0,
    size: node.size * rr(CFG.MOON_SIZE),
    px: 0, py: 0, r: 0, wz: node.z
  };
  m.sa = Math.sqrt(1 - m.ca * m.ca) * (random() < 0.5 ? -1 : 1);
  const b = random(TWO_PI);
  m.cb = cos(b); m.sb = sin(b);
  node.moon = m;
  const seg = CFG.ORBIT_SEGMENTS;
  node.opx = new Float32Array(seg + 1);
  node.opy = new Float32Array(seg + 1);
  node.oz = new Float32Array(seg + 1);
  return m;
}

function createNode(layer, hx, hy, z, size) {
  return {
    layer,
    hx, hy, hz: z,
    x: hx, y: hy, z,
    vx: 0, vy: 0, ax: 0, ay: 0,
    tx: hx, ty: hy, tz: z, pull: 0,
    size,
    seed: random(1000),
    boost: 0,
    albedo: CFG.ALBEDO_LEVELS[floor(random(CFG.ALBEDO_LEVELS.length))],
    mat: pickMaterial(),
    pAmp: rr(CFG.PULSE_AMP), pSpd: rr(CFG.PULSE_SPEED), pPh: random(TWO_PI),
    pf: 1, pb: 1,
    moon: null, opx: null, opy: null, oz: null,
    morph: null, mm: 0, cd: 0,
    px: cx, py: cy, s: 1, rd: size, wx: 0, wy: 0, wz: z
  };
}

function buildWorld() {
  nodes = []; fgNodes = []; bgNodes = []; moonsFG = [];

  for (let i = 0; i < CFG.BG_COUNT; i++) {
    const z = lerp(CFG.BG_Z[0], CFG.BG_Z[1], pow(random(), CFG.BG_Z_BIAS));
    const sc = (CFG.FOCAL + z) / CFG.FOCAL * 1.12;
    const n = createNode('bg', random(-W / 2, W / 2) * sc, random(-H / 2, H / 2) * sc, z, rr(CFG.BG_SIZE) * K);
    if (random() < CFG.MOON_BG_CHANCE) createMoon(n);
    bgNodes.push(n); nodes.push(n);
  }

  for (let i = 0; i < CFG.FG_COUNT; i++) {
    const z = random(CFG.FG_Z[0], CFG.FG_Z[1]);
    const sc = (CFG.FOCAL + z) / CFG.FOCAL;
    const r = random();
    const size = (r < CFG.FG_SHARE_SMALL ? rr(CFG.FG_SIZE_SMALL)
      : r < CFG.FG_SHARE_SMALL + CFG.FG_SHARE_MEDIUM ? rr(CFG.FG_SIZE_MEDIUM)
      : rr(CFG.FG_SIZE_BIG)) * K;
    const n = createNode('fg', random(-W / 2, W / 2) * 1.05 * sc, random(-H / 2, H / 2) * 1.05 * sc, z, size);

    // Platz im Gebilde: lose Wolke oder Spiralarm
    const a = random(TWO_PI), rad = sqrt(random());
    n.cloud = { x: cos(a) * rad, y: sin(a) * rad };
    const arm = floor(random(CFG.FORM_ARMS));
    const rs = sqrt(random());
    n.arm = {
      r: rs,
      th: (arm * TWO_PI) / CFG.FORM_ARMS + rs * CFG.FORM_TWIST * PI + randomGaussian() * 0.25
    };

    const m = createMoon(n);
    fgNodes.push(n); nodes.push(n); moonsFG.push(m);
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
      best = { x: p.x, y: p.y, tx: p.x, ty: p.y, near, nearT: near, act: 0, seen: t, vx: 0, vy: 0, speed: 0 };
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
    u.speed = Math.max(0, speed - CFG.MOVE_THRESHOLD);
    u.act *= Math.exp(-dt / Math.max(0.001, CFG.ACTIVITY_DECAY));
    u.act = Math.max(u.act, clamp01(u.speed * CFG.ACTIVITY_GAIN));
  }
  users = users.filter((u) => t - u.seen < CFG.USER_TIMEOUT || u.act > 0.02);
}

// ---------------------------------------------------------------------
//  Bewegung: Hintergrund autonom, Vordergrund physikalisch
// ---------------------------------------------------------------------
function updateNodes(dt, t) {
  const infl = CFG.INFLUENCE_RADIUS * H;

  for (const n of bgNodes) {
    const sp = t * CFG.BG_DRIFT_SPEED;
    const f = 1 + n.hz / 2500;
    n.x = n.hx + (noise(n.seed, sp) - 0.5) * 2 * CFG.BG_DRIFT * f;
    n.y = n.hy + (noise(n.seed + 100, sp) - 0.5) * 2 * CFG.BG_DRIFT * f;
    n.z = n.hz + (noise(n.seed + 200, sp) - 0.5) * 2 * CFG.BG_DRIFT * 3;
  }

  // Ziele bestimmen
  for (const n of fgNodes) {
    const sp = t * CFG.FG_DRIFT_SPEED;
    const fx = n.hx + (noise(n.seed, sp) - 0.5) * 2 * CFG.FG_DRIFT;
    const fy = n.hy + (noise(n.seed + 100, sp) - 0.5) * 2 * CFG.FG_DRIFT;
    const fz = n.hz + (noise(n.seed + 200, sp) - 0.5) * 2 * CFG.FG_DRIFT;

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
      const armX = cos(ang) * n.arm.r, armY = sin(ang) * n.arm.r;
      const sx = lerp(n.cloud.x, armX, CFG.FORM_STRENGTH);
      const sy = lerp(n.cloud.y, armY, CFG.FORM_STRENGTH);
      const ox = sx * cs * squeeze + sy * cs * lean;
      const oy = sy * cs;
      const zt = lerp(CFG.USER_Z_FAR, CFG.USER_Z_NEAR, u.near) + n.hz * 0.25;
      const st = persp(zt);
      const pull = smooth(bw * CFG.PULL * 2.2);
      n.tx = lerp(fx, (u.x + ox - cx) / st, pull);
      n.ty = lerp(fy, (u.y + oy - cy) / st, pull);
      n.tz = lerp(fz, zt, pull);
      n.pull = pull;
      n.user = u;
    }
    n.boost += ((best ? clamp01(bw * 2.2) : 0) - n.boost) * 0.1;
  }

  // Kräfte
  for (const n of fgNodes) {
    const k = lerp(CFG.SPRING_FREE, CFG.SPRING_USER, n.pull);
    n.ax = (n.tx - n.x) * k;
    n.ay = (n.ty - n.y) * k;
    if (n.user) {
      n.ax += (n.user.vx / n.s) * n.pull * CFG.USER_DRAG;
      n.ay += (n.user.vy / n.s) * n.pull * CFG.USER_DRAG;
    }
  }

  // Abstoßung: Kugeln halten Abstand
  const nf = fgNodes.length;
  for (let i = 0; i < nf; i++) {
    const a = fgNodes[i];
    for (let j = i + 1; j < nf; j++) {
      const b = fgNodes[j];
      if (Math.abs(a.z - b.z) > 200) continue;
      const dx = a.x - b.x, dy = a.y - b.y;
      const minD = (a.size + b.size) * CFG.REPEL_PAD;
      if (Math.abs(dx) > minD || Math.abs(dy) > minD) continue;
      const d = Math.hypot(dx, dy) || 0.01;
      if (d < minD) {
        const f = (minD - d) * CFG.REPEL_K;
        a.ax += (dx / d) * f; a.ay += (dy / d) * f;
        b.ax -= (dx / d) * f; b.ay -= (dy / d) * f;
      }
    }
  }

  // Linien wirken wie Federn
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
  for (const n of fgNodes) {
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
//  Projektion, Pulsieren, Monde, Verwandlung
// ---------------------------------------------------------------------
function project(dt, t) {
  const yaw = CFG.YAW_AMP * Math.sin(t * CFG.CAM_SPEED * TWO_PI);
  const pitch = CFG.PITCH_AMP * Math.sin(t * CFG.CAM_SPEED * TWO_PI * 0.7 + 1);
  const cyw = Math.cos(yaw), syw = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const zPivot = (CFG.BG_Z[0] + CFG.BG_Z[1]) * 0.3;
  const seg = CFG.ORBIT_SEGMENTS;

  for (const n of nodes) {
    let wx = n.x, wy = n.y, wz = n.z;
    if (n.layer === 'bg') {
      const dz = wz - zPivot;
      const x1 = wx * cyw + dz * syw;
      const z1 = -wx * syw + dz * cyw;
      const y1 = wy * cp - z1 * sp;
      const z2 = wy * sp + z1 * cp;
      wx = x1; wy = y1; wz = z2 + zPivot;
    }
    const s = persp(wz);
    n.s = s; n.wx = wx; n.wy = wy; n.wz = wz;
    n.px = cx + wx * s;
    n.py = cy + wy * s;

    // unabhängiges, leichtes Pulsieren
    const pl = Math.sin(t * n.pSpd + n.pPh);
    n.pf = 1 + n.pAmp * pl;
    n.pb = 1 - CFG.PULSE_BRIGHT * (0.5 - 0.5 * pl);

    // Verwandlung: Zustand
    if (n.morph) {
      const age = t - n.morph.t0;
      if (age >= CFG.X_IN + CFG.X_HOLD + CFG.X_OUT) { n.morph = null; n.mm = 0; }
      else if (age < CFG.X_IN) n.mm = smooth(age / CFG.X_IN);
      else if (age < CFG.X_IN + CFG.X_HOLD) n.mm = 1;
      else n.mm = 1 - smooth((age - CFG.X_IN - CFG.X_HOLD) / CFG.X_OUT);
    } else n.mm = 0;

    n.rd = n.size * s * n.pf * (1 + n.boost * CFG.BOOST_SIZE);

    const m = n.moon;
    if (!m) continue;
    m.phase += m.speed * dt;
    const orb = m.orbit;

    // Mond
    {
      const c = Math.cos(m.phase) * orb, sn = Math.sin(m.phase) * orb;
      const x0 = c, y0 = sn * m.ca, z0 = sn * m.sa;
      const mx = wx + x0 * m.cb - y0 * m.sb;
      const my = wy + x0 * m.sb + y0 * m.cb;
      const mz = wz + z0;
      const ms = persp(mz);
      m.wz = mz;
      m.px = cx + mx * ms;
      m.py = cy + my * ms;
      m.r = Math.max(CFG.MOON_MIN_PX, m.size * ms * (1 + n.boost * CFG.BOOST_SIZE * 0.5));
    }

    // Mondbahn (nur wenn sichtbar gezeichnet)
    if (n.layer === 'fg' || CFG.ORBIT_BG) {
      for (let i = 0; i <= seg; i++) {
        const ph = (i / seg) * TWO_PI;
        const c = Math.cos(ph) * orb, sn = Math.sin(ph) * orb;
        const x0 = c, y0 = sn * m.ca, z0 = sn * m.sa;
        const mx = wx + x0 * m.cb - y0 * m.sb;
        const my = wy + x0 * m.sb + y0 * m.cb;
        const mz = wz + z0;
        const ms = persp(mz);
        n.opx[i] = cx + mx * ms;
        n.opy[i] = cy + my * ms;
        n.oz[i] = mz;
      }
    }
  }
}

// Zwei Monde liegen exakt übereinander -> beide Mutterkugeln verwandeln sich
function detectHits(t) {
  let active = 0;
  for (const n of fgNodes) if (n.morph) active++;
  if (active / 2 >= CFG.X_MAX_PAIRS) return;

  const infl = CFG.INFLUENCE_RADIUS * H;
  const m = moonsFG;
  for (let i = 0; i < m.length; i++) {
    const a = m[i], pa = a.parent;
    if (pa.morph || pa.cd > t || pa.rd < CFG.X_MIN_R * K) continue;
    for (let j = i + 1; j < m.length; j++) {
      const b = m[j], pb = b.parent;
      if (pb.morph || pb.cd > t || pb.rd < CFG.X_MIN_R * K) continue;
      const dx = a.px - b.px, dy = a.py - b.py;
      const lim = Math.max(CFG.X_HIT_PX * K, (a.r + b.r) * CFG.X_HIT_RADII);
      if (dx * dx + dy * dy > lim * lim) continue;
      if (Math.abs(a.wz - b.wz) > CFG.X_Z_TOL) continue;

      const mx = (a.px + b.px) / 2, my = (a.py + b.py) / 2;
      let near = false;
      for (const u of users) {
        if (u.act > 0.05 && dist(mx, my, u.x, u.y) < infl * 1.2) { near = true; break; }
      }
      flashes.push({ x: mx, y: my, born: t });
      if (random() > (near ? CFG.X_CHANCE : CFG.X_CHANCE * CFG.X_IDLE_FACTOR)) continue;

      const seed = random(100);
      pa.morph = { t0: t, rot: rr(CFG.X_ROT), seed };
      pb.morph = { t0: t, rot: rr(CFG.X_ROT), seed: seed + 3.1 };
      const until = t + CFG.X_IN + CFG.X_HOLD + CFG.X_OUT + CFG.X_COOLDOWN;
      pa.cd = pb.cd = until;
      return;
    }
  }
}

// ---------------------------------------------------------------------
//  Linien aufbauen (gerade Verbindungen)
// ---------------------------------------------------------------------
function buildLinks() {
  fgLinks = [];
  const nf = fgNodes.length;
  const cnt = new Uint8Array(nf);
  const maxF = CFG.LINK_DIST_FG * K;
  for (let i = 0; i < nf; i++) {
    const a = fgNodes[i];
    for (let j = i + 1; j < nf; j++) {
      if (cnt[i] >= CFG.LINK_MAX_FG) break;
      if (cnt[j] >= CFG.LINK_MAX_FG) continue;
      const b = fgNodes[j];
      if (Math.abs(a.px - b.px) > maxF) continue;
      if (Math.abs(a.wz - b.wz) > CFG.LINK_Z_TOL_FG) continue;
      const dd = Math.hypot(a.px - b.px, a.py - b.py);
      if (dd >= maxF || dd < a.rd + b.rd) continue;
      fgLinks.push({ a, b, d: dd, f: dd / maxF });
      cnt[i]++; cnt[j]++;
    }
  }

  bgLinks = [];
  const nb = bgNodes.length;
  const cb = new Uint8Array(nb);
  const maxB = CFG.LINK_DIST_BG * K;
  for (let i = 0; i < nb; i++) {
    const a = bgNodes[i];
    for (let j = i + 1; j < nb; j++) {
      if (cb[i] >= CFG.LINK_MAX_BG) break;
      if (cb[j] >= CFG.LINK_MAX_BG) continue;
      const b = bgNodes[j];
      if (Math.abs(a.px - b.px) > maxB) continue;
      if (Math.abs(a.wz - b.wz) > CFG.LINK_Z_TOL_BG) continue;
      const dd = Math.hypot(a.px - b.px, a.py - b.py);
      if (dd >= maxB) continue;
      bgLinks.push({ a, b, d: dd, f: dd / maxB });
      cb[i]++; cb[j]++;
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

function blurOf(z) {
  const b = clamp01(Math.abs(z - CFG.FOCUS_Z) / CFG.DOF_RANGE);
  return { b, v: b < 0.22 ? 0 : b < 0.55 ? 1 : 2 };
}

function drawSphere(ctx, sprite, px, py, r, alpha, shadow) {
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
  ctx.drawImage(sprite, -r, -r, r * 2, r * 2);
  ctx.restore();
}

function drawOrbit(ctx, n, front, bright) {
  const seg = CFG.ORBIT_SEGMENTS;
  const fog = fogAlpha(n.wz);
  const al = CFG.ORBIT_ALPHA * fog * bright * (front ? 1 : 0.55) * (1 - 0.8 * n.mm);
  if (al < 0.004) return;
  ctx.strokeStyle = `rgba(255,255,255,${al})`;
  ctx.lineWidth = Math.max(0.4, CFG.ORBIT_W * K * n.s);
  ctx.beginPath();
  let pen = false;
  for (let i = 0; i < seg; i++) {
    const isFront = (n.oz[i] + n.oz[i + 1]) / 2 < n.wz;
    if (isFront !== front) { pen = false; continue; }
    if (!pen) { ctx.moveTo(n.opx[i], n.opy[i]); pen = true; }
    ctx.lineTo(n.opx[i + 1], n.opy[i + 1]);
  }
  ctx.stroke();
}

// geschwungenes X aus vielen wellenförmigen Parallellinien (an Stelle der Kugel)
function drawNodeX(ctx, n, t, bright) {
  const mo = n.morph;
  if (!mo || n.mm <= 0.003) return;
  const m = n.mm;
  const age = t - mo.t0;
  const pulse = 1 + CFG.X_PULSE * m * Math.sin(age * CFG.X_PULSE_SPEED);
  const L = Math.max(n.rd * CFG.X_SIZE_FACTOR, 3) * pulse;
  const A = CFG.X_ARM_ANGLE, tanA = Math.tan(A), cosA = Math.cos(A);
  const top = CFG.X_TOP, bot = CFG.X_BOT, mid = (bot - top) / 2;
  const ca = Math.cos(mo.rot), sa = Math.sin(mo.rot);
  const height = (top + bot) * L;
  const nLines = Math.min(CFG.X_LINES_MAX, Math.max(10, Math.round(height / (CFG.X_LINE_SPACING * K))));
  const xScale = smooth(m);
  const wave = CFG.X_WAVE_AMP * (0.5 + 0.5 * m);

  // Licht von links oben: die beleuchtete Seite des X ist heller
  let lx = lightX - n.px, ly = lightY - n.py;
  const ll = Math.hypot(lx, ly) || 1;
  lx /= ll; ly /= ll;
  const a0 = clamp01(m * CFG.X_ALPHA * fogAlpha(n.wz) * bright * (0.7 + 0.3 * n.albedo));
  const g = ctx.createLinearGradient(n.px + lx * L, n.py + ly * L, n.px - lx * L, n.py - ly * L);
  g.addColorStop(0, `rgba(255,255,255,${a0})`);
  g.addColorStop(1, `rgba(255,255,255,${a0 * 0.35})`);
  ctx.strokeStyle = g;

  const lw = Math.max(0.6, CFG.X_LINE_W * K * n.s);
  for (let pass = 0; pass < 2; pass++) {
    ctx.lineWidth = pass === 0 ? lw : lw * 1.7;
    ctx.beginPath();
    for (let i = 0; i < nLines; i++) {
      const strong = i % 5 === 0;
      if ((pass === 1) !== strong) continue;
      const yN = lerp(-top, bot, (i + 0.5) / nLines);
      const arm = yN > 0 ? bot : top;
      const r = Math.abs(yN) / arm;
      const pinch = 0.4 + 0.6 * Math.min(1, Math.abs(yN) / 0.14);
      const cap = r > 0.82 ? Math.sqrt(Math.max(0, 1 - Math.pow((r - 0.82) / 0.18, 2))) : 1;
      if (cap < 0.05) continue;
      const hw = (CFG.X_WIDTH * pinch * cap) / cosA;

      // geschwungene Arme: nach außen gekrümmt plus S-Schwung
      const xc = yN * tanA * (1 + CFG.X_CURVE * Math.abs(yN)) + CFG.X_SWING * Math.sin(yN * Math.PI);
      const ax = Math.abs(xc);
      const ivs = ax < hw ? [[-(ax + hw), ax + hw]] : [[xc - hw, xc + hw], [-xc - hw, -xc + hw]];

      for (const [x0, x1] of ivs) {
        const c0 = (x0 + x1) / 2, h0 = ((x1 - x0) / 2) * xScale;
        const steps = Math.max(4, Math.ceil((2 * h0 * L) / 3));
        for (let s = 0; s <= steps; s++) {
          const xn = c0 - h0 + (2 * h0 * s) / steps;
          const w = wave * Math.sin(xn * CFG.X_WAVE_FREQ + i * CFG.X_WAVE_PHASE + t * CFG.X_WAVE_SPEED + mo.seed);
          const px0 = xn * L;
          const py0 = (yN - mid + w) * L;
          const px = n.px + px0 * ca - py0 * sa;
          const py = n.py + px0 * sa + py0 * ca;
          if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
      }
    }
    ctx.stroke();
  }
}

function drawLayer(ctx, list, bright, shadow, t) {
  items.length = 0;
  const showOrbit = (n) => n.moon && (n.layer === 'fg' || CFG.ORBIT_BG);

  for (const n of list) {
    if (showOrbit(n)) {
      items.push({ k: 'ob', z: n.wz + 1, n });
      items.push({ k: 'of', z: n.wz - 1, n });
    }
    items.push({ k: 's', z: n.wz, n });
    if (n.mm > 0.003) items.push({ k: 'x', z: n.wz - 0.5, n });
    if (n.moon) items.push({ k: 'm', z: n.moon.wz, n });
  }
  items.sort((a, b) => b.z - a.z);      // von fern nach nah

  for (const it of items) {
    const n = it.n;
    if (it.k === 'ob') { drawOrbit(ctx, n, false, bright); continue; }
    if (it.k === 'of') { drawOrbit(ctx, n, true, bright); continue; }
    if (it.k === 'x') { drawNodeX(ctx, n, t, bright); continue; }

    if (it.k === 's') {
      const { b, v } = blurOf(n.wz);
      const r = n.rd * (1 + CFG.DOF_GROW * b) * (1 - 0.12 * n.mm);
      const al = Math.min(1, fogAlpha(n.wz) * bright * n.albedo * n.pb * (1 + n.boost * CFG.BOOST_GLOW) * (1 - CFG.DOF_DIM * b) * (1 - 0.97 * n.mm));
      if (r > 0.4 && al > 0.004 && n.px > -r && n.px < W + r && n.py > -r && n.py < H + r) {
        drawSphere(ctx, SPR[n.mat][v], n.px, n.py, r, al, shadow && n.mm < 0.5);
      }
    } else {
      const m = n.moon;
      const { b, v } = blurOf(m.wz);
      const r = m.r * (1 + CFG.DOF_GROW * b);
      const al = Math.min(1, fogAlpha(m.wz) * bright * 0.95 * (1 - CFG.DOF_DIM * b));
      if (r > 0.4 && m.px > -r && m.px < W + r && m.py > -r && m.py < H + r) {
        drawSphere(ctx, SPR[0][v], m.px, m.py, r, al, false);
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
    const base = clamp01(lerp(CFG.LINK_ALPHA_FG[0], CFG.LINK_ALPHA_FG[1], l.f) + boost * CFG.LINK_BOOST_A) * CFG.BRIGHT_FG;
    const va = base * fogAlpha(a.wz) * (1 - 0.9 * a.mm);
    const vb = base * fogAlpha(b.wz) * (1 - 0.9 * b.mm);
    const sc = (a.s + b.s) / 2;
    const w = Math.max(0.5, lerp(CFG.LINK_W_FG[0], CFG.LINK_W_FG[1], l.f) * K * sc * (1 + boost * CFG.LINK_BOOST_W));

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
    const fog = (fogAlpha(a.wz) + fogAlpha(b.wz)) / 2;
    const al = CFG.LINK_ALPHA_BG * (1 - l.f) * CFG.BRIGHT_BG * fog * 2.2;
    if (al < 0.004) continue;
    ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, al)})`;
    ctx.lineWidth = Math.max(0.3, CFG.LINK_W_BG * K * Math.sqrt((a.s + b.s) / 2));
    ctx.beginPath();
    ctx.moveTo(a.px, a.py);
    ctx.lineTo(b.px, b.py);
    ctx.stroke();
  }
}

function drawFlashes(ctx, t) {
  flashes = flashes.filter((f) => t - f.born < CFG.FLASH_LIFE);
  for (const f of flashes) {
    const p = (t - f.born) / CFG.FLASH_LIFE;
    const R = (10 + 18 * p) * K;
    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, R);
    g.addColorStop(0, `rgba(255,255,255,${CFG.FLASH_ALPHA * (1 - p) * (1 - p)})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(f.x - R, f.y - R, R * 2, R * 2);
  }
}

function drawBackdrop(ctx) {
  // Dunst in der Tiefe des Raums
  if (CFG.HAZE > 0) {
    const hx = W * CFG.HAZE_X, hy = H * CFG.HAZE_Y, R = Math.max(W, H) * 0.8;
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, R);
    g.addColorStop(0, `rgba(255,255,255,${CFG.HAZE})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  // Lichtschein aus der linken oberen Ecke
  if (CFG.LIGHT_GLOW > 0) {
    const R = Math.max(W, H) * 0.95;
    const g = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, R);
    g.addColorStop(0, `rgba(255,255,255,${CFG.LIGHT_GLOW})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawFinish(ctx) {
  // Vignette: Ränder dunkler -> Raumtiefe
  if (CFG.VIGNETTE > 0) {
    const R = Math.hypot(W, H) / 2;
    const g = ctx.createRadialGradient(cx, cy, R * 0.35, cx, cy, R);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${CFG.VIGNETTE})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  // feines Filmkorn
  if (CFG.GRAIN > 0 && grainCanvas) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = CFG.GRAIN;
    ctx.fillStyle = ctx.createPattern(grainCanvas, 'repeat');
    ctx.translate(-Math.random() * 256, -Math.random() * 256);
    ctx.fillRect(0, 0, W + 256, H + 256);
    ctx.restore();
  }
}

function draw() {
  readSize();
  const t = millis() / 1000;
  const dt = Math.min(Math.max(t - lastT, 0), 0.05);
  lastT = t;
  const ctx = drawingContext;

  updateUsers(dt, t);
  updateNodes(dt, t);
  project(dt, t);
  detectHits(t);
  buildLinks();

  background(0);

  ctx.save();
  ctx.lineJoin = 'round';

  drawBackdrop(ctx);

  // Hintergrund: ruhig, dünn, tief
  drawLinksBG(ctx);
  drawLayer(ctx, bgNodes, CFG.BRIGHT_BG, CFG.SHADOW_BG, t);

  // Vordergrund: Interaktion
  drawLinksFG(ctx);
  drawLayer(ctx, fgNodes, CFG.BRIGHT_FG, true, t);
  drawFlashes(ctx, t);

  drawFinish(ctx);
  ctx.restore();

  if (CFG.DEBUG) {
    noStroke();
    fill(255);
    for (const u of users) {
      circle(u.x, u.y, 14 * K);
      textSize(14 * K);
      text('act ' + u.act.toFixed(2) + ' near ' + u.near.toFixed(2), u.x + 12 * K, u.y);
    }
    text('users ' + users.length, 10 * K, 20 * K);
  }
}
