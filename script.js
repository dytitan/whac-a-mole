(() => {
  'use strict';

  const GRID_SIZE = 9;
  const GAME_DURATION = 30;

  // DOM refs
  const holes = document.querySelectorAll('.hole');
  const scoreEl = document.getElementById('score');
  const timerEl = document.getElementById('timer');
  const highScoreEl = document.getElementById('highScore');
  const startBtn = document.getElementById('startBtn');
  const whackEffect = document.getElementById('whackEffect');

  // State
  let score = 0;
  let timeLeft = GAME_DURATION;
  let highScore = parseInt(localStorage.getItem('whacAAMoleHigh') || '0', 10);
  let isPlaying = false;
  let activeTimeout = null;
  let timerInterval = null;
  let gameLoopTimeout = null;
  let activeHoleIndex = -1;
  let whackTimeout = null;

  // Init high score display
  highScoreEl.textContent = highScore;

  // ---- Helpers ----
  function getRandomHole() {
    let idx;
    do {
      idx = Math.floor(Math.random() * GRID_SIZE);
    } while (idx === activeHoleIndex);
    return idx;
  }

  function showMole(index) {
    if (activeHoleIndex !== -1) {
      holes[activeHoleIndex].classList.remove('active');
    }

    activeHoleIndex = index;
    holes[index].classList.add('active');

    // Clear existing timeout
    if (activeTimeout) clearTimeout(activeTimeout);

    // Auto-hide after random duration (gets faster as time goes on)
    const minShow = 400 + (timeLeft / GAME_DURATION) * 100;
    const maxShow = 1000 + (timeLeft / GAME_DURATION) * 200;
    const duration = minShow + Math.random() * (maxShow - minShow);

    activeTimeout = setTimeout(() => {
      hideMole();
      spawnNextMole();
    }, duration);
  }

  function hideMole() {
    if (activeHoleIndex !== -1) {
      holes[activeHoleIndex].classList.remove('active');
      activeHoleIndex = -1;
    }
    if (activeTimeout) {
      clearTimeout(activeTimeout);
      activeTimeout = null;
    }
  }

  function spawnNextMole() {
    if (!isPlaying) return;

    hideMole();

    const delay = 200 + Math.random() * 600 * (1 - timeLeft / GAME_DURATION * 0.5);
    gameLoopTimeout = setTimeout(() => {
      if (!isPlaying) return;
      showMole(getRandomHole());
    }, delay);
  }

  function updateScore() {
    scoreEl.textContent = score;
  }

  function updateTimer() {
    timerEl.textContent = timeLeft;
    // Pulse effect when low
    if (timeLeft <= 5) {
      timerEl.style.color = timeLeft % 2 === 0 ? '#ff4757' : '#ff6b6b';
    } else {
      timerEl.style.color = '#ff6b6b';
    }
  }

  function triggerWhackEffect() {
    if (whackTimeout) clearTimeout(whackTimeout);
    whackEffect.textContent = '💥';
    whackEffect.classList.remove('show');
    // Force reflow
    void whackEffect.offsetWidth;
    whackEffect.classList.add('show');
    whackTimeout = setTimeout(() => {
      whackEffect.classList.remove('show');
    }, 350);
  }

  // ---- Game Loop ----
  function startGame() {
    if (isPlaying) return;

    // Reset
    isPlaying = true;
    score = 0;
    timeLeft = GAME_DURATION;
    updateScore();
    updateTimer();
    timerEl.style.color = '#ff6b6b';

    startBtn.disabled = true;
    startBtn.textContent = '游戏中...';

    // Start spawn
    spawnNextMole();

    // Timer countdown
    timerInterval = setInterval(() => {
      timeLeft -= 1;
      updateTimer();

      // Difficulty: spawn rate adjusts naturally via spawnNextMole

      if (timeLeft <= 0) {
        endGame();
      }
    }, 1000);
  }

  function endGame() {
    isPlaying = false;

    // Clear everything
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (gameLoopTimeout) {
      clearTimeout(gameLoopTimeout);
      gameLoopTimeout = null;
    }
    if (activeTimeout) {
      clearTimeout(activeTimeout);
      activeTimeout = null;
    }
    hideMole();

    // Check high score
    if (score > highScore) {
      highScore = score;
      highScoreEl.textContent = highScore;
      localStorage.setItem('whacAAMoleHigh', String(highScore));
    }

    startBtn.disabled = false;
    startBtn.textContent = '再来一局';
  }

  // ---- Event: Whack ----
  holes.forEach((hole) => {
    hole.addEventListener('click', (e) => {
      if (!isPlaying) return;
      if (!hole.classList.contains('active')) return;

      // Hit!
      const mole = hole.querySelector('.mole');
      mole.classList.remove('bonk');
      // Force reflow
      void mole.offsetWidth;
      mole.classList.add('bonk');

      score += 1;
      updateScore();
      triggerWhackEffect();

      // Immediately hide this mole and spawn next
      hideMole();
      spawnNextMole();
    });
  });

  // ---- Start button ----
  startBtn.addEventListener('click', startGame);

})();
