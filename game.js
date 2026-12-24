"use strict";

// Logical game dimensions (16:9)
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Consistent pocketwatch visual theme
const THEME = {
  vaultDark: "#120f0b",
  cavityInner: "#2c2216",
  cavityOuter: "#15110c",
  brassLight: "#f0d08a",
  brassMid: "#c09340",
  brassDark: "#6a4c1b",
  bronze: "#8f6234",
  copperLight: "#d89260",
  copperMid: "#9c562c",
  copperDark: "#532a14",
  steelLight: "#8e9aa6",
  steelMid: "#505a64",
  steelDark: "#272d33",
  bluedSteel: "#385675",
  enamelIvory: "#f4ecda",
  steamTint: "rgba(244, 236, 218, 0.22)",
  amberGlow: "rgba(245, 190, 95, 0.14)",
};

// Configure backing buffer for crisp HiDPI rendering while keeping logical coordinates
function configureCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = GAME_WIDTH * dpr;
  canvas.height = GAME_HEIGHT * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Game state
const state = {
  elapsedTime: 0,
  lastFrameTime: 0,
  rafId: null,
  gearAngle: 0,
  steamParticles: [],
};

// Seed gentle steam wisps rising from the valve vents
function initSteam() {
  const vents = [
    { x: 185, y: 170 },
    { x: 775, y: 170 },
    { x: 480, y: 405 },
  ];
  state.steamParticles = [];
  for (let i = 0; i < 24; i++) {
    const vent = vents[i % vents.length];
    state.steamParticles.push({
      x: vent.x + (Math.random() - 0.5) * 14,
      y: vent.y - Math.random() * 70,
      originX: vent.x,
      originY: vent.y,
      radius: 8 + Math.random() * 14,
      speedY: 18 + Math.random() * 20,
      drift: (Math.random() - 0.5) * 16,
      alpha: 0.08 + Math.random() * 0.16,
      life: Math.random(),
    });
  }
}

function update(dt) {
  state.elapsedTime += dt;
  state.gearAngle += dt * 0.4;

  // Update steam particles
  for (const p of state.steamParticles) {
    p.life += dt * 0.42;
    p.y -= p.speedY * dt;
    p.x += Math.sin(state.elapsedTime * 1.4 + p.originX) * dt * 8 + p.drift * dt * 0.25;
    p.radius += dt * 6;
    if (p.life >= 1) {
      p.life = 0;
      p.x = p.originX + (Math.random() - 0.5) * 12;
      p.y = p.originY;
      p.radius = 7 + Math.random() * 8;
    }
  }
}

// ---------- Pocketwatch Case & Interior ----------

function drawPocketwatchInterior() {
  const cx = GAME_WIDTH / 2;
  const cy = GAME_HEIGHT / 2 + 8;

  // Outer dark vault backdrop
  ctx.fillStyle = THEME.vaultDark;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle corner rivets on outer workshop frame
  ctx.strokeStyle = "rgba(192, 147, 64, 0.25)";
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, GAME_WIDTH - 28, GAME_HEIGHT - 28);

  // Winding crown & bow silhouette at top center
  ctx.save();
  ctx.fillStyle = THEME.brassMid;
  ctx.strokeStyle = THEME.brassLight;
  ctx.lineWidth = 2;
  ctx.fillRect(cx - 26, 2, 52, 22);
  ctx.strokeRect(cx - 26, 2, 52, 22);
  for (let x = cx - 20; x <= cx + 20; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, 2);
    ctx.lineTo(x, 24);
    ctx.strokeStyle = THEME.brassDark;
    ctx.stroke();
  }
  ctx.restore();

  // Giant circular pocketwatch cavity (clipped so background gears stay inside)
  const caseOuterR = 455;
  const caseInnerR = 428;

  // Outer machined brass bezel ring
  const bezelGrad = ctx.createRadialGradient(cx, cy - 80, caseInnerR - 20, cx, cy, caseOuterR + 10);
  bezelGrad.addColorStop(0, THEME.brassLight);
  bezelGrad.addColorStop(0.5, THEME.brassMid);
  bezelGrad.addColorStop(1, THEME.brassDark);
  ctx.beginPath();
  ctx.ellipse(cx, cy, caseOuterR, 260, 0, 0, Math.PI * 2);
  ctx.fillStyle = bezelGrad;
  ctx.fill();

  // Recessed interior cavity
  const cavityGrad = ctx.createRadialGradient(cx, cy - 40, 40, cx, cy, 430);
  cavityGrad.addColorStop(0, "#3a2b1c");
  cavityGrad.addColorStop(0.55, THEME.cavityInner);
  cavityGrad.addColorStop(1, THEME.cavityOuter);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, caseInnerR, 242, 0, 0, Math.PI * 2);
  ctx.fillStyle = cavityGrad;
  ctx.fill();
  ctx.clip();

  // Ambient tungsten glow in the center
  const glow = ctx.createRadialGradient(cx, cy - 20, 20, cx, cy, 340);
  glow.addColorStop(0, THEME.amberGlow);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle etched watchmaker tick ring
  drawDialTicks(cx, cy, 395, 224);

  // Background gear train
  drawGear(235, 265, 118, 98, 18, state.gearAngle * 0.45, THEME.brassDark, THEME.brassMid, 6);
  drawGear(362, 315, 76, 60, 12, -state.gearAngle * 0.72, THEME.bronze, THEME.brassLight, 5);
  drawGear(695, 250, 128, 108, 20, -state.gearAngle * 0.4, THEME.brassDark, THEME.brassMid, 6);
  drawGear(560, 195, 62, 48, 10, state.gearAngle * 0.85, THEME.bluedSteel, THEME.steelLight, 4);
  drawGear(480, 385, 86, 70, 14, state.gearAngle * 0.55, "#463522", THEME.brassMid, 5);

  ctx.restore();

  // Inner brass rim highlight
  ctx.beginPath();
  ctx.ellipse(cx, cy, caseInnerR, 242, 0, 0, Math.PI * 2);
  ctx.strokeStyle = THEME.brassLight;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Cardinal Roman numerals on the upper/lower/side bezels
  ctx.fillStyle = THEME.enamelIvory;
  ctx.font = "600 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("XII", cx, 42);
  ctx.fillText("VI", cx, GAME_HEIGHT - 22);
  ctx.fillText("IX", 38, cy);
  ctx.fillText("III", GAME_WIDTH - 38, cy);
}

function drawDialTicks(cx, cy, rx, ry) {
  ctx.save();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const isHour = i % 5 === 0;
    const inner = isHour ? 0.93 : 0.965;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rx * inner, cy + Math.sin(a) * ry * inner);
    ctx.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
    ctx.strokeStyle = isHour ? "rgba(240, 208, 138, 0.45)" : "rgba(240, 208, 138, 0.18)";
    ctx.lineWidth = isHour ? 2.5 : 1;
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Mechanical Gears ----------

function drawGear(cx, cy, outerR, innerR, teeth, angle, fillColor, strokeColor, spokes) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  // Outer toothed profile
  ctx.beginPath();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.52;
    const a3 = a0 + step * 0.74;
    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    } else {
      ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    }
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  ctx.closePath();

  ctx.fillStyle = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();

  // Cutout window ring + spokes
  const rimInner = innerR * 0.74;
  ctx.beginPath();
  ctx.arc(0, 0, rimInner, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(18, 15, 11, 0.72)";
  ctx.fill();
  ctx.stroke();

  // Spokes
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(4, innerR * 0.1);
  for (let s = 0; s < spokes; s++) {
    const sa = (s / spokes) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(sa) * rimInner, Math.sin(sa) * rimInner);
    ctx.stroke();
  }

  // Center hub & rivet pin
  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, Math.max(3, innerR * 0.08), 0, Math.PI * 2);
  ctx.fillStyle = THEME.brassLight;
  ctx.fill();

  ctx.restore();
}

// ---------- Steam Pipes ----------

function drawPipeSegment(x1, y1, x2, y2, thickness) {
  ctx.save();
  ctx.lineCap = "butt";

  // Dark outer edge / shadow
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = THEME.copperDark;
  ctx.lineWidth = thickness + 4;
  ctx.stroke();

  // Base copper body
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = THEME.copperMid;
  ctx.lineWidth = thickness;
  ctx.stroke();

  // Metallic specular highlight
  const isHorizontal = Math.abs(y2 - y1) < 1;
  ctx.beginPath();
  if (isHorizontal) {
    ctx.moveTo(x1, y1 - thickness * 0.22);
    ctx.lineTo(x2, y2 - thickness * 0.22);
  } else {
    ctx.moveTo(x1 - thickness * 0.22, y1);
    ctx.lineTo(x2 - thickness * 0.22, y2);
  }
  ctx.strokeStyle = THEME.copperLight;
  ctx.lineWidth = Math.max(2, thickness * 0.22);
  ctx.stroke();

  ctx.restore();
}

function drawFlange(x, y, horizontal, thickness) {
  ctx.save();
  ctx.fillStyle = THEME.brassMid;
  ctx.strokeStyle = THEME.brassLight;
  ctx.lineWidth = 1.5;
  const w = horizontal ? 10 : thickness + 10;
  const h = horizontal ? thickness + 10 : 10;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.restore();
}

function drawSteamPipes() {
  // Left vertical feed + vent elbow
  drawPipeSegment(120, 120, 120, 390, 16);
  drawPipeSegment(120, 178, 195, 178, 14);
  drawFlange(120, 240, false, 16);
  drawFlange(120, 340, false, 16);
  drawFlange(185, 178, true, 14);

  // Right vertical feed + vent elbow
  drawPipeSegment(840, 120, 840, 390, 16);
  drawPipeSegment(765, 178, 840, 178, 14);
  drawFlange(840, 240, false, 16);
  drawFlange(840, 340, false, 16);
  drawFlange(775, 178, true, 14);

  // Lower manifold pipe linking both sides
  drawPipeSegment(120, 412, 840, 412, 18);
  drawFlange(290, 412, true, 18);
  drawFlange(480, 412, true, 18);
  drawFlange(670, 412, true, 18);

  // Small brass pressure gauge at center top of manifold
  drawMiniGauge(480, 368, 22);
}

function drawMiniGauge(cx, cy, r) {
  ctx.save();
  // Brass stem
  ctx.fillStyle = THEME.brassMid;
  ctx.fillRect(cx - 4, cy + r - 2, 8, 16);

  // Housing
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = THEME.brassMid;
  ctx.fill();
  ctx.strokeStyle = THEME.brassLight;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Enamel face
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
  ctx.fillStyle = THEME.enamelIvory;
  ctx.fill();

  // Green target arc
  ctx.beginPath();
  ctx.arc(cx, cy, r - 7, -Math.PI * 0.85, -Math.PI * 0.35);
  ctx.strokeStyle = "#3f8a5b";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Gently oscillating needle
  const needleAngle = -Math.PI * 0.6 + Math.sin(state.elapsedTime * 1.8) * 0.35;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(needleAngle) * (r - 6), cy + Math.sin(needleAngle) * (r - 6));
  ctx.strokeStyle = "#a32e24";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fillStyle = THEME.steelDark;
  ctx.fill();
  ctx.restore();
}

// ---------- Metallic Platforms ----------

function drawPlatform(x, y, w, h) {
  ctx.save();

  // Under-support shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(x + 4, y + h, w - 8, 8);

  // Angled steel support brackets
  ctx.strokeStyle = THEME.steelDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + h);
  ctx.lineTo(x + 4, y + h + 28);
  ctx.moveTo(x + w - 18, y + h);
  ctx.lineTo(x + w - 4, y + h + 28);
  ctx.stroke();

  // Metallic deck body
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, THEME.steelLight);
  grad.addColorStop(0.35, THEME.steelMid);
  grad.addColorStop(1, THEME.steelDark);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Top brass trim edge
  ctx.fillStyle = THEME.brassMid;
  ctx.fillRect(x, y, w, 4);
  ctx.fillStyle = THEME.brassLight;
  ctx.fillRect(x, y, w, 1.5);

  // Outline
  ctx.strokeStyle = "#14181c";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);

  // Rivets along platform face
  ctx.fillStyle = THEME.brassLight;
  for (let rx = x + 14; rx < x + w - 10; rx += 28) {
    ctx.beginPath();
    ctx.arc(rx, y + h * 0.62, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPlatforms() {
  // Left & right raised catwalks
  drawPlatform(140, 275, 220, 22);
  drawPlatform(600, 275, 220, 22);

  // Central sterilization bay deck
  drawPlatform(330, 345, 300, 24);
}

// ---------- Steam Particles ----------

function drawSteam() {
  for (const p of state.steamParticles) {
    const fade = Math.sin(p.life * Math.PI);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(244, 236, 218, ${(p.alpha * fade).toFixed(3)})`;
    ctx.fill();
  }
}

// ---------- Main Render Loop ----------

function render() {
  drawPocketwatchInterior();
  drawSteamPipes();
  drawSteam();
  drawPlatforms();

  // Subtle title plaque at bottom-center of canvas
  ctx.fillStyle = THEME.enamelIvory;
  ctx.font = "600 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "STERILIZATION VAULT  •  PRESSURE NOMINAL",
    GAME_WIDTH / 2,
    468
  );
}

function gameLoop(timestamp) {
  if (!state.lastFrameTime) {
    state.lastFrameTime = timestamp;
  }

  const dt = Math.min((timestamp - state.lastFrameTime) / 1000, 0.05);
  state.lastFrameTime = timestamp;

  update(dt);
  render();

  state.rafId = requestAnimationFrame(gameLoop);
}

function startGame() {
  configureCanvas();
  initSteam();
  window.addEventListener("resize", configureCanvas);
  state.lastFrameTime = 0;
  state.rafId = requestAnimationFrame(gameLoop);
}

startGame();
