const STAGE_LENGTHS = new Array(3, 4, 5);
const TONES = new Array(196.00, 246.94, 293.66, 329.63, 392.00, 440.00);

let gamePattern = [];
let userPattern = [];
let stage = 0;
let locked = true;
let audioCtx = null;
const bootTime = performance.now();

const logEl = document.getElementById('v3-log');
const sectorEl = document.getElementById('sector-status');
const busStateEl = document.getElementById('bus-state');
const pads = document.querySelectorAll('.mem-node');
const startBtn = document.getElementById('v3-start');

function timestamp() {
  const sec = ((performance.now() - bootTime) / 1000).toFixed(1).padStart(6, '0');
  return `[${sec}]`;
}

function logLine(text, cls = '') {
  const p = document.createElement('p');
  p.textContent = `${timestamp()} ${text}`;
  if (cls) p.className = cls;
  logEl.appendChild(p);
  logEl.scrollTop = logEl.scrollHeight;
}

function beep(idx, duration = 0.18) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.value = TONES[idx] || 110;
  gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function pulsePad(idx, isError = false) {
  const el = pads[idx];
  if (!el) return;
  const stateClass = isError ? 'err-flash' : 'active-flash';
  el.classList.add(stateClass);
  beep(isError ? -1 : idx, isError ? 0.3 : 0.18);
  setTimeout(() => el.classList.remove(stateClass), 220);
}

function nextSequence() {
  userPattern = [];
  gamePattern = [];
  locked = true;

  const count = STAGE_LENGTHS[stage];
  sectorEl.textContent = `SEC [${stage + 1}/3]`;
  busStateEl.textContent = 'TX_PULSE';
  logLine(`READING SECTOR_0${stage + 1} ADDRESSES...`);

  for (let i = 0; i < count; i++) {
    gamePattern.push(Math.floor(Math.random() * pads.length));
  }

  gamePattern.forEach((nodeIdx, step) => {
    setTimeout(() => {
      pulsePad(nodeIdx);
      if (step === gamePattern.length - 1) {
        setTimeout(() => {
          locked = false;
          busStateEl.textContent = 'RX_WAIT';
          logLine('INPUT BUFFER OPEN.');
        }, 320);
      }
    }, (step + 1) * 550);
  });
}

function triggerNode(idx) {
  if (locked || idx < 0 || idx >= pads.length) return;
  userPattern.push(idx);
  pulsePad(idx);
  checkAnswer(userPattern.length - 1);
}

function checkAnswer(currentIndex) {
  if (gamePattern[currentIndex] !== userPattern[currentIndex]) {
    locked = true;
    busStateEl.textContent = 'ERR_SYNC';
    pulsePad(userPattern[currentIndex], true);
    document.body.classList.add('glitch-hit');
    logLine('CHECKSUM FAILED. FLUSHING BUFFER...', 'text-err');

    setTimeout(() => {
      document.body.classList.remove('glitch-hit');
      stage = 0;
      nextSequence();
    }, 1050);
    return;
  }

  if (userPattern.length === gamePattern.length) {
    locked = true;
    stage++;

    if (stage < STAGE_LENGTHS.length) {
      busStateEl.textContent = 'VERIFIED';
      logLine(`SECTOR_0${stage} LOCKED IN.`, 'text-ok');
      setTimeout(nextSequence, 850);
    } else {
      completeVault3();
    }
  }
}

function completeVault3() {
  busStateEl.textContent = 'ONLINE';
  logLine('MEMORY DUMP COMPLETE.', 'text-ok');
  logLine('CLUE #3 RECOVERED: [ 02 - 05 - 01 - 06 ]', 'text-ok');
  logLine('VAULT_04 UNLOCKED.');

  localStorage.setItem('vault3Clue', '02-05-01-06');
}

pads.forEach((pad, idx) => {
  pad.addEventListener('click', () => triggerNode(idx));
});

document.addEventListener('keydown', (e) => {
  const num = parseInt(e.key, 10);
  if (num >= 1 && num <= 6) {
    triggerNode(num - 1);
  }
});

startBtn.addEventListener('click', () => {
  startBtn.disabled = true;
  stage = 0;
  nextSequence();
});

function completeVault3() {
  vault3Done = true;
  busStateEl.textContent = 'ONLINE';
  logLine('MEMORY DUMP COMPLETE.', 'text-ok');
  logLine('CLUE #3 RECOVERED: [ 02 - 05 - 01 - 06 ]', 'text-ok');
  logLine('VAULT_04 UNLOCKED.', 'text-ok');

    const nextLink = document.getElementById('v3-next');
  if (nextLink) {
    nextLink.style.display = 'inline-block';
  }
  localStorage.setItem('vault3Clue', '02-05-01-06');
  localStorage.setItem('vault3_solved', 'true');

  if (startBtn) {
    startBtn.disabled = false;
    startBtn.classList.remove('hidden');
    startBtn.style.display = 'inline-block';
    startBtn.textContent = 'ENTER VAULT 04 ->';
  }
}
