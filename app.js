// ==========================================================================
// NEON HANGMAN: GAME ENGINE LOGIC
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // --- Game State Variables ---
  let selectedCategory = "ALL";
  let selectedDifficulty = "easy";
  let wordPool = [];
  let playedWords = [];
  
  let currentWordObj = null;
  let currentWord = "";
  let guessedLetters = new Set();
  let partialStartLetters = new Set();
  
  let lives = 7;
  let score = 0;
  let streak = 0;
  let level = 1;
  let hintRevealed = false;
  
  // High scores & stats from LocalStorage
  let highScore = parseInt(localStorage.getItem("hangman_high_score")) || 0;
  let maxStreak = parseInt(localStorage.getItem("hangman_max_streak")) || 0;

  // SVG hangman parts ordered by appearance on error
  const HANGMAN_PARTS = [
    "hang-rope",
    "hang-head",
    "hang-torso",
    "hang-leftarm",
    "hang-rightarm",
    "hang-leftleg",
    "hang-rightleg"
  ];

  // --- UI Elements ---
  const shell = document.querySelector(".android-shell");
  const splashScreen = document.getElementById("screen-splash");
  const gameScreen = document.getElementById("screen-game");
  const gameoverScreen = document.getElementById("screen-gameover");

  const btnStart = document.getElementById("btn-start");
  const btnHome = document.getElementById("btn-home");
  const btnSound = document.getElementById("btn-sound");
  const btnHint = document.getElementById("btn-hint");
  const btnNext = document.getElementById("btn-next");
  const btnMenu = document.getElementById("btn-menu");

  const selectCategory = document.getElementById("select-category");
  const difficultyBtns = document.querySelectorAll(".segment-btn");

  const statsHighScore = document.getElementById("stats-high-score");
  const statsMaxStreak = document.getElementById("stats-max-streak");

  const gameCategory = document.getElementById("game-category");
  const gameLevel = document.getElementById("game-level");
  const gameScore = document.getElementById("game-score");
  const gameStreak = document.getElementById("game-streak");
  const gameLives = document.getElementById("game-lives");
  const wordContainer = document.getElementById("word-container");
  const hintText = document.getElementById("hint-text");
  const keyboardContainer = document.getElementById("onscreen-keyboard");

  const resultStatusBadge = document.getElementById("result-status-badge");
  const resultTitle = document.getElementById("result-title");
  const resultMessage = document.getElementById("result-message");
  const resultCorrectWord = document.getElementById("result-correct-word");
  const resultWordDefinition = document.getElementById("result-word-definition");
  const resultPointsGained = document.getElementById("result-points-gained");
  const resultStreakValue = document.getElementById("result-streak");
  const resultFinalLevel = document.getElementById("result-final-level");

  const soundOnIcon = document.getElementById("sound-on-icon");
  const soundOffIcon = document.getElementById("sound-off-icon");
  const timeDisplay = document.getElementById("status-bar-time");

  // --- Initialize Application ---
  function initApp() {
    updateStatusBarTime();
    setInterval(updateStatusBarTime, 60000); // Update clock every minute
    
    loadLocalStats();
    generateKeyboardLayout();
    setupEventHandlers();
    renderWordCountBadge();
  }

  // --- Word Count Badge on Splash Screen ---
  function renderWordCountBadge() {
    const existing = document.querySelector(".word-count-badge");
    if (existing) existing.remove();
    const badge = document.createElement("div");
    badge.className = "word-count-badge";
    badge.innerHTML = `<strong>${HANGMAN_WORDS.length}</strong> words across <strong>${[...new Set(HANGMAN_WORDS.map(w => w.category))].length}</strong> categories`;
    const statsOverview = document.querySelector(".stats-overview");
    if (statsOverview) statsOverview.parentNode.insertBefore(badge, statsOverview);
  }

  // --- Local Storage Management ---
  function loadLocalStats() {
    statsHighScore.textContent = highScore;
    statsMaxStreak.textContent = maxStreak;
  }

  function saveLocalStats() {
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("hangman_high_score", highScore);
    }
    if (streak > maxStreak) {
      maxStreak = streak;
      localStorage.setItem("hangman_max_streak", maxStreak);
    }
    loadLocalStats();
  }

  // --- Android System Time Clock ---
  function updateStatusBarTime() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    timeDisplay.textContent = `${hours}:${minutes} ${ampm}`;
  }

  // --- Screen Navigation ---
  function showScreen(screen) {
    [splashScreen, gameScreen, gameoverScreen].forEach(s => s.classList.remove("active"));
    screen.classList.add("active");
  }

  // --- Keyboard Layout Builder ---
  function generateKeyboardLayout() {
    keyboardContainer.innerHTML = "";
    
    // QWERTY Layout Rows
    const rows = [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["Z", "X", "C", "V", "B", "N", "M"]
    ];

    rows.forEach(rowKeys => {
      const rowDiv = document.createElement("div");
      rowDiv.className = "keyboard-row";
      
      rowKeys.forEach(keyChar => {
        const keyBtn = document.createElement("button");
        keyBtn.type = "button";
        keyBtn.className = "key";
        keyBtn.setAttribute("data-key", keyChar);
        keyBtn.textContent = keyChar;
        rowDiv.appendChild(keyBtn);
      });
      
      keyboardContainer.appendChild(rowDiv);
    });
  }

  // --- Dynamic Sound State Controls ---
  function updateSoundUI() {
    if (window.AudioEngine.isMuted()) {
      soundOnIcon.classList.add("hidden");
      soundOffIcon.classList.remove("hidden");
    } else {
      soundOnIcon.classList.remove("hidden");
      soundOffIcon.classList.add("hidden");
    }
  }

  // --- Setup Event Listeners ---
  function setupEventHandlers() {
    // Start button handler
    btnStart.addEventListener("click", () => {
      window.AudioEngine.playClick();
      startGameSession();
    });

    // Home button handler
    btnHome.addEventListener("click", () => {
      window.AudioEngine.playClick();
      showScreen(splashScreen);
    });

    // Sound toggle button handler
    btnSound.addEventListener("click", () => {
      window.AudioEngine.toggleMute();
      window.AudioEngine.playClick();
      updateSoundUI();
    });

    // Hint toggle button handler
    btnHint.addEventListener("click", () => {
      window.AudioEngine.playClick();
      revealHint();
    });

    // Play next level or restart handler
    btnNext.addEventListener("click", () => {
      window.AudioEngine.playClick();
      if (lives > 0) {
        // Next word in current session
        loadNextLevel();
      } else {
        // Restart game session
        startGameSession();
      }
    });

    // Go back to Menu from Game Over screen
    btnMenu.addEventListener("click", () => {
      window.AudioEngine.playClick();
      showScreen(splashScreen);
    });

    // Category Selector
    selectCategory.addEventListener("change", (e) => {
      selectedCategory = e.target.value;
    });

    // Segmented difficulty controller buttons
    difficultyBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        window.AudioEngine.playClick();
        difficultyBtns.forEach(b => b.classList.remove("active"));
        e.target.classList.add("active");
        selectedDifficulty = e.target.getAttribute("data-difficulty");
      });
    });

    // Onscreen Keyboard inputs
    keyboardContainer.addEventListener("click", (e) => {
      const keyBtn = e.target.closest(".key");
      if (keyBtn && !keyBtn.classList.contains("correct") && !keyBtn.classList.contains("incorrect") && !keyBtn.classList.contains("disabled")) {
        const letter = keyBtn.getAttribute("data-key");
        processGuess(letter);
      }
    });

    // Physical Keyboard listener for PC browsers
    window.addEventListener("keydown", (e) => {
      // Check if game screen is active and not showing menu/gameover modals
      if (gameScreen.classList.contains("active")) {
        const key = e.key.toUpperCase();
        if (key >= "A" && key <= "Z") {
          processGuess(key);
        }
      }
    });
  }

  // --- Haptic Feedback API helper ---
  function triggerHaptic(pattern) {
    if ("vibrate" in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (err) {
        console.warn("Haptics blocked or unsupported on this device.", err);
      }
    }
  }

  // --- Device Shake Effect ---
  function shakeDevice() {
    shell.classList.remove("shake");
    // Trigger reflow to restart CSS animation
    void shell.offsetWidth;
    shell.classList.add("shake");
    setTimeout(() => {
      shell.classList.remove("shake");
    }, 400);
  }

  // --- Game Session Initialization ---
  function startGameSession() {
    score = 0;
    streak = 0;
    level = 1;
    playedWords = [];
    
    // Filter word list based on chosen Category & Difficulty
    buildWordPool();
    
    if (wordPool.length === 0) {
      alert("No words match this specific category/difficulty. Try relaxing your filters!");
      return;
    }
    
    loadWordLevel();
  }

  function buildWordPool() {
    wordPool = HANGMAN_WORDS.filter(item => {
      const matchesCat = selectedCategory === "ALL" || item.category === selectedCategory;
      const matchesDiff = item.difficulty === selectedDifficulty;
      return matchesCat && matchesDiff;
    });

    // If pool is too small, fallback and load words from all difficulties matching category
    if (wordPool.length < 5) {
      wordPool = HANGMAN_WORDS.filter(item => {
        return selectedCategory === "ALL" || item.category === selectedCategory;
      });
    }

    // Shuffle the selected pool
    wordPool.sort(() => Math.random() - 0.5);
  }

  // --- Level Word Loader ---
  function loadWordLevel() {
    // Reset inputs
    guessedLetters.clear();
    partialStartLetters.clear();
    lives = 7;
    hintRevealed = false;
    
    // Hide hint and reset button UI
    hintText.classList.add("hidden");
    hintText.textContent = "";
    btnHint.classList.remove("hidden");
    
    // Select a word that hasn't been played in this session yet
    let availableWords = wordPool.filter(w => !playedWords.includes(w.word));
    if (availableWords.length === 0) {
      // Recycle pool if all words are played
      playedWords = [];
      availableWords = [...wordPool];
    }

    currentWordObj = availableWords[0];
    currentWord = currentWordObj.word;
    playedWords.push(currentWord);

    // Apply "Partially Completed Words" mechanic
    applyPartialWordReveal();

    // Reset SVG Hangman Drawing
    HANGMAN_PARTS.forEach(partId => {
      document.getElementById(partId).classList.remove("visible");
    });

    // Reset keyboard key styles
    const keys = keyboardContainer.querySelectorAll(".key");
    keys.forEach(k => {
      k.className = "key"; // remove correct/incorrect classes
      const char = k.getAttribute("data-key");
      // If the letter is part of pre-revealed list, disable it or color it appropriately
      if (guessedLetters.has(char)) {
        k.classList.add("disabled");
      }
    });

    // Update screen headers
    gameCategory.textContent = currentWordObj.category;
    gameCategory.className = "game-category-badge diff-" + selectedDifficulty;
    gameLevel.textContent = level;
    gameScore.textContent = score.toString().padStart(3, "0");
    gameStreak.textContent = streak;
    
    updateLivesUI();
    renderWordBlanks();
    showScreen(gameScreen);
  }

  // --- Partially Completed Words Mechanic ---
  function applyPartialWordReveal() {
    const uniqueLetters = [...new Set(currentWord.replace(/[^A-Z]/g, ""))];
    let countToReveal = 0;

    // Define percentage based on chosen difficulty
    if (selectedDifficulty === "easy") {
      // Reveal ~35% of letters (min 1, max uniqueLetters.length - 1)
      countToReveal = Math.max(1, Math.floor(uniqueLetters.length * 0.35));
    } else if (selectedDifficulty === "medium") {
      // Reveal ~20% of letters (min 1, max uniqueLetters.length - 1)
      countToReveal = Math.max(1, Math.floor(uniqueLetters.length * 0.20));
    } else if (selectedDifficulty === "hard") {
      // Hard mode: Reveal ~10% (min 0)
      countToReveal = Math.floor(uniqueLetters.length * 0.10);
    } else {
      // Advanced mode: Reveal nothing — full challenge!
      countToReveal = 0;
    }

    // Keep it challenging - never reveal the whole word!
    if (countToReveal >= uniqueLetters.length) {
      countToReveal = uniqueLetters.length - 1;
    }

    // Pick random letters to reveal
    const shuffledLetters = [...uniqueLetters].sort(() => Math.random() - 0.5);
    const lettersToReveal = shuffledLetters.slice(0, countToReveal);

    lettersToReveal.forEach(char => {
      guessedLetters.add(char);
      partialStartLetters.add(char);
    });
  }

  // --- Render Word Blanks UI ---
  function renderWordBlanks() {
    wordContainer.innerHTML = "";

    // Responsive sizing classes for long words
    wordContainer.classList.remove("long-word", "very-long-word");
    if (currentWord.length > 14) {
      wordContainer.classList.add("very-long-word");
    } else if (currentWord.length > 10) {
      wordContainer.classList.add("long-word");
    }
    
    for (let i = 0; i < currentWord.length; i++) {
      const char = currentWord[i];
      const slot = document.createElement("span");
      
      if (char === " " || char === "-") {
        slot.className = "letter-space";
        slot.innerHTML = char === " " ? "&nbsp;" : "-";
      } else {
        if (guessedLetters.has(char)) {
          slot.textContent = char;
          // Apply neon styling colors based on whether it was pre-revealed or player guessed
          if (partialStartLetters.has(char)) {
            slot.className = "letter-slot partial-start";
          } else {
            slot.className = "letter-slot revealed";
          }
        } else {
          slot.className = "letter-slot";
          slot.textContent = "";
        }
      }
      wordContainer.appendChild(slot);
    }
  }

  // --- Lives Indicators (Hearts) ---
  function updateLivesUI() {
    gameLives.innerHTML = "";
    const maxLives = 7;
    
    for (let i = 1; i <= maxLives; i++) {
      const heartIcon = document.createElement("div");
      if (i <= lives) {
        // Red neon heart filled
        heartIcon.innerHTML = `
          <svg class="heart-svg" viewBox="0 0 24 24">
            <path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        `;
      } else {
        // Hollow gray heart
        heartIcon.innerHTML = `
          <svg class="heart-svg lost" viewBox="0 0 24 24">
            <path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        `;
      }
      gameLives.appendChild(heartIcon.firstElementChild);
    }
  }

  // --- Hint Reveal Controller ---
  function revealHint() {
    if (hintRevealed) return;
    
    hintRevealed = true;
    btnHint.classList.add("hidden");
    
    hintText.textContent = currentWordObj.hint;
    hintText.classList.remove("hidden");
  }

  // --- Guess Processor Engine ---
  function processGuess(letter) {
    if (guessedLetters.has(letter) || lives <= 0) return;

    guessedLetters.add(letter);
    const keyBtn = keyboardContainer.querySelector(`.key[data-key="${letter}"]`);

    if (currentWord.includes(letter)) {
      // CORRECT GUESS
      if (keyBtn) keyBtn.classList.add("correct");
      window.AudioEngine.playCorrect();
      
      renderWordBlanks();
      checkWinCondition();
    } else {
      // INCORRECT GUESS
      if (keyBtn) keyBtn.classList.add("incorrect");
      lives--;
      
      // Update SVG hangman drawing
      const partIndex = 7 - lives - 1;
      if (partIndex >= 0 && partIndex < HANGMAN_PARTS.length) {
        document.getElementById(HANGMAN_PARTS[partIndex]).classList.add("visible");
      }

      window.AudioEngine.playIncorrect();
      triggerHaptic(100);
      shakeDevice();
      updateLivesUI();
      
      checkLossCondition();
    }
  }

  // --- Win Check ---
  function checkWinCondition() {
    // Check if all letters have been guessed
    const alphabetOnly = currentWord.replace(/[^A-Z]/g, "");
    const allGuessed = [...alphabetOnly].every(char => guessedLetters.has(char));

    if (allGuessed) {
      // Delay transition to win screen slightly for positive reinforcement popups
      setTimeout(() => {
        handleWin();
      }, 600);
    }
  }

  // --- Loss Check ---
  function checkLossCondition() {
    if (lives <= 0) {
      setTimeout(() => {
        handleLoss();
      }, 600);
    }
  }

  // --- Win Level Success ---
  function handleWin() {
    streak++;
    
    // Score updates: base 100 for win, +20 bonus if hints were avoided!
    let pointsGained = 100;
    if (!hintRevealed) {
      pointsGained += 20;
    }
    // Bonus for advanced difficulty
    if (selectedDifficulty === "advanced") pointsGained += 30;
    else if (selectedDifficulty === "hard") pointsGained += 15;
    
    score += pointsGained;

    window.AudioEngine.playWin();
    triggerHaptic([100, 50, 100]);
    saveLocalStats();

    // Launch confetti celebration!
    spawnConfetti();

    // Populate Game Over screen stats
    gameoverScreen.classList.remove("lost-state");
    resultStatusBadge.textContent = "WINNER";
    resultTitle.textContent = "LEVEL COMPLETE!";
    resultMessage.textContent = `You saved the man! +${pointsGained} points earned.`;
    resultPointsGained.textContent = `+${pointsGained}`;
    resultStreakValue.textContent = streak;
    resultFinalLevel.textContent = `Level ${level}`;
    
    resultCorrectWord.textContent = currentWord;
    resultWordDefinition.textContent = currentWordObj.hint;

    btnNext.textContent = "PLAY NEXT WORD";

    showScreen(gameoverScreen);
  }

  // --- Confetti Burst Effect ---
  function spawnConfetti() {
    const container = document.createElement("div");
    container.className = "confetti-container";
    shell.appendChild(container);

    const colors = ["#ff007f", "#00f0ff", "#39ff14", "#ffb700", "#bf6eff", "#ff6b6b"];
    for (let i = 0; i < 40; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.left = Math.random() * 100 + "%";
      piece.style.top = Math.random() * 30 + "%";
      piece.style.animationDelay = Math.random() * 0.5 + "s";
      piece.style.width = (Math.random() * 6 + 4) + "px";
      piece.style.height = (Math.random() * 6 + 4) + "px";
      container.appendChild(piece);
    }

    setTimeout(() => {
      container.remove();
    }, 2500);
  }

  // --- Loss Level Failure ---
  function handleLoss() {
    window.AudioEngine.playLoss();
    triggerHaptic([200, 100, 200]);
    saveLocalStats();

    // Populate Game Over screen stats
    gameoverScreen.classList.add("lost-state");
    resultStatusBadge.textContent = "GAME OVER";
    resultTitle.textContent = "THE MAN HUNG!";
    resultMessage.textContent = `You ran out of lives. Better luck next word!`;
    resultPointsGained.textContent = "+0";
    resultStreakValue.textContent = "0";
    resultFinalLevel.textContent = `Level ${level}`;
    
    resultCorrectWord.textContent = currentWord;
    resultWordDefinition.textContent = currentWordObj.hint;

    // Reset session stats on full loss
    streak = 0;
    
    btnNext.textContent = "TRY AGAIN";

    showScreen(gameoverScreen);
  }

  // --- Play Next Level ---
  function loadNextLevel() {
    level++;
    loadWordLevel();
  }

  // --- Start the App! ---
  initApp();
});

// ==========================================================================
// PARTICLE BACKGROUND SYSTEM
// ==========================================================================
(function particleBackground() {
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  
  let particles = [];
  const PARTICLE_COUNT = 50;
  const COLORS = [
    "rgba(0, 240, 255, 0.25)",
    "rgba(255, 0, 127, 0.2)",
    "rgba(57, 255, 20, 0.15)",
    "rgba(255, 183, 0, 0.15)"
  ];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.5 + 0.2
    };
  }

  function init() {
    resize();
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle());
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      // Wrap around screen edges
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
    });

    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  init();
  draw();
})();
