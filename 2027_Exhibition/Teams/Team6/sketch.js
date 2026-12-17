
let needleCircles = [];

const IDLE_ROTATION_SPEED = 0.0008;
const INACTIVITY_DELAY = 50000;
const MOVEMENT_THRESHOLD = 3;

let lastMovementTime = 0;
let lastDetectedX = null;
let lastDetectedY = null;

const TRACKING_INVERT_X = false;
const TRACKING_INVERT_Y = false;

function setup() {

  createPosterCanvas();

  angleMode(RADIANS);
  strokeCap(SQUARE);

  let circleConfigs = [

    { x: 245, y: 465, r: 200, count: 420, lineLen: 180 },

    { x: 115, y: 445, r: 140, count: 280, lineLen: 130 },
    { x: 365, y: 475, r: 130, count: 260, lineLen: 120 },
    { x: 175, y: 785, r: 150, count: 300, lineLen: 140 },
    { x: 375, y: 755, r: 135, count: 270, lineLen: 125 },

    { x: 75, y: 675, r: 90, count: 160, lineLen: 85 },
    { x: 395, y: 895, r: 95, count: 170, lineLen: 90 },
    { x: 145, y: 955, r: 100, count: 180, lineLen: 95 },

    { x: 75, y: 0, r: 90, count: 170, lineLen: 95 },
    { x: 245, y: 0, r: 115, count: 210, lineLen: 110 },
    { x: 420, y: 0, r: 75, count: 140, lineLen: 80 },

    { x: 85, y: 1200, r: 105, count: 190, lineLen: 100 },
    { x: 270, y: 1200, r: 85, count: 160, lineLen: 90 },
    { x: 435, y: 1200, r: 115, count: 210, lineLen: 110 },

    { x: 0, y: 180, r: 115, count: 210, lineLen: 110 },
    { x: 0, y: 560, r: 80, count: 150, lineLen: 85 },
    { x: 0, y: 965, r: 105, count: 190, lineLen: 100 },

    { x: 480, y: 300, r: 90, count: 170, lineLen: 95 },
    { x: 480, y: 720, r: 115, count: 210, lineLen: 110 },
    { x: 480, y: 1080, r: 80, count: 150, lineLen: 85 },

    { x: 255, y: 375, r: 60, count: 110, lineLen: 55 },
    { x: 390, y: 1120, r: 55, count: 100, lineLen: 55 }
  ];

  let directions = circleConfigs.map(() => 1);

  directions.fill(
    -1,
    0,
    Math.floor(circleConfigs.length / 2)
  );

  for (let i = directions.length - 1; i > 0; i--) {

    let j = floor(random(i + 1));

    [directions[i], directions[j]] =
      [directions[j], directions[i]];
  }

  for (let i = 0; i < circleConfigs.length; i++) {

    let cfg = circleConfigs[i];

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
        directions[i]
      )
    );
  }

  lastMovementTime = millis();
}

function getTrackingPosition() {

  let x = poster.position.x;
  let y = poster.position.y;

  if (TRACKING_INVERT_X) {
    x = width - x;
  }

  if (TRACKING_INVERT_Y) {
    y = height - y;
  }

  return {
    x: x,
    y: y
  };
}

function draw() {

  background(0);

  push();

  // Bestehende Darstellungsspiegelung beibehalten
  translate(width, height);
  scale(-1, -1);

  stroke(255);
  strokeWeight(0.5);
  noFill();

  const tracking = getTrackingPosition();

  const mx = width - tracking.x;
  const my = height - tracking.y;

  const now = millis();


  if (
    Number.isFinite(tracking.x) &&
    Number.isFinite(tracking.y)
  ) {

    if (
      lastDetectedX === null ||
      lastDetectedY === null
    ) {

      lastDetectedX = tracking.x;
      lastDetectedY = tracking.y;

      lastMovementTime = now;
    }

    let movementDistance = dist(
      tracking.x,
      tracking.y,
      lastDetectedX,
      lastDetectedY
    );

    if (movementDistance > MOVEMENT_THRESHOLD) {

      lastMovementTime = now;

      lastDetectedX = tracking.x;
      lastDetectedY = tracking.y;
    }
  }


  let inactivityDuration =
    now - lastMovementTime;

  let idleMode =
    inactivityDuration >= INACTIVITY_DELAY;


  for (let nc of needleCircles) {

    if (idleMode) {

      nc.idleRotate();

    } else {

      nc.update(mx, my);
    }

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
    rotationDirection
  ) {

    this.cx = cx;
    this.cy = cy;
    this.radius = radius;
    this.count = count;
    this.lineLen = lineLen;
    this.randomPivot = randomPivot;

    this.startAngle = startAngle;
    this.endAngle = endAngle;

    this.rotationDirection = rotationDirection;

    this.idleAngle = 0;

    this.pivotAngles = [];
    this.pivotPositions = [];
    this.baseAngles = [];
    this.currentAngles = [];
    this.lengthVariation = [];
    this.pivotOffsets = [];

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

      this.lengthVariation.push(
        random(0.7, 1.3)
      );

      if (randomPivot) {

        this.pivotOffsets.push(random(0.2, 0.8));

      } else {

        this.pivotOffsets.push(0.5);
      }
    }
  }

  idleRotate() {

    this.idleAngle +=
      IDLE_ROTATION_SPEED *
      this.rotationDirection;

    for (let i = 0; i < this.count; i++) {

      let angle =
        this.pivotAngles[i] + this.idleAngle;

      this.pivotPositions[i].x =
        this.cx + cos(angle) * this.radius;

      this.pivotPositions[i].y =
        this.cy + sin(angle) * this.radius;
    }
  }

  update(mx, my) {

    for (let i = 0; i < this.count; i++) {

      let angle =
        this.pivotAngles[i] + this.idleAngle;

      this.pivotPositions[i].x =
        this.cx + cos(angle) * this.radius;

      this.pivotPositions[i].y =
        this.cy + sin(angle) * this.radius;

      let px = this.pivotPositions[i].x;
      let py = this.pivotPositions[i].y;

      let dx = mx - px;
      let dy = my - py;

      let targetAngle = atan2(dy, dx);

      let mouseDist = dist(
        mx,
        my,
        px,
        py
      );

      let influence = constrain(
        map(mouseDist, 0, 600, 1.0, 0.1),
        0.1,
        1.0
      );

      let personality =
        0.3 +
        0.7 *
        (this.lengthVariation[i] - 0.7) / 0.6;

      let blendFactor =
        influence * personality * 0.9;

      let diff =
        targetAngle - this.baseAngles[i];

      while (diff > PI) diff -= TWO_PI;
      while (diff < -PI) diff += TWO_PI;

      let target =
        this.baseAngles[i] +
        diff * blendFactor;

      this.currentAngles[i] = lerp(
        this.currentAngles[i],
        target,
        0.15
      );
    }
  }

  display() {

    for (let i = 0; i < this.count; i++) {

      let angle = this.currentAngles[i];

      let len =
        this.lineLen *
        this.lengthVariation[i];

      let px = this.pivotPositions[i].x;
      let py = this.pivotPositions[i].y;

      let offset = this.pivotOffsets[i];

      let startDist = -offset * len;
      let endDist = (1 - offset) * len;

      let x1 =
        px + cos(angle) * startDist;

      let y1 =
        py + sin(angle) * startDist;

      let x2 =
        px + cos(angle) * endDist;

      let y2 =
        py + sin(angle) * endDist;

      line(x1, y1, x2, y2);
    }
  }
}
