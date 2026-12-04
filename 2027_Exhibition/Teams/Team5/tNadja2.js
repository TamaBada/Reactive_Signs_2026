// Reactive Signs 2026
// Nadja Kovacs Kovacs / Tamara Bader / Emma Zhang
// Verfügbar aus der Poster-Library:
//   poster.position.x / .y   getrackte Position (Maus als Fallback), in Pixeln
//   poster.posNormal.x / .y  dasselbe, normalisiert 0..1
//   poster.vw / poster.vh    1% der Viewport-Breite / -Höhe
//   (Optional: poster.positions / poster.points für Multi-Tracking)

let particles = [];
let LINK_DIST = 135; // Reichweite für Verbindungen

// Multi-Tracking & Autonomie-Zustand
let prevPoints = [];
let idleTimer = 0;
const IDLE_THRESHOLD = 90; // ca. 1.5 Sekunden bei 60fps bis zum autonomen Modus

// Imaginäre Lichtquelle oben links (normalisierter Richtungsvektor)
let lightDir;

function setup() {
  createPosterCanvas();

  // Lichtvektor von oben links (-1, -1) normalisieren
  lightDir = createVector(-1, -1).normalize();

  // Initiale Partikel mit Tiefenebene (z) und optionalem Mond erzeugen
  for (let i = 0; i < 95; i++) {
    particles.push(spawn(random(width), random(height)));
  }
}

function draw() {
  // Tiefschwarzer Hintergrund mit leichter Tiefenwirkung
  background(10);

  // 1. Kamera-Punkte auslesen (unterstützt Multi-Tracking falls von der Library geliefert, sonst Einzelpunkt)
  let rawPoints = getTrackedPoints();
  let activeMovers = [];

  // Prüfen, welche Punkte sich tatsächlich bewegen
  for (let i = 0; i < rawPoints.length; i++) {
    let pt = rawPoints[i];
    let prev = prevPoints[i] || pt;
    let speed = dist(pt.x, pt.y, prev.x, prev.y);

    // Schwelle > 2.5px filtert Kamera-Rauschen heraus
    if (speed > 2.5) {
      activeMovers.push({ x: pt.x, y: pt.y, speed: speed });
    }
  }
  prevPoints = rawPoints.map(p => ({ x: p.x, y: p.y }));

  // 2. Autonomer Modus vs. Interaktives Spiel
  let isAutonomous = false;
  if (activeMovers.length > 0) {
    idleTimer = 0;
  } else {
    idleTimer++;
    if (idleTimer > IDLE_THRESHOLD) {
      isAutonomous = true;
    }
  }

  // Sanfte, organische Strömung für den autonomen Zustand (Perlin Noise)
  let time = frameCount * 0.004;

  // Partikel nach Tiefe (z) sortieren, damit vordere Kugeln hintere korrekt überdecken
  particles.sort((a, b) => a.z - b.z);

  // 3. Partikel aktualisieren
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];

    // Tiefenabhängiger Geschwindigkeitsfaktor (Parallaxe: ferne Kugeln bewegen sich langsamer)
    let depthFactor = map(p.z, 0.2, 1.0, 0.35, 1.0);

    // Dämpfung für sanfte, harmonische Physik
    p.vx *= 0.96;
    p.vy *= 0.96;

    if (isAutonomous) {
      // Autonome, ruhige Wellenbewegung im Raum
      let angle = noise(p.x * 0.0025, p.y * 0.0025, time + p.z) * TWO_PI * 2;
      p.vx += cos(angle) * 0.035 * depthFactor;
      p.vy += sin(angle) * 0.035 * depthFactor;
    } else {
      // Interaktive Anziehung auf ALLE aktiv bewegten Kamera-Punkte unabhängig
      p.vx += p.baseVx * 0.04 * depthFactor;
      p.vy += p.baseVy * 0.04 * depthFactor;

      for (let m of activeMovers) {
        let d = dist(p.x, p.y, m.x, m.y);
        let influenceRadius = 260 * depthFactor;

        if (d < influenceRadius && d > 1) {
          // Sanfte harmonische Anziehung + leichte Umlaufbahn-Tendenz (Coriolis-ähnlich)
          let force = map(d, 0, influenceRadius, 0.018, 0) * depthFactor;
          let dx = (m.x - p.x) / d;
          let dy = (m.y - p.y) / d;

          // Anziehung zum Bewegungspunkt
          p.vx += dx * force * 18;
          p.vy += dy * force * 18;

          // Sanfte tangentiale Komponente für ein harmonisches Musterspiel
          p.vx += -dy * force * 5;
          p.vy += dx * force * 5;

          // Interaktions-Intensität für hellere Verbindungslinien merken
          p.interaction = max(p.interaction, map(d, 0, influenceRadius, 1.0, 0.0));
        }
      }
    }

    // Interaktionswert langsam abklingen lassen
    p.interaction *= 0.92;

    // Position aktualisieren
    p.x += p.vx;
    p.y += p.vy;
    p.life--;

    // Mond-Umlaufbahn berechnen (Kepler-ähnlich: näher = schneller)
    if (p.hasMoon) {
      p.moonAngle += p.moonSpeed;
      p.moonX = p.x + cos(p.moonAngle) * p.moonOrbit;
      p.moonY = p.y + sin(p.moonAngle) * p.moonOrbit;
    }

    // Eingraviertes X über 3 Sekunden (180 Frames bei 60fps) ausblenden
    if (p.xTimer > 0) {
      p.xTimer--;
    }

    // Sanftes Wrapping oder Recycling an den Rändern
    if (p.life <= 0 || p.x < -50 || p.x > width + 50 || p.y < -50 || p.y > height + 50) {
      Object.assign(p, spawn(random(width), random(height)));
    }
  }

  // 4. Mond-Kollisionen / Überlappungen prüfen
  checkMoonOverlaps();

  // 5. Verbindungslinien zeichnen (vor den Kugeln, damit Kugeln plastisch darüber liegen)
  drawConnections();

  // 6. Kugeln, Licht/Schatten, Monde und eingravierte X zeichnen
  for (let p of particles) {
    drawSphereSystem(p);
  }

  // 7. Neue Partikel an den aktiv bewegten Kamera-Punkten erzeugen
  if (!isAutonomous) {
    for (let m of activeMovers) {
      if (random() < 0.45) { // Kontrollierte Erzeugungsrate für Harmonie
        particles.push(spawn(m.x + random(-25, 25), m.y + random(-25, 25)));
        if (particles.length > 150) {
          particles.shift();
        }
      }
    }
  }
}

// Prüft, ob sich zwei Monde verschiedener Kugeln überlappen
function checkMoonOverlaps() {
  for (let i = 0; i < particles.length; i++) {
    let p1 = particles[i];
    if (!p1.hasMoon) continue;

    for (let j = i + 1; j < particles.length; j++) {
      let p2 = particles[j];
      if (!p2.hasMoon) continue;

      let dMoons = dist(p1.moonX, p1.moonY, p2.moonX, p2.moonY);
      let minDist = (p1.moonSize + p2.moonSize) * 0.55;

      // Wenn sich die beiden Monde überlappen -> X in beiden Zentren aktivieren (3 Sekunden = 180 Frames)
      if (dMoons < minDist) {
        p1.xTimer = 180;
        p2.xTimer = 180;
      }
    }
  }
}

// Zeichnet die Verbindungslinien mit Tiefenwirkung und Interaktions-Verstärkung
function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    let p = particles[i];
    for (let j = i + 1; j < particles.length; j++) {
      let q = particles[j];

      // Nur Partikel in ähnlicher Tiefenebene verbinden verstärkt den 3D-Raumeindruck
      if (abs(p.z - q.z) > 0.35) continue;

      let dq = dist(p.x, p.y, q.x, q.y);
      let avgZ = (p.z + q.z) * 0.5;
      let maxDist = LINK_DIST * map(avgZ, 0.2, 1.0, 0.65, 1.15);

      if (dq < maxDist) {
        let distFade = map(dq, 0, maxDist, 1, 0);
        let interStrength = max(p.interaction, q.interaction);

        // Hintergrundlinien sind dezent & tiefengestaffelt; bei Interaktion deutlich stärker
        let baseAlpha = map(avgZ, 0.2, 1.0, 12, 38) * distFade;
        let activeAlpha = interStrength * 140 * distFade;
        let finalAlpha = constrain(baseAlpha + activeAlpha, 0, 200);

        let weight = map(avgZ, 0.2, 1.0, 0.5, 1.2) + interStrength * 1.1;

        strokeWeight(weight);
        stroke(235, 240, 255, finalAlpha);
        line(p.x, p.y, q.x, q.y);
      }
    }
  }
}

// Zeichnet eine 3D-Kugel mit Licht von oben links, Schatten, eingraviertem X und Mond
function drawSphereSystem(p) {
  let pulse = 1 + sin(frameCount * 0.04 + p.offset) * 0.08;
  let radius = p.size * p.z * pulse;
  let alpha = min(map(p.life, 0, 120, 0, 255), 255) * map(p.z, 0.2, 1.0, 0.45, 1.0);

  // --- 1. HAUPTKUGEL (3D-Shading mit Licht von oben links) ---
  draw3DSphere(p.x, p.y, radius, p.baseBrightness, p.z, alpha);

  // --- 2. EINGRAVIERTES X (falls aktiv, verblasst über 3 Sekunden) ---
  if (p.xTimer > 0) {
    let xAlpha = map(p.xTimer, 0, 180, 0, 220) * (alpha / 255);
    let xSize = radius * 0.42;

    push();
    translate(p.x, p.y);
    // Gravur-Effekt: dunkle Kerbe + feine helle Lichtkante unten rechts
    strokeCap(ROUND);
    strokeWeight(max(1.2, radius * 0.11));

    // Helle Lichtkante der Gravur (unten rechts fängt das Licht von oben links)
    stroke(255, xAlpha * 0.65);
    line(-xSize + 0.8, -xSize + 0.8, xSize + 0.8, xSize + 0.8);
    line(xSize + 0.8, -xSize + 0.8, -xSize + 0.8, xSize + 0.8);

    // Dunkle Vertiefung der Gravur
    stroke(15, xAlpha);
    line(-xSize, -xSize, xSize, xSize);
    line(xSize, -xSize, -xSize, xSize);
    pop();
  }

  // --- 3. MOND (falls vorhanden) ---
  if (p.hasMoon) {
    // Subtile Umlaufbahn-Andeutung bei Interaktion
    if (p.interaction > 0.15) {
      noFill();
      stroke(255, p.interaction * 25 * p.z);
      strokeWeight(0.6);
      circle(p.x, p.y, p.moonOrbit * 2);
    }

    // Dezenter Schlagschatten des Mondes, falls er vor der Hauptkugel vorbeizieht
    let dToCenter = dist(p.moonX, p.moonY, p.x, p.y);
    if (dToCenter < radius) {
      noStroke();
      fill(0, 70 * (alpha / 255));
      circle(p.moonX - lightDir.x * 2, p.moonY - lightDir.y * 2, p.moonSize * p.z);
    }

    // Der Mond selbst als kleine 3D-Kugel
    draw3DSphere(p.moonX, p.moonY, p.moonSize * p.z, p.baseBrightness * 0.95, p.z, alpha);
  }
}

// Rendert eine realistisch schattierte Kugel (Lichtquelle oben links)
function draw3DSphere(x, y, r, brightness, z, alpha) {
  push();
  noStroke();

  // Weicher Umgebungsschatten unten rechts (entgegen dem Licht)
  fill(0, alpha * 0.35);
  circle(x - lightDir.x * r * 0.22, y - lightDir.y * r * 0.22, r * 1.05);

  // Schattenseite der Kugel (Basiskörper)
  let darkTone = brightness * 0.28 * map(z, 0.2, 1.0, 0.6, 1.0);
  fill(darkTone, alpha);
  circle(x, y, r);

  // Mittlere Lichtzone (verschoben Richtung oben links)
  let midTone = brightness * 0.65 * map(z, 0.2, 1.0, 0.7, 1.0);
  fill(midTone, alpha * 0.9);
  circle(x + lightDir.x * r * 0.14, y + lightDir.y * r * 0.14, r * 0.82);

  // Heller Diffus-Bereich oben links
  let lightTone = min(255, brightness * 1.05);
  fill(lightTone, alpha * 0.85);
  circle(x + lightDir.x * r * 0.24, y + lightDir.y * r * 0.24, r * 0.52);

  // Glanzpunkt (Specular Highlight oben links)
  fill(255, alpha * 0.75 * z);
  circle(x + lightDir.x * r * 0.3, y + lightDir.y * r * 0.3, r * 0.2);

  pop();
}

// Liest einen oder mehrere Tracking-Punkte aus der Poster-Library aus
function getTrackedPoints() {
  // Falls die Poster-Library ein Array von Punkten bereitstellt (z.B. poster.positions oder poster.points)
  if (typeof poster !== 'undefined') {
    if (Array.isArray(poster.positions) && poster.positions.length > 0) {
      return poster.positions;
    }
    if (Array.isArray(poster.points) && poster.points.length > 0) {
      return poster.points;
    }
    if (poster.position) {
      return [{ x: poster.position.x, y: poster.position.y }];
    }
  }
  return [{ x: mouseX, y: mouseY }];
}

// Hilfsfunktion zum Erstellen eines 3D-Partikels
function spawn(x, y) {
  let size = random(6, 22);
  let z = random(0.25, 1.0); // Tiefenebene: 0.25 = weit hinten, 1.0 = ganz vorne
  let isLarge = size > 16.5; // Nur die größten Kugeln erhalten einen Mond

  return {
    x: x,
    y: y,
    z: z,
    baseVx: random(-0.4, 0.4),
    baseVy: random(-0.4, 0.4),
    vx: random(-0.4, 0.4),
    vy: random(-0.4, 0.4),
    size: size,
    baseBrightness: random(130, 245),
    offset: random(TWO_PI),
    life: random(300, 650),
    interaction: 0,

    // Mond-Eigenschaften für die größten Kugeln
    hasMoon: isLarge,
    moonOrbit: size * random(0.95, 1.35) * z,
    moonAngle: random(TWO_PI),
    moonSpeed: random(0.018, 0.032) * (random() < 0.5 ? 1 : -1),
    moonSize: size * random(0.24, 0.34),
    moonX: x,
    moonY: y,

    // Timer für das eingravierte X (180 Frames = 3 Sekunden)
    xTimer: 0
  };
}