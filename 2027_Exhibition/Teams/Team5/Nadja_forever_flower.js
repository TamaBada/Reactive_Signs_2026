
// =====================================================
// REACTIVE SIGNS 2026
// Camera / Poster Tracking
// =====================================================

// Tracking constants
const DEAD_X = 0.025;
const DEAD_Y = 0.025;

const FORWARD_SIGN = 1;

const SMOOTH_Y = 0.28;
const DEPTH_SMOOTH = 0.35;

const RING_SPEED = 1.0;
const SPIN_SPEED = 1.0;

// Tracking values
let smoothX = 0;
let smoothY = 0;

let frontDepth = 0;
let middleDepth = 0;
let backDepth = 0;

let frontX = 0;
let middleX = 0;
let backX = 0;

let zoneDissolve = 0;
let zoneGrow = 0;
let zoneFall = 0;

let zoneLeftDash = 0;
let zoneLeftMurm = 0;
let zoneRight = 0;

let ringTime = 0;
let spin = 0;


// =====================================================
// SETUP
// =====================================================

function setup() {
  createPosterCanvas();
  smooth();
}


// =====================================================
// DRAW
// =====================================================

function draw() {
  background(0, 50);

  const dt = Math.min(deltaTime / 1000, 0.05);

  updateTracking(dt);

  // Visualisation der Tracking-Bewegung
  drawReactivePoster();
}


// =====================================================
// TRACKING
// =====================================================

function updateTracking(dt) {

  // Daten direkt aus der Poster-Bibliothek
  const rawX = constrain(
    poster.posNormal.x,
    0,
    1
  );

  const rawY = constrain(
    poster.posNormal.y,
    0,
    1
  );

  // Invertierte Achsen
  const targetX = dead(
    (1 - rawX) * 2 - 1,
    DEAD_X
  );

  const targetY = dead(
    ((1 - rawY) * 2 - 1) * FORWARD_SIGN,
    DEAD_Y
  );

  // Bewegungs-Glättung
  smoothX = follow(smoothX, targetX, dt, 0.28);
  smoothY = follow(smoothY, targetY, dt, SMOOTH_Y);

  // Tracking-Zonen
  const z = evaluatePointerZone(
    rawX * width,
    rawY * height
  );

  const directional = z.zone === "directional";
  const dir = z.direction;

  const targetDepth = constrain(z.depth, 0, 1);

  // Richtungsabhängige Effekte
  const sideZone =
    directional &&
    (dir === "left" || dir === "right");

  const targetDissolve = sideZone
    ? 0.75 + 0.25 * z.intensity
    : 0;

  const targetGrow =
    directional && dir === "bottom"
      ? z.intensity
      : 0;

  const targetFall =
    directional && dir === "top"
      ? 1
      : 0;

  const targetLeftMurm =
    directional && dir === "left"
      ? 1
      : 0;

  const targetRight =
    directional && dir === "right"
      ? 1
      : 0;

  // Effekt-Glättung
  zoneDissolve = follow(
    zoneDissolve,
    targetDissolve,
    dt,
    SMOOTH_Y
  );

  zoneGrow = follow(
    zoneGrow,
    targetGrow,
    dt,
    0.6
  );

  zoneFall = follow(
    zoneFall,
    targetFall,
    dt,
    0.6
  );

  zoneLeftDash = follow(
    zoneLeftDash,
    z.leftDash,
    dt,
    0.35
  );

  zoneLeftMurm = follow(
    zoneLeftMurm,
    targetLeftMurm,
    dt,
    0.8
  );

  zoneRight = follow(
    zoneRight,
    targetRight,
    dt,
    0.8
  );

  // Tiefensteuerung
  frontDepth = follow(
    frontDepth,
    targetDepth,
    dt,
    DEPTH_SMOOTH * 0.65
  );

  middleDepth = follow(
    middleDepth,
    targetDepth,
    dt,
    DEPTH_SMOOTH * 1.15
  );

  backDepth = follow(
    backDepth,
    targetDepth,
    dt,
    DEPTH_SMOOTH * 1.65
  );

  // Parallax-Bewegung
  frontX = follow(
    frontX,
    targetX,
    dt,
    0.08
  );

  middleX = follow(
    middleX,
    frontX,
    dt,
    0.34
  );

  backX = follow(
    backX,
    middleX,
    dt,
    0.56
  );

  // Rotation
  ringTime += dt * RING_SPEED;

  spin +=
    dt *
    RING_SPEED *
    (0.1 + smoothX * 0.5) *
    SPIN_SPEED;
}


// =====================================================
// REACTIVE POSTER VISUAL
// =====================================================

function drawReactivePoster() {

  push();

  translate(width / 2, height / 2);

  // Tracking-gesteuerte Position
  const moveX = smoothX * width * 0.25;
  const moveY = smoothY * height * 0.15;

  translate(moveX, moveY);

  // Dynamische Grösse
  const baseSize = poster.vw * 12;

  const growEffect = zoneGrow * poster.vw * 20;

  const size = baseSize + growEffect;

  // Tiefenabhängige Darstellung
  const frontSize = size * (0.8 + frontDepth * 0.4);
  const middleSize = size * (0.65 + middleDepth * 0.3);
  const backSize = size * (0.5 + backDepth * 0.2);

  // Hintergrund-Ringe
  noFill();
  stroke(255, 100);
  strokeWeight(1);

  push();
  rotate(spin);

  ellipse(0, 0, backSize * 3, backSize * 3);
  ellipse(0, 0, middleSize * 2.5, middleSize * 2.5);
  ellipse(0, 0, frontSize * 2, frontSize * 2);

  pop();

  // Vordergrund
  noStroke();

  fill(255, 255 * (1 - zoneDissolve));

  ellipse(
    0,
    0,
    frontSize,
    frontSize
  );

  // Linker Effekt
  if (zoneLeftMurm > 0.01) {

    fill(255, 180 * zoneLeftMurm);

    ellipse(
      -frontSize,
      0,
      frontSize * 0.5,
      frontSize * 0.5
    );
  }

  // Rechter Effekt
  if (zoneRight > 0.01) {

    fill(255, 180 * zoneRight);

    ellipse(
      frontSize,
      0,
      frontSize * 0.5,
      frontSize * 0.5
    );
  }

  // Fall-Effekt
  if (zoneFall > 0.01) {

    stroke(255, 180 * zoneFall);
    strokeWeight(2);

    line(
      0,
      0,
      0,
      height * 0.4 * zoneFall
    );
  }

  // Dash-Effekt
  if (zoneLeftDash > 0.01) {

    stroke(255, 200 * zoneLeftDash);
    strokeWeight(2);

    line(
      -width * 0.4,
      0,
      -frontSize,
      0
    );
  }

  pop();
}


// =====================================================
// TRACKING HELPER FUNCTIONS
// =====================================================

// Deadzone
function dead(value, threshold) {

  if (Math.abs(value) < threshold) {
    return 0;
  }

  return value;
}


// Smooth following
function follow(current, target, dt, amount) {

  const interpolation = 1 - Math.exp(
    -amount * 60 * dt
  );

  return lerp(
    current,
    target,
    interpolation
  );
}


// =====================================================
// TRACKING ZONE DETECTION
// =====================================================

function evaluatePointerZone(x, y) {

  const nx = x / width;
  const ny = y / height;

  const margin = 0.25;

  let zone = "center";
  let direction = "center";

  let intensity = 0;
  let depth = 0.5;
  let leftDash = 0;

  // Links
  if (nx < margin) {

    zone = "directional";
    direction = "left";

    intensity = constrain(
      (margin - nx) / margin,
      0,
      1
    );

    depth = intensity;
    leftDash = intensity;
  }

  // Rechts
  else if (nx > 1 - margin) {

    zone = "directional";
    direction = "right";

    intensity = constrain(
      (nx - (1 - margin)) / margin,
      0,
      1
    );

    depth = intensity;
  }

  // Oben
  if (ny < margin) {

    zone = "directional";
    direction = "top";

    intensity = constrain(
      (margin - ny) / margin,
      0,
      1
    );

    depth = intensity;
  }

  // Unten
  else if (ny > 1 - margin) {

    zone = "directional";
    direction = "bottom";

    intensity = constrain(
      (ny - (1 - margin)) / margin,
      0,
      1
    );

    depth = intensity;
  }

  return {
    zone,
    direction,
    intensity,
    depth,
    leftDash
  };
}
