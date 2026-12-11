// Reactive Signs 2026 — Kompassnadeln, die um ihren EIGENEN Mittelpunkt rotieren

let needleCircles = [];

function setup() {
  createPosterCanvas();
  pixelDensity(1);
  angleMode(RADIANS);
  strokeCap(SQUARE);

  // Relative Konfigurationen: x/y/r als Anteil von vw bzw. vh
  // (Basis war 480 x 1200)
  let circleConfigs = [
    // Großer Hauptkreis (zentral)
    { nx: 0.50, ny: 0.50, nr: 0.42, count: 540, lineLen: 180 },

    // Mittlere Kreise
    { nx: 0.25, ny: 0.375, nr: 0.29, count: 360, lineLen: 130 },
    { nx: 0.75, ny: 0.40,  nr: 0.27, count: 330, lineLen: 120 },
    { nx: 0.375, ny: 0.65, nr: 0.31, count: 390, lineLen: 140 },
    { nx: 0.79, ny: 0.625, nr: 0.28, count: 345, lineLen: 125 },

    // Kleinere Kreise
    { nx: 0.167, ny: 0.567, nr: 0.19, count: 210, lineLen: 85 },
    { nx: 0.833, ny: 0.75,  nr: 0.20, count: 225, lineLen: 90 },
    { nx: 0.3125, ny: 0.792, nr: 0.21, count: 240, lineLen: 95 },
    { nx: 0.6875, ny: 0.817, nr: 0.18, count: 195, lineLen: 80 },

    // Oben
    { nx: 0.417, ny: 0.208, nr: 0.23, count: 270, lineLen: 105 },
    { nx: 0.708, ny: 0.233, nr: 0.22, count: 255, lineLen: 100 },

    // Unten (Anschnitt)
    { nx: 0.208, ny: 0.917, nr: 0.25, count: 300, lineLen: 115 },
    { nx: 0.625, ny: 0.933, nr: 0.23, count: 270, lineLen: 105 },

    // Seitliche Überlappungen
    { nx: 0.0625, ny: 0.458, nr: 0.21, count: 240, lineLen: 95 },
    { nx: 0.9375, ny: 0.483, nr: 0.20, count: 225, lineLen: 90 },

    // Kleine Akzente
    { nx: 0.542, ny: 0.317, nr: 0.125, count: 150, lineLen: 55 },
    { nx: 0.25,  ny: 0.733, nr: 0.146, count: 165, lineLen: 65 },
  ];

  // Basis-Breite/Höhe: Referenz war 480 x 1200
  let baseW = 480;
  let baseH = 1200;
  // Skalierungsfaktor, damit das Muster in die Poster-Fläche passt
  let scaleX = (poster.vw * 100) / baseW;
  let scaleY = (poster.vh * 100) / baseH;

  for (let cfg of circleConfigs) {
    let cx = cfg.nx * poster.vw * 100;
    let cy = cfg.ny * poster.vh * 100;
    let r  = cfg.nr * baseW * scaleX;
    needleCircles.push(
      new NeedleCircle(cx, cy, r, cfg.count, cfg.lineLen * scaleX)
    );
  }
}

function draw() {
  background(0); // schwarzer Hintergrund
  stroke(255);   // weiße Linien
  strokeWeight(0.5);

  let mx = poster.position.x;
  let my = poster.position.y;

  for (let nc of needleCircles) {
    nc.update(mx, my);
    nc.display();
  }
}

class NeedleCircle {
  constructor(cx, cy, radius, count, lineLen) {
    this.cx = cx;
    this.cy = cy;
    this.radius = radius;
    this.count = count;
    this.lineLen = lineLen;

    this.pivotAngles = [];
    this.pivotPositions = [];
    this.baseAngles = [];
    this.currentAngles = [];
    this.lengthVariation = [];

    for (let i = 0; i < count; i++) {
      let angle = TWO_PI * i / count;
      this.pivotAngles.push(angle);

      this.pivotPositions.push({
        x: cx + cos(angle) * radius,
        y: cy + sin(angle) * radius
      });

      this.baseAngles.push(angle);
      this.currentAngles.push(angle);

      this.lengthVariation.push(random(0.7, 1.3));
    }
  }

  update(mx, my) {
    for (let i = 0; i < this.count; i++) {
      let px = this.pivotPositions[i].x;
      let py = this.pivotPositions[i].y;

      let dx = mx - px;
      let dy = my - py;
      let targetAngle = atan2(dy, dx);
      let mouseDist = dist(mx, my, px, py);

      // Referenzdistanz relativ zur Canvas-Breite
      let refDist = poster.vw * 100 * 1.25;

      let influence = constrain(
        map(mouseDist, 0, refDist, 1.0, 0.1),
        0.1,
        1.0
      );

      let personality =
        0.3 + 0.7 * (this.lengthVariation[i] - 0.7) / 0.6;

      let blendFactor = influence * personality * 0.9;

      let diff = targetAngle - this.baseAngles[i];
      while (diff > PI) diff -= TWO_PI;
      while (diff < -PI) diff += TWO_PI;

      let target = this.baseAngles[i] + diff * blendFactor;

      this.currentAngles[i] = lerp(this.currentAngles[i], target, 0.15);
    }
  }

  display() {
    for (let i = 0; i < this.count; i++) {
      let angle = this.currentAngles[i];
      let len = this.lineLen * this.lengthVariation[i];

      let px = this.pivotPositions[i].x;
      let py = this.pivotPositions[i].y;

      let halfLen = len * 0.5;

      let x1 = px - cos(angle) * halfLen;
      let y1 = py - sin(angle) * halfLen;
      let x2 = px + cos(angle) * halfLen;
      let y2 = py + sin(angle) * halfLen;

      line(x1, y1, x2, y2);
    }
  }
}