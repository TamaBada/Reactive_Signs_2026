let particles = [];
let posterW, posterH, posterX, posterY;

function setup() {
  createCanvas(windowWidth, windowHeight);
  calculatePosterBounds();
  textFont('Helvetica, Arial, sans-serif');
  
  for (let i = 0; i < 90; i++) {
    particles.push(spawn(random(posterW), random(posterH)));
  }
}

function calculatePosterBounds() {
  // Klassisches Schweizer Plakat-Seitenverhältnis (ca. 1 : 1.414 / DIN-Weltformat)
  posterH = height * 0.9;
  posterW = posterH / 1.414;
  if (posterW > width * 0.9) {
    posterW = width * 0.9;
    posterH = posterW * 1.414;
  }
  posterX = (width - posterW) / 2;
  posterY = (height - posterH) / 2;
}

function draw() {
  background(18); // Dunkler Ausstellungsraum (Museum für Gestaltung)

  // Mausposition relativ zum Plakat normalisieren (0.0 bis 1.0)
  let relMouseX = constrain(mouseX - posterX, 0, posterW);
  let relMouseY = constrain(mouseY - posterY, 0, posterH);
  let normX = relMouseX / posterW;
  let normY = relMouseY / posterH;

  // Plakat-Hintergrund zeichnen
  push();
  translate(posterX, posterY);
  
  // Clipping-Maske, damit alles strikt im Plakat-Rahmen bleibt
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(0, 0, posterW, posterH);
  drawingContext.clip();

  fill(8); // Tiefschwarzes Plakat
  noStroke();
  rect(0, 0, posterW, posterH);

  // --- REACTIVE LOGIC: "I CONTAIN MULTITUDES" ---
  // Y-Achse: Oben = Viele Stimmen/Expansion (200), Unten = Reduktion auf das Wesentliche (35)
  let targetParticleCount = int(map(normY, 0, 1, 180, 35));
  
  // X-Achse: Abstand zur Mitte bestimmt die Anzahl der "Spiegelungen" (1x bis 4x)
  let xDistFromCenter = abs(normX - 0.5) * 2; // 0 (Mitte) bis 1 (Rand)
  let mirrorCopies = int(map(xDistFromCenter, 0, 1, 1, 4)); 
  let dynamicLinkDist = map(xDistFromCenter, 0, 1, 70, 180);
  let dynamicMouseRadius = map(xDistFromCenter, 0, 1, 120, 320);

  // Partikelanzahl dynamisch anpassen
  while (particles.length < targetParticleCount) {
    particles.push(spawn(relMouseX + random(-30, 30), relMouseY + random(-30, 30)));
  }
  while (particles.length > targetParticleCount) {
    particles.shift();
  }

  let depthFactor = map(normY, 0, 1, 1.5, 0.6);

  // Partikel-Physik berechnen
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vx * depthFactor;
    p.y += p.vy * depthFactor;
    p.life--;

    let d = dist(p.x, p.y, relMouseX, relMouseY);
    let targetDist = map(normY, 0, 1, 110, 12);

    if (d < dynamicMouseRadius) {
      let diff = d - targetDist;
      let angle = atan2(relMouseY - p.y, relMouseX - p.x);
      p.vx += cos(angle) * diff * 0.00025;
      p.vy += sin(angle) * diff * 0.00025;
    }

    p.vx *= 0.93;
    p.vy *= 0.93;

    if (p.life <= 0 || p.x < -40 || p.x > posterW + 40 || p.y < -40 || p.y > posterH + 40) {
      Object.assign(p, spawn(random(posterW), random(posterH)));
    }
  }

  // --- SPIEGELRAUM-RENDERING (Room of Mirrors) ---
  // Zeichnet das Netzwerk und zusätzlich gespiegelte Reflexionen je nach Betrachterwinkel
  for (let m = 0; m < mirrorCopies; m++) {
    push();
    if (m === 1) {
      // Horizontale Spiegelung (Linker/Rechter Spiegel)
      translate(posterW, 0);
      scale(-1, 1);
    } else if (m === 2) {
      // Vertikale Spiegelung
      translate(0, posterH);
      scale(1, -1);
    } else if (m === 3) {
      // Diagonale Spiegelung (Tiefe im Spiegelraum)
      translate(posterW, posterH);
      scale(-1, -1);
    }

    // Je weiter man nach außen tritt, desto sichtbarer werden die Spiegelbilder
    let reflectionAlphaFactor = (m === 0) ? 1.0 : map(xDistFromCenter, 0.2, 1, 0.05, 0.45);
    renderNetwork(relMouseX, relMouseY, dynamicLinkDist, dynamicMouseRadius, depthFactor, reflectionAlphaFactor);
    pop();
  }

  // --- PLAKAT-TYPOGRAFIE (Bold, Poster-like Impact) ---
  renderPosterTypography(normX, normY, xDistFromCenter);

  drawingContext.restore();

  // Feiner Rahmen für das Plakat
  noFill();
  stroke(255, 40);
  strokeWeight(1);
  rect(0, 0, posterW, posterH);
  pop();
}

function renderNetwork(mx, my, linkDist, mouseRadius, depthFactor, alphaMult) {
  // Verbindungslinien
  for (let i = 0; i < particles.length; i++) {
    let p = particles[i];
    for (let j = i + 1; j < particles.length; j++) {
      let q = particles[j];
      let dq = dist(p.x, p.y, q.x, q.y);

      if (dq < linkDist) {
        let midX = (p.x + q.x) / 2;
        let midY = (p.y + q.y) / 2;
        let mouseDist = dist(midX, midY, mx, my);

        let baseAlpha = map(dq, 0, linkDist, 30, 2);
        let mouseBoost = (mouseDist < mouseRadius) ? map(mouseDist, 0, mouseRadius, 90, 0) : 0;
        let weight = (mouseDist < mouseRadius) ? map(mouseDist, 0, mouseRadius, 1.6, 0.5) : 0.5;

        strokeWeight(weight);
        stroke(255, (baseAlpha + mouseBoost) * alphaMult);
        line(p.x, p.y, q.x, q.y);
      }
    }
  }

  // Partikelpunkte
  noStroke();
  for (let p of particles) {
    let d = dist(p.x, p.y, mx, my);
    let glimmer = constrain(p.baseBrightness + sin(frameCount * 0.08 + p.offset) * 35, 160, 255);
    let boost = (d < mouseRadius) ? map(d, 0, mouseRadius, 60, 0) : 0;
    let alpha = min(map(p.life, 0, 150, 0, 255), 255) * alphaMult;

    fill(min(glimmer + boost, 255), alpha);
    let currentSize = p.size * depthFactor;
    circle(p.x, p.y, currentSize);
  }
}

function renderPosterTypography(normX, normY, xDist) {
  let margin = posterW * 0.06;
  let titleSize = posterW * 0.088;
  
  textStyle(BOLD);
  textSize(titleSize);
  textAlign(LEFT, TOP);

  // Widerspruch & Vervielfachung der Schrift (Contradiction & Multitudes)
  let spread = map(xDist, 0, 1, 0, posterW * 0.045);
  let echoCount = int(map(normY, 0, 1, 4, 1)); // Oben mehrfache Stimmen, unten eine klare Stimme

  for (let e = echoCount - 1; e >= 0; e--) {
    let offsetX = (normX - 0.5) * e * spread * 2.5;
    let offsetY = e * (titleSize * 0.14);
    let alpha = (e === 0) ? 255 : map(e, 1, echoCount, 90, 20);

    fill(255, alpha);
    text("I CONTAIN", margin + offsetX, margin + offsetY);
    text("MULTITUDES", margin - offsetX, margin + titleSize * 0.95 + offsetY);
  }

  // Subtile Metadaten am unteren Plakatrand (Ausstellungskontext)
  textStyle(NORMAL);
  textSize(posterW * 0.022);
  fill(255, 170);
  textAlign(LEFT, BOTTOM);
  text("AFTER WALT WHITMAN (1855)", margin, posterH - margin);
  
  textAlign(RIGHT, BOTTOM);
  text("REACTIVE SIGNS — ZÜRICH", posterW - margin, posterH - margin);
}

function spawn(x, y) {
  return {
    x: x,
    y: y,
    vx: random(-0.35, 0.35),
    vy: random(-0.35, 0.35),
    size: random(3, 8),
    baseBrightness: random(180, 255),
    offset: random(100),
    life: random(160, 280)
  };
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  calculatePosterBounds();
}