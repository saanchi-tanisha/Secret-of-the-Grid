const canvas = document.getElementById("safeCanvas");
const ctx = canvas.getContext("2d");

const VALID_CLUES = {
  v1: ["4829", "PIN4829"],
  v2: ["SHADOW"],
  v3: ["02050106"],
  v4: ["TORQUE77"]
};

const STEPS = [
  { target: 14, dir: "CW", prompt: "> TUMBLER 01/04: SOLVE (7 × 3) - 7 AND SPIN RIGHT [CW]." },
  { target: 62, dir: "CCW", prompt: "> TUMBLER 02/04: SOLVE (8 × 8) - 2 AND SPIN LEFT [CCW]." },
  { target: 35, dir: "CW", prompt: "> TUMBLER 03/04: SOLVE (100 ÷ 4) + 10 AND SPIN RIGHT [CW]." },
  { target: 88, dir: "CCW", prompt: "> TUMBLER 04/04: SOLVE (11 × 9) - 11 AND SPIN LEFT [CCW]." }
];

let clampReleased = false;
let dialValue = 0;
let lastDir = null;
let currentStep = 0;
let secondsLeft = 90;
let timerInterval = null;
let gameFinished = false;
let certText = "";
let audioCtx = null;

const timerDisplay = document.getElementById("timerDisplay");
const stepPrompt = document.getElementById("stepPrompt");
const clampForm = document.getElementById("clampForm");
const canvasWrap = document.getElementById("canvasWrap");
const sysLog = document.getElementById("sysLog");
const legacyBanner = document.getElementById("legacyBanner");
const failBanner = document.getElementById("failBanner");
const certPreview = document.getElementById("certPreview");

const ccwBtn = document.getElementById("ccwBtn");
const cwBtn = document.getElementById("cwBtn");
const latchBtn = document.getElementById("latchBtn");
const copyCertBtn = document.getElementById("copyCertBtn");
const restartBtn = document.getElementById("restartBtn");
const retryBtn = document.getElementById("retryBtn");

function cleanText(str) {
  return str.trim().toUpperCase().replace(/[\s-]+/g, "");
}

function playSound(type = "tick") {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  if (type === "tick") {
    const onTarget = currentStep < STEPS.length && dialValue === STEPS[currentStep].target;
    osc.type = "square";
    osc.frequency.setValueAtTime(onTarget ? 820 : 320, now);
    gain.gain.setValueAtTime(onTarget ? 0.1 : 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  } else if (type === "latch") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  } else if (type === "win") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(261.63, now);
    osc.frequency.setValueAtTime(329.63, now + 0.13);
    osc.frequency.setValueAtTime(392.00, now + 0.26);
    osc.frequency.setValueAtTime(523.25, now + 0.39);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.8);
  } else if (type === "err") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(110, now);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }
}

function logMessage(msg, type = "") {
  const line = document.createElement("div");
  if (type) line.className = type;
  line.textContent = "> " + msg;
  sysLog.appendChild(line);
  sysLog.scrollTop = sysLog.scrollHeight;
}

function startTimer() {
  clearInterval(timerInterval);
  secondsLeft = 90;
  timerDisplay.textContent = "01:30";

  timerInterval = setInterval(() => {
    if (gameFinished) return;
    secondsLeft--;

    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    timerDisplay.textContent = String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");

    if (secondsLeft <= 0) {
      gameFinished = true;
      clearInterval(timerInterval);
      playSound("err");
      toggleDialButtons(true);
      failBanner.classList.remove("hidden");
      logMessage("ALARM TRIGGERED! Vault sealed.", "log-err");
    }
  }, 1000);
}

function toggleDialButtons(disabled) {
  ccwBtn.disabled = disabled;
  cwBtn.disabled = disabled;
  latchBtn.disabled = disabled;
}

function updateNotes() {
  document.getElementById("noteClamp").className = clampReleased ? "done-step" : "active-step";
  for (let i = 0; i < 4; i++) {
    const note = document.getElementById("note" + (i + 1));
    if (!clampReleased) note.className = "";
    else note.className = i < currentStep ? "done-step" : i === currentStep ? "active-step" : "";
  }
}

function drawDial() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2 + 14;
  const radius = 100;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Top 4 Tumbler Status Boxes
  for (let i = 0; i < 4; i++) {
    const x = cx - 90 + i * 60;
    const done = clampReleased && i < currentStep;
    const active = clampReleased && i === currentStep && !gameFinished;

    ctx.fillStyle = done ? "#4af626" : active ? "#ffb000" : "#10260d";
    ctx.fillRect(x - 18, 12, 36, 16);
    ctx.fillStyle = done || active ? "#040705" : "#369e20";
    ctx.font = '11px "Share Tech Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText("T0" + (i + 1), x, 24);
  }

  // Top Pointer
  ctx.fillStyle = clampReleased ? "#ffb000" : "#ff3333";
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius - 4);
  ctx.lineTo(cx - 7, cy - radius - 16);
  ctx.lineTo(cx + 7, cy - radius - 16);
  ctx.fill();

  // Rotating Dial Ring
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-(dialValue / 100) * Math.PI * 2);

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = "#08120a";
  ctx.fill();
  ctx.strokeStyle = clampReleased ? "#4af626" : "#1d4d16";
  ctx.lineWidth = 2;
  ctx.stroke();

  for (let i = 0; i < 100; i += 5) {
    const angle = (i / 100) * Math.PI * 2 - Math.PI / 2;
    const major = i % 10 === 0;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    ctx.lineTo(Math.cos(angle) * (radius - (major ? 14 : 7)), Math.sin(angle) * (radius - (major ? 14 : 7)));
    ctx.strokeStyle = major ? "#4af626" : "#1d4d16";
    ctx.stroke();

    if (major) {
      ctx.fillStyle = "#8ce878";
      ctx.font = '11px "Share Tech Mono", monospace';
      ctx.fillText(String(i).padStart(2, "0"), Math.cos(angle) * (radius - 24), Math.sin(angle) * (radius - 24) + 4);
    }
  }
  ctx.restore();

  // Center Hub Readout
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.fillStyle = "#040705";
  ctx.fill();
  ctx.strokeStyle = clampReleased ? "#ffb000" : "#ff3333";
  ctx.stroke();

  ctx.fillStyle = clampReleased ? "#4af626" : "#ff3333";
  ctx.font = '16px "Press Start 2P", monospace';
  ctx.textAlign = "center";
  ctx.fillText(clampReleased ? String(dialValue).padStart(2, "0") : "LOCK", cx, cy + 5);
}

function spinDial(step) {
  if (!clampReleased || gameFinished) return;
  dialValue = (dialValue + step + 100) % 100;
  lastDir = step > 0 ? "CW" : "CCW";
  playSound("tick");
  drawDial();
}

function checkTumbler() {
  if (!clampReleased || gameFinished) return;
  const current = STEPS[currentStep];

  if (dialValue === current.target && lastDir === current.dir) {
    playSound("latch");
    logMessage("Tumbler 0" + (currentStep + 1) + " unlocked at " + String(dialValue).padStart(2, "0"), "log-ok");
    currentStep++;
    lastDir = null;
    updateNotes();

    if (currentStep >= STEPS.length) {
      gameFinished = true;
      clearInterval(timerInterval);
      playSound("win");
      toggleDialButtons(true);
      localStorage.setItem("vault5_solved", "true");
      stepPrompt.textContent = "> VAULT BREACHED! MASTER_GRID_KEY // 0x7F DECRYPTED.";

      const elapsed = 90 - secondsLeft;
      certText = "SECRET OF THE GRID // COMPLETION CERTIFICATE\nKEY: MASTER_GRID_KEY // 0x7F\nTIME: " + elapsed + " SECONDS\nSTATUS: ALL 5 VAULTS CLEARED";
      certPreview.textContent = certText;
      legacyBanner.classList.remove("hidden");
    } else {
      stepPrompt.textContent = STEPS[currentStep].prompt;
    }
  } else {
    playSound("err");
    logMessage("Wrong number or direction! Resetting tumblers.", "log-err");
    currentStep = 0;
    lastDir = null;
    updateNotes();
    stepPrompt.textContent = STEPS[0].prompt;
  }
  drawDial();
}

clampForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const ok1 = VALID_CLUES.v1.includes(cleanText(document.getElementById("v1Input").value));
  const ok2 = VALID_CLUES.v2.includes(cleanText(document.getElementById("v2Input").value));
  const ok3 = VALID_CLUES.v3.includes(cleanText(document.getElementById("v3Input").value));
  const ok4 = VALID_CLUES.v4.includes(cleanText(document.getElementById("v4Input").value));

  if (ok1 && ok2 && ok3 && ok4) {
    clampReleased = true;
    document.getElementById("clampBtn").disabled = true;
    canvasWrap.classList.remove("clamped");
    toggleDialButtons(false);
    playSound("latch");
    updateNotes();
    stepPrompt.textContent = STEPS[0].prompt;
    logMessage("All 4 clues verified. Dial unlocked.", "log-ok");
    drawDial();
    startTimer();
  } else {
    playSound("err");
    logMessage("Invalid clues. Check your notes from Vaults 1-4.", "log-err");
  }
});

ccwBtn.addEventListener("click", () => spinDial(-1));
cwBtn.addEventListener("click", () => spinDial(1));
latchBtn.addEventListener("click", checkTumbler);

copyCertBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(certText);
  copyCertBtn.textContent = "COPIED!";
});

restartBtn.addEventListener("click", () => {
     localStorage.clear();
  window.location.href = "index.html";
});

retryBtn.addEventListener("click", () => window.location.reload());

document.addEventListener("keydown", (e) => {
  if (!clampReleased || gameFinished) return;
  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") spinDial(-1);
  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") spinDial(1);
  if (e.key === "Enter") {
    e.preventDefault();
    checkTumbler();
  }
});

updateNotes();
logMessage("System ready. Enter all 4 clues to begin.");
drawDial();
