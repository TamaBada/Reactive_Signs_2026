let needleCircles = [];

function setup() {
  createPosterCanvas();

  angleMode(RADIANS);
  strokeCap(SQUARE);

  let circleConfigs = [
    // Bestehende Kreise
    { x: 345, y: 135, r: 145, count: 300, lineLen: 150 },
    { x: 130, y: 399, r: 140, count: 280, lineLen: 130 },
    { x: 121, y: 593, r: 130, count: 260, lineLen: 120 },
    { x: 140, y: 160, r: 150, count: 300, lineLen: 140 },
    { x: 354, y: 318, r: 135, count: 270, lineLen: 125 },
    { x: 283, y: 1116, r: 90, count: 160, lineLen: 85 },
    { x: 88, y: 981, r: 95, count: 170, lineLen: 90 },
    { x: 223, y: 952, r: 100, count: 180, lineLen: 95 },

    { x: 387, y: 873, r: 100, count: 190, lineLen: 105, randomPivot: true },
    { x: 60, y: 60, r: 65, count: 130, lineLen: 65, randomPivot: true },

    { x: 217, y: 736, r: 120, count: 240, lineLen: 115 },
    { x: 93, y: 838, r: 100, count: 180, lineLen: 95 },
    { x: 392, y: 1015, r: 95, count: 170, lineLen: 90 },
    { x: 231, y: 511, r: 60, count: 110, lineLen: 55 },
    { x: 378, y: 658, r: 110, count: 220, lineLen: 105 },

    { x: 364, y: 493, r: 125, count: 210, lineLen: 100 },

    { x: 267, y: 847, r: 42, count: 85, lineLen: 45 },
    { x: 51, y: 712, r: 55, count: 105, lineLen: 55 },
    { x: 288, y: 1025, r: 32, count: 70, lineLen: 38 },

    // Ein Halbkreis pro Seite; Mittelpunkt liegt exakt auf dem Rand.
    // Die Bögen zeigen jeweils nach innen. Positionen und Größen variieren.
    {
      x: 0,
      y: 285,
      r: 110,
      count: 200,
      lineLen: 110,
      startAngle: -HALF_PI,
      endAngle: HALF_PI,
      edgeSemicircle: true
    },
    {
      x: 480,
      y: 805,
      r: 125,
      count: 200,
      lineLen: 125,
      startAngle: HALF_PI,
      endAngle: HALF_PI + PI,
      edgeSemicircle: true
    },
    {
      x: 325,
      y: 0,
      r: 95,
      count: 180,
      lineLen: 95,
      startAngle: 0,
      endAngle: PI,
      edgeSemicircle: true
    },
    {
      x: 155,
      y: 1200,
      r: 115,
      count: 200,
      lineLen: 115,
      startAngle: PI,
      endAngle: TWO_PI,
      edgeSemicircle: true
    }
  ];

  for (let cfg of circleConfigs) {
    needleCircles.push(
      new NeedleCircle(
        cfg.x,
        cfg.y,
        cfg.r,
        cfg.count,
        cfg.lineLen,
        cfg.randomPivot || false,
        cfg.startAngle,
        cfg.endAngle,
        cfg.edgeSemicircle || false
      )
    );
  }
}

function draw() {
  background(0);

  push();

  // 180° Drehung und zusätzliche horizontale Spiegelung
  translate(0, height);
  scale(1, -1);

  stroke(255);
  strokeWeight(0.5);
  noFill();

  // Kamera-Tracking-Koordinaten
  const mx = poster.position.x;
  const my = poster.position.y;

  for (let nc of needleCircles) {
    nc.update(mx, my);
    nc.display();
  }

  pop();
}

class NeedleCircle {
  constructor(
    cx,
    cy,
    radius,
    count,
    lineLen,
    randomPivot,
    startAngle,
    endAngle,
    edgeSemicircle
  ) {
    this.radius = radius;

    // Normale Kreise dürfen höchstens 7 % ihres Radius
    // über die Seitenränder hinausragen.
    if (!edgeSemicircle) {
      const maxOvershoot = radius * 0.07;

      cx = constrain(
        cx,
        radius - maxOvershoot,
        width - radius + maxOvershoot
      );

      cy = constrain(
        cy,
        radius - maxOvershoot,
        height - radius + maxOvershoot
      );
    }

    this.cx = cx;
    this.cy = cy;
    this.count = count;
    this.lineLen = lineLen;
    this.randomPivot = randomPivot;

    this.startAngle = startAngle;
    this.endAngle = endAngle;

    this.pivotAngles = [];
    this.pivotPositions = [];
    this.baseAngles = [];
    this.currentAngles = [];
    this.lengthVariation = [];
    this.pivotOffsets = [];
    this.depthFactors = [];

    for (let i = 0; i < count; i++) {
      let angle;

      if (
        startAngle !== undefined &&
        endAngle !== undefined
      ) {
        angle =
          startAngle +
          (endAngle - startAngle) * i / (count - 1);
      } else {
        angle = TWO_PI * i / count;
      }

      this.pivotAngles.push(angle);

      this.pivotPositions.push({
        x: cx + cos(angle) * radius,
        y: cy + sin(angle) * radius
      });

      this.baseAngles.push(angle);
      this.currentAngles.push(angle);

      this.lengthVariation.push(random(0.7, 1.3));

      this.pivotOffsets.push(
        randomPivot ? random(0.2, 0.8) : 0.5
      );

      this.depthFactors.push(random(0.65, 1.35));
    }
  }

  update(mx, my) {
    let normalizedX = map(mx, 0, width, -1, 1);
    let normalizedY = map(my, 0, height, -1, 1);

    for (let i = 0; i < this.count; i++) {
      let px = this.pivotPositions[i].x;
      let py = this.pivotPositions[i].y;

      let dx = mx - px;
      let dy = my - py;

      let targetAngle = atan2(dy, dx);
      let mouseDist = dist(mx, my, px, py);

      let influence = constrain(
        map(mouseDist, 0, 600, 1.0, 0.1),
        0.1,
        1.0
      );

      let personality =
        0.3 +
        0.7 * (this.lengthVariation[i] - 0.7) / 0.6;

      let blendFactor = influence * personality * 0.9;

      let diff = targetAngle - this.baseAngles[i];

      while (diff > PI) diff -= TWO_PI;
      while (diff < -PI) diff += TWO_PI;

      let trackingAngle =
        this.baseAngles[i] + diff * blendFactor;

      let localX = (px - this.cx) / this.radius;
      let localY = (py - this.cy) / this.radius;

      let depth = this.depthFactors[i];

      let perspectiveX =
        normalizedX * localY * 0.28 * depth;

      let perspectiveY =
        normalizedY * localX * 0.28 * depth;

      let parallaxAngle =
        perspectiveX - perspectiveY;

      let spatialAngle =
        trackingAngle + parallaxAngle;

      let target =
        this.baseAngles[i] +
        (spatialAngle - this.baseAngles[i]);

      let angleDiff = target - this.currentAngles[i];

      while (angleDiff > PI) angleDiff -= TWO_PI;
      while (angleDiff < -PI) angleDiff += TWO_PI;

      this.currentAngles[i] += angleDiff * 0.055;
    }
  }

  display() {
    for (let i = 0; i < this.count; i++) {
      let angle = this.currentAngles[i];
      let len = this.lineLen * this.lengthVariation[i];

      let px = this.pivotPositions[i].x;
      let py = this.pivotPositions[i].y;

      let offset = this.pivotOffsets[i];

      let startDist = -offset * len;
      let endDist = (1 - offset) * len;

      let x1 = px + cos(angle) * startDist;
      let y1 = py + sin(angle) * startDist;

      let x2 = px + cos(angle) * endDist;
      let y2 = py + sin(angle) * endDist;

      line(x1, y1, x2, y2);
    }
  }
}
