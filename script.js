const MAX_ATTEMPTS = 7;

let secretNumber = null;
let attemptsLeft = MAX_ATTEMPTS;
let currentAttempt = 0;
let gameOver = false;

const setupPhase = document.getElementById("setupPhase");
const playPhase = document.getElementById("playPhase");
const secretInput = document.getElementById("secretInput");
const startBtn = document.getElementById("startBtn");
const setupStatus = document.getElementById("setupStatus");

const infoText = document.getElementById("infoText");
const attemptsBar = document.getElementById("attemptsBar");
const guessInput = document.getElementById("guessInput");
const guessBtn = document.getElementById("guessBtn");
const guessControls = document.getElementById("guessControls");
const gameStatus = document.getElementById("gameStatus");
const historyBox = document.getElementById("historyBox");
const restartBtn = document.getElementById("restartBtn");

function renderPips() {
  attemptsBar.innerHTML = "";
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const pip = document.createElement("div");
    pip.className = "pip" + (i < currentAttempt ? " used" : "");
    attemptsBar.appendChild(pip);
  }
}

function updateInfo() {
  infoText.innerHTML = `1 dan 100 gacha sonni toping! Qolgan urinish: <strong>${attemptsLeft}</strong>`;
}

function addHistoryChip(guess, hint) {
  const chip = document.createElement("div");
  chip.className = "chip";
  chip.textContent = `${guess} (${hint})`;
  historyBox.appendChild(chip);
}

function startGame() {
  const val = Number(secretInput.value);
  if (!Number.isInteger(val) || val < 1 || val > 100) {
    setupStatus.innerHTML = `<span style="color:#ff6b8b">1 dan 100 gacha butun son kiriting!</span>`;
    return;
  }

  secretNumber = val;
  attemptsLeft = MAX_ATTEMPTS;
  currentAttempt = 0;
  gameOver = false;
  stopFireworks();

  setupStatus.textContent = "";
  historyBox.innerHTML = "";
  gameStatus.textContent = "";
  guessInput.value = "";
  guessControls.classList.remove("hidden");
  restartBtn.classList.add("hidden");

  renderPips();
  updateInfo();

  setupPhase.classList.add("hidden");
  playPhase.classList.remove("hidden");
  guessInput.focus();
}

function handleGuess() {
  if (gameOver) return;

  const guess = Number(guessInput.value);
  if (!Number.isInteger(guess) || guess < 1 || guess > 100) {
    gameStatus.innerHTML = `<span style="color:#ffd166">1 dan 100 gacha butun son kiriting!</span>`;
    return;
  }

  currentAttempt++;
  attemptsLeft--;
  renderPips();

  if (guess === secretNumber) {
    gameOver = true;
    guessControls.classList.add("hidden");
    restartBtn.classList.remove("hidden");
    addHistoryChip(guess, "To‘g‘ri!");

    if (currentAttempt === 1) {
      gameStatus.innerHTML = `<div class="result-win">Siz yutdingiz! 1-urinishdayoq topdingiz!</div>`;
      startFireworks();
    } else {
      gameStatus.innerHTML = `<div class="result-win">Siz yutdingiz! (${currentAttempt}-urinishda topildi)</div>`;
    }
    return;
  }

  const hint = guess < secretNumber ? "Kattaroq ↑" : "Kichikroq ↓";
  addHistoryChip(guess, hint);

  if (attemptsLeft === 0) {
    gameOver = true;
    guessControls.classList.add("hidden");
    restartBtn.classList.remove("hidden");
    updateInfo();
    gameStatus.innerHTML = `
      <div class="result-lose">Siz yutqizdingiz!</div>
      <small style="color:#cbd5f5;margin-top:6px;">Yashirin son: <strong>${secretNumber}</strong> edi</small>
    `;
  } else {
    updateInfo();
    gameStatus.innerHTML = `<span>Yashirin son <strong>${guess}</strong> dan ${guess < secretNumber ? "kattaroq" : "kichikroq"}!</span>`;
    guessInput.value = "";
    guessInput.focus();
  }
}

function resetGame() {
  stopFireworks();
  secretNumber = null;
  attemptsLeft = MAX_ATTEMPTS;
  currentAttempt = 0;
  gameOver = false;

  secretInput.value = "";
  guessInput.value = "";
  gameStatus.textContent = "";
  setupStatus.textContent = "";
  historyBox.innerHTML = "";

  restartBtn.classList.add("hidden");
  guessControls.classList.remove("hidden");
  playPhase.classList.add("hidden");
  setupPhase.classList.remove("hidden");
  secretInput.focus();
}

startBtn.addEventListener("click", startGame);
secretInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") startGame();
});

guessBtn.addEventListener("click", handleGuess);
guessInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleGuess();
});

restartBtn.addEventListener("click", resetGame);

/* --- ORQA FON ZARRACHALARI --- */
const bgCanvas = document.getElementById("bgCanvas");
const bgCtx = bgCanvas.getContext("2d");
const fireworksCanvas = document.getElementById("fireworksCanvas");
const fwCtx = fireworksCanvas.getContext("2d");

let particles = [];
let rockets = [];
let sparks = [];
let fireworksActive = false;
let launchTimer = 0;

function resizeCanvases() {
  bgCanvas.width = fireworksCanvas.width = window.innerWidth;
  bgCanvas.height = fireworksCanvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvases);
resizeCanvases();

for (let i = 0; i < 65; i++) {
  particles.push({
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    r: Math.random() * 2.6 + 0.8,
    vx: (Math.random() - 0.5) * 0.7,
    vy: (Math.random() - 0.5) * 0.7,
    alpha: Math.random() * 0.7 + 0.2
  });
}

function animateBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;

    if (p.x < 0) p.x = bgCanvas.width;
    if (p.x > bgCanvas.width) p.x = 0;
    if (p.y < 0) p.y = bgCanvas.height;
    if (p.y > bgCanvas.height) p.y = 0;

    bgCtx.beginPath();
    bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
    bgCtx.fill();
  }

  requestAnimationFrame(animateBg);
}
animateBg();

/* --- 1-URINISHDA SALUT ANIMATSIYASI --- */
function launchRocket() {
  const colors = ["#ff2a85", "#00f5a0", "#00e5ff", "#ffd000", "#b565ff"];
  rockets.push({
    x: Math.random() * fireworksCanvas.width * 0.8 + fireworksCanvas.width * 0.1,
    y: fireworksCanvas.height,
    targetY: Math.random() * fireworksCanvas.height * 0.45 + 60,
    speed: Math.random() * 4 + 6,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function explode(x, y, color) {
  for (let i = 0; i < 55; i++) {
    const angle = (Math.PI * 2 * i) / 55 + Math.random() * 0.1;
    const speed = Math.random() * 5 + 1.8;
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: Math.random() * 0.018 + 0.012,
      color
    });
  }
}

function startFireworks() {
  fireworksActive = true;
  launchTimer = 0;
  for (let i = 0; i < 3; i++) {
    launchRocket();
  }
}

function stopFireworks() {
  fireworksActive = false;
  rockets = [];
  sparks = [];
  fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
}

function animateFireworks() {
  fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);

  if (fireworksActive) {
    launchTimer++;
    if (launchTimer % 22 === 0) {
      launchRocket();
    }
  }

  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.y -= r.speed;

    fwCtx.beginPath();
    fwCtx.arc(r.x, r.y, 3.5, 0, Math.PI * 2);
    fwCtx.fillStyle = r.color;
    fwCtx.fill();

    if (r.y <= r.targetY) {
      explode(r.x, r.y, r.color);
      rockets.splice(i, 1);
    }
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.07;
    s.alpha -= s.decay;

    if (s.alpha <= 0) {
      sparks.splice(i, 1);
      continue;
    }

    fwCtx.save();
    fwCtx.globalAlpha = Math.max(0, s.alpha);
    fwCtx.beginPath();
    fwCtx.arc(s.x, s.y, 3, 0, Math.PI * 2);
    fwCtx.fillStyle = s.color;
    fwCtx.shadowColor = s.color;
    fwCtx.shadowBlur = 10;
    fwCtx.fill();
    fwCtx.restore();
  }

  requestAnimationFrame(animateFireworks);
}
animateFireworks();