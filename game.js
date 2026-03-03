// ===== Puzzle Master - Enhanced Sliding Puzzle Game =====

// ===== Configuration & Constants =====
const CONFIG = {
  TILE_SIZE: { 3: 110, 4: 88, 5: 72 },
  FONT_SIZE: { 3: '2rem', 4: '1.6rem', 5: '1.2rem' },
  ANIMATION_DURATION: 200,
  SAVE_KEY: 'puzzle_master_save_data',
  ACHIEVEMENTS_KEY: 'puzzle_master_achievements'
};

// ===== Game State =====
const state = {
  gridSize: 3,
  tiles: [],
  emptyIndex: 0,
  moves: 0,
  seconds: 0,
  timerID: null,
  gameActive: false,
  gameMode: 'classic',
  difficulty: 'easy',
  paused: false,
  moveHistory: [],
  bestScores: {},
  statistics: {
    totalGames: 0,
    wins: 0,
    totalTime: 0,
    totalMoves: 0,
    modeStats: {
      classic: { games: 0, wins: 0, bestTime: Infinity, bestMoves: Infinity },
      'time-attack': { games: 0, wins: 0, bestTime: Infinity, bestMoves: Infinity },
      'moves-challenge': { games: 0, wins: 0, bestTime: Infinity, bestMoves: Infinity },
      'picture-puzzle': { games: 0, wins: 0, bestTime: Infinity, bestMoves: Infinity },
      'daily-challenge': { games: 0, wins: 0, bestTime: Infinity, bestMoves: Infinity }
    },
    weeklyGames: { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 }
  },
  settings: {
    sound: true,
    vibration: true,
    animations: true,
    autosave: true,
    theme: 'dark',
    tileStyle: 'gradient',
    colorblind: false
  },
  achievements: [
    { id: 'first_win', title: 'First Win', desc: 'Win your first game', icon: '🏆', target: 1, progress: 0, reward: 100 },
    { id: 'ten_wins', title: 'Puzzle Master', desc: 'Win 10 games', icon: '🎖️', target: 10, progress: 0, reward: 500 },
    { id: 'speedster', title: 'Speedster', desc: 'Solve a 3x3 in under 30 seconds', icon: '⚡', target: 30, progress: 0, reward: 200 },
    { id: 'efficient', title: 'Efficient', desc: 'Solve a 3x3 in under 50 moves', icon: '🎯', target: 50, progress: 0, reward: 200 },
    { id: 'hardcore', title: 'Hardcore', desc: 'Win 5 games on Hard difficulty', icon: '💀', target: 5, progress: 0, reward: 300 },
    { id: 'time_attack', title: 'Time Attacker', desc: 'Complete 5 Time Attack games', icon: '⏱️', target: 5, progress: 0, reward: 250 },
    { id: 'moves_challenge', title: 'Moves Master', desc: 'Complete 5 Moves Challenge games', icon: '🔢', target: 5, progress: 0, reward: 250 },
    { id: 'daily_streak', title: 'Daily Player', desc: 'Play for 7 consecutive days', icon: '📅', target: 7, progress: 0, reward: 1000 },
    { id: 'perfect_game', title: 'Perfect Game', desc: 'Solve without any hints', icon: '✨', target: 1, progress: 0, reward: 400 },
    { id: 'all_modes', title: 'Explorer', desc: 'Complete all game modes', icon: '🗺️', target: 4, progress: 0, reward: 600 },
    { id: 'speed_demon', title: 'Speed Demon', desc: 'Solve any puzzle in under 15 seconds', icon: '🚀', target: 15, progress: 0, reward: 300 },
    { id: 'move_minimizer', title: 'Move Minimizer', desc: 'Solve a 3x3 in under 30 moves', icon: '📏', target: 30, progress: 0, reward: 300 },
    { id: 'night_owl', title: 'Night Owl', desc: 'Play between 10 PM - 6 AM', icon: '🦉', target: 1, progress: 0, reward: 150 },
    { id: 'early_bird', title: 'Early Bird', desc: 'Play between 6 AM - 9 AM', icon: '🐦', target: 1, progress: 0, reward: 150 },
    { id: 'marathon_player', title: 'Marathon Player', desc: 'Play 10 games in one session', icon: '🏃', target: 10, progress: 0, reward: 800 }
  ],
  rewards: {
    totalPoints: 0,
    dailyBonus: 0,
    streakBonus: 0,
    lastLoginDate: '',
    bonusMultiplier: 1.0,
    specialRewards: []
  },
  // Daily challenge storage
  dailyChallenges: {},
  dailyChallengeDate: '',
  dailyCompleted: false
};

// ===== DOM Elements =====
let elements = {};

function initializeElements() {
  try {
    elements = {
      // Screens
      homeScreen: document.getElementById('home-screen'),
      gameScreen: document.getElementById('game-screen'),
      settingsScreen: document.getElementById('settings-screen'),
      statsScreen: document.getElementById('stats-screen'),
      achievementsScreen: document.getElementById('achievements-screen'),
      
      // Home Screen Elements
      totalGames: document.getElementById('total-games'),
      bestTime: document.getElementById('best-time'),
      winRate: document.getElementById('win-rate'),
      modeCards: document.querySelectorAll('.mode-card'),
      
      // Game Screen Elements
      currentMode: document.getElementById('current-mode'),
      currentDifficulty: document.getElementById('current-difficulty'),
      movesCount: document.getElementById('moves-count'),
      timerDisplay: document.getElementById('timer-display'),
      bestScore: document.getElementById('best-score'),
      gameBoard: document.getElementById('game-board'),
      winOverlay: document.getElementById('win-overlay'),
      winStatsText: document.getElementById('win-stats-text'),
      pauseOverlay: document.getElementById('pause-overlay'),
      difficultyButtons: document.querySelectorAll('.diff-btn'),
      
  // Control Buttons
  settingsBtn: document.getElementById('settings-btn'),
  statsBtn: document.getElementById('stats-btn'),
  pauseBtn: document.getElementById('pause-btn'),
  undoBtn: document.getElementById('undo-btn'),
  hintBtn: document.getElementById('hint-btn'),
  shuffleBtn: document.getElementById('shuffle-btn'),
  changeImageBtn: document.getElementById('change-image-btn'),
  playAgainBtn: document.getElementById('play-again-btn'),
  nextPuzzleBtn: document.getElementById('next-puzzle-btn'),
  resumeBtn: document.getElementById('resume-btn'),
  restartBtn: document.getElementById('restart-btn'),
  mainMenuBtn: document.getElementById('main-menu-btn'),
  settingsGameBtn: document.getElementById('settings-game-btn'),
      
      // Settings Elements
      themeSelect: document.getElementById('theme-select'),
      tileStyleSelect: document.getElementById('tile-style-select'),
      soundToggle: document.getElementById('sound-toggle'),
      vibrationToggle: document.getElementById('vibration-toggle'),
      animationsToggle: document.getElementById('animations-toggle'),
      autosaveToggle: document.getElementById('autosave-toggle'),
      colorblindToggle: document.getElementById('colorblind-toggle'),
      resetProgressBtn: document.getElementById('reset-progress-btn'),
      exportDataBtn: document.getElementById('export-data-btn'),
      
      // Statistics Elements
      statTotalGames: document.getElementById('stat-total-games'),
      statWinRate: document.getElementById('stat-win-rate'),
      statBestTime: document.getElementById('stat-best-time'),
      statBestMoves: document.getElementById('stat-best-moves'),
      chartBars: document.querySelectorAll('.chart-bar'),
      statClassic: document.getElementById('stat-classic'),
      statTimeAttack: document.getElementById('stat-time-attack'),
      statMovesChallenge: document.getElementById('stat-moves-challenge'),
      statPicturePuzzle: document.getElementById('stat-picture-puzzle'),
      
      // Achievements Elements
      achievementsGrid: document.getElementById('achievements-grid'),
      achievementsCompleted: document.getElementById('achievements-completed'),
      achievementsTotal: document.getElementById('achievements-total'),
      achievementProgress: document.getElementById('achievement-progress'),
      
      // Toast Container
      toastContainer: document.getElementById('toast-container')
    };
    
    // Verify critical elements exist
    const criticalElements = [
      'homeScreen', 'gameScreen', 'gameBoard', 'toastContainer'
    ];
    
    for (const elementName of criticalElements) {
      if (!elements[elementName]) {
        throw new Error(`Critical element ${elementName} not found`);
      }
    }
    
    console.log('Elements initialized successfully');
    return true;
  } catch (error) {
    console.error('Error initializing elements:', error);
    return false;
  }
}

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
  try {
    // Initialize DOM elements first
    initializeElements();
    
    loadGameData();
    checkDailyBonus(); // Check for daily login bonus
    initializeEventListeners();
    renderAchievements();
    updateStatistics();
    updateTheme();
    hideLoadingScreen();
    
    // Start with home screen
    showScreen('home-screen');
    
    console.log('Puzzle Master initialized successfully');
  } catch (error) {
    console.error('Error initializing game:', error);
    // Fallback: hide loading and show home screen
    hideLoadingScreen();
    showScreen('home-screen');
  }
});

// ===== Core Game Logic =====
function initGame(mode = 'classic', difficulty = 'easy') {
  state.gameMode = mode;
  state.difficulty = difficulty;
  state.gridSize = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 4 : 5;
  state.tiles = [];
  state.emptyIndex = 0;
  state.moves = 0;
  state.seconds = 0;
  state.gameActive = false;
  state.paused = false;
  state.moveHistory = [];
  
  clearInterval(state.timerID);
  
  // Update UI
  updateGameModeDisplay();
  updateDifficultyDisplay();
  updateMovesDisplay();
  updateTimerDisplay();
  updateBestScoreDisplay();
  hideOverlays();
  
  // Generate puzzle
  generateSolvablePuzzle();
  renderBoard();
  
  // Apply picture mode styling if in picture-puzzle mode
  if (state.gameMode === 'picture-puzzle') {
    applyPicturePuzzle();
  }
  
  updateCorrectHighlights();
  
  // Start timer on first move
  state.gameActive = false;
}

function generateSolvablePuzzle() {
  const n = state.gridSize;
  const total = n * n;
  
  // Start from solved state
  state.tiles = Array.from({ length: total }, (_, i) => i);
  state.emptyIndex = 0;
  
  // Perform many random valid moves to shuffle
  const steps = total * 100;
  let empty = 0;
  
  for (let i = 0; i < steps; i++) {
    const neighbors = getNeighbors(empty, n);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [state.tiles[empty], state.tiles[pick]] = [state.tiles[pick], state.tiles[empty]];
    empty = pick;
  }
  
  // Ensure it's not already solved
  if (isSolved()) {
    // Make one more move
    const neighbors = getNeighbors(empty, n);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [state.tiles[empty], state.tiles[pick]] = [state.tiles[pick], state.tiles[empty]];
  }
  
  state.emptyIndex = state.tiles.indexOf(0);
}

// ===== Daily Challenge Utilities =====
// deterministic pseudo-random generator from string seed
function seededRandom(seed) {
  let x = 0;
  for (let i = 0; i < seed.length; i++) {
    x = (x * 31 + seed.charCodeAt(i)) % 233280;
  }
  return function() {
    x = (x * 9301 + 49297) % 233280;
    return x / 233280;
  };
}

function generateDailyPuzzle() {
  const n = state.gridSize;
  const total = n * n;
  state.tiles = Array.from({ length: total }, (_, i) => i);
  state.emptyIndex = 0;

  const steps = total * 100;
  const seed = state.dailyChallengeDate || new Date().toISOString().split('T')[0];
  const rng = seededRandom(seed);
  let empty = 0;

  for (let i = 0; i < steps; i++) {
    const neighbors = getNeighbors(empty, n);
    const pick = neighbors[Math.floor(rng() * neighbors.length)];
    [state.tiles[empty], state.tiles[pick]] = [state.tiles[pick], state.tiles[empty]];
    empty = pick;
  }

  if (isSolved()) {
    const neighbors = getNeighbors(empty, n);
    const pick = neighbors[Math.floor(rng() * neighbors.length)];
    [state.tiles[empty], state.tiles[pick]] = [state.tiles[pick], state.tiles[empty]];
  }

  state.emptyIndex = state.tiles.indexOf(0);
}

function startDailyChallenge() {
  const today = new Date().toISOString().split('T')[0];
  state.dailyChallengeDate = today;
  state.dailyCompleted = false;
  state.gameMode = 'daily-challenge';
  state.difficulty = 'medium';
  // remove any previous mode-specific body classes
  document.body.classList.remove('time-attack-mode');
  state.gridSize = 4;
  state.moves = 0;
  state.seconds = 0;
  state.gameActive = false;
  state.paused = false;
  state.moveHistory = [];
  clearInterval(state.timerID);

  updateGameModeDisplay();
  updateDifficultyDisplay();
  updateMovesDisplay();
  updateTimerDisplay();
  updateBestScoreDisplay();
  hideOverlays();

  generateDailyPuzzle();
  renderBoard();
  updateCorrectHighlights();
  updateDailyRecordDisplay();
}

function handleDailyChallengeClick() {
  const today = new Date().toISOString().split('T')[0];
  const record = state.dailyChallenges[today];
  if (record && !confirm("You've already completed today's challenge. Replay puzzle?")) {
    return;
  }
  startDailyChallenge();
  showScreen('game-screen');
}

function updateDailyRecordDisplay() {
  const display = document.getElementById('daily-record');
  const btn = document.getElementById('daily-challenge-btn');
  if (!display) return;
  const today = new Date().toISOString().split('T')[0];
  const record = state.dailyChallenges[today];
  if (record) {
    const m = String(Math.floor(record.seconds / 60)).padStart(2, '0');
    const s = String(record.seconds % 60).padStart(2, '0');
    display.textContent = `Last: ${record.moves} moves · ${m}:${s}`;
    if (btn) {
      btn.classList.add('completed');
      const iconSpan = btn.querySelector('.btn-icon');
      if (iconSpan) iconSpan.textContent = '✔️';
    }
  } else {
    display.textContent = '';
    if (btn) {
      btn.classList.remove('completed');
      const iconSpan = btn.querySelector('.btn-icon');
      if (iconSpan) iconSpan.textContent = '📅';
    }
  }
}


function handleTileClick(index) {
  if (!state.gameActive) {
    startTimer();
    state.gameActive = true;
    state.statistics.totalGames++;
  }
  
  if (!state.gameActive || state.paused) return;
  
  const neighbors = getNeighbors(state.emptyIndex, state.gridSize);
  if (!neighbors.includes(index)) return;
  
  // Save to history for undo
  state.moveHistory.push({
    tiles: [...state.tiles],
    emptyIndex: state.emptyIndex,
    moves: state.moves,
    seconds: state.seconds
  });
  
  // Limit history to prevent memory issues
  if (state.moveHistory.length > 100) {
    state.moveHistory.shift();
  }
  
  // Make the move
  [state.tiles[state.emptyIndex], state.tiles[index]] = [state.tiles[index], state.tiles[state.emptyIndex]];
  state.emptyIndex = index;
  
  // Update moves based on game mode
  if (state.gameMode === 'moves-challenge') {
    state.moves--; // Count down in Moves Challenge mode
  } else {
    state.moves++; // Count up in other modes
  }
  
  // Check move limit for Moves Challenge mode (after updating moves)
  if (state.gameMode === 'moves-challenge' && state.moveLimit && state.moves <= 0) {
    showToast(`Game Over! You ran out of moves.`, 'error');
    state.gameActive = false;
    clearInterval(state.timerID);
    setTimeout(() => showScreen('home-screen'), 2000);
    return;
  }
  
  updateMovesDisplay();
  playSound('move');
  renderBoard();
  
  // Reapply picture styling after rendering if in picture mode
  // Only update the tile positions, don't change the image
  if (state.gameMode === 'picture-puzzle') {
    updatePicturePuzzleTiles();
  }
  
  updateCorrectHighlights();
  
  // Check for win
  if (isSolved()) {
    onWin();
  }
}

function isSolved() {
  for (let i = 0; i < state.tiles.length - 1; i++) {
    if (state.tiles[i] !== i + 1) return false;
  }
  return state.tiles[state.tiles.length - 1] === 0;
}

function getNeighbors(index, n) {
  const row = Math.floor(index / n);
  const col = index % n;
  const neighbors = [];
  
  if (row > 0) neighbors.push(index - n);
  if (row < n - 1) neighbors.push(index + n);
  if (col > 0) neighbors.push(index - 1);
  if (col < n - 1) neighbors.push(index + 1);
  
  return neighbors;
}

// ===== Game Modes =====
function startGameMode(mode, difficulty) {
  if (mode === 'daily-challenge') {
    handleDailyChallengeClick();
    return;
  }

  showScreen('game-screen');
  initGame(mode, difficulty);
  
  // Clean up any existing pattern displays
  cleanupPicturePattern();
  
  // Special mode logic
  switch (mode) {
    case 'time-attack':
      // Set time limits based on difficulty (counting down from these values)
      const timeLimits = { easy: 20, medium: 50, hard: 100 };
      state.timeLimit = timeLimits[difficulty];
      startCountdown(state.timeLimit);
      showToast(`Time Attack: ${state.timeLimit} seconds to solve!`, 'info');
      // Add time pressure visual effects
      document.body.classList.add('time-attack-mode');
      break;
    case 'moves-challenge':
      // Set move limits based on difficulty (counting down from these values)
      const moveLimits = { easy: 25, medium: 50, hard: 100 };
      state.moveLimit = moveLimits[difficulty];
      state.moves = state.moveLimit; // Start from the limit and count down
      showToast(`Moves Challenge: ${state.moveLimit} moves max!`, 'warning');
      // Add move counter warning
      if (elements.movesCount) {
        elements.movesCount.style.color = '#f59e0b';
      }
      updateMovesDisplay(); // Update display to show starting moves
      break;
    case 'picture-puzzle':
      // Enable picture mode with actual images
      state.pictureMode = true;
      showToast('Picture Puzzle: Match the picture!', 'info');
      applyPicturePuzzle();
      break;
    default:
      // For non-picture modes, ensure picture mode is disabled
      state.pictureMode = false;
      break;
  }
}

// ===== Picture Puzzle Mode =====
function applyPicturePuzzle() {
  // Select a random image from the pisc.puzzle folder
  const images = [
    'pisc.puzzle/download (1).jpg',
    'pisc.puzzle/download (2).jpg',
    'pisc.puzzle/download (3).jpg',
    'pisc.puzzle/download (4).jpg',
    'pisc.puzzle/download (5).jpg',
    'pisc.puzzle/download (6).jpg',
    'pisc.puzzle/download (7).jpg',
    'pisc.puzzle/download (8).jpg',
    'pisc.puzzle/download (9).jpg',
    'pisc.puzzle/images (1).jpg',
    'pisc.puzzle/images (2).jpg',
    'pisc.puzzle/images (3).jpg',
    'pisc.puzzle/images (4).jpg',
    'pisc.puzzle/images (5).jpg',
    'pisc.puzzle/images (6).jpg',
    'pisc.puzzle/images (7).jpg',
    'pisc.puzzle/images (8).jpg',
    'pisc.puzzle/images (9).jpg'
  ];
  
  const randomImage = images[Math.floor(Math.random() * images.length)];
  
  // Store the image for later reference
  state.currentPicture = randomImage;
  
  // Add picture puzzle mode class to body for CSS styling
  document.body.classList.add('picture-puzzle-mode');
  
  // Update tile rendering to show image pieces
  const tileEls = elements.gameBoard.querySelectorAll('.tile');
  const n = state.gridSize;
  
  tileEls.forEach((tile) => {
    const idx = parseInt(tile.dataset.index);
    const tileValue = state.tiles[idx];
    
    if (tileValue === 0) {
      // Empty tile - hide it
      tile.style.backgroundImage = 'none';
      tile.style.backgroundColor = 'transparent';
      tile.textContent = '';
    } else {
      // For each tile, calculate which part of the image should be displayed
      // based on the tile's VALUE (where it came from), not its current position
      const sourcePieceIndex = tileValue - 1; // The piece this tile contains
      const sourceRow = Math.floor(sourcePieceIndex / n);
      const sourceCol = sourcePieceIndex % n;
      
      // Calculate background position to show the correct image segment
      const bgX = (sourceCol / n) * 100;
      const bgY = (sourceRow / n) * 100;
      
      // Apply the image as a background
      tile.style.backgroundImage = `url('${randomImage}')`;
      tile.style.backgroundSize = `${n * 100}% ${n * 100}%`;
      tile.style.backgroundPosition = `${bgX}% ${bgY}%`;
      tile.style.backgroundRepeat = 'no-repeat';
      tile.style.backgroundColor = 'rgba(31, 41, 55, 0.5)';
      tile.style.color = 'transparent';
      tile.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.3)';
      tile.style.border = '2px solid rgba(255, 255, 255, 0.2)';
      
      // Hide the number text
      tile.textContent = '';
    }
  });
  
  // Add a reference panel showing the target complete image
  const existingReference = document.querySelector('.puzzle-reference');
  if (existingReference) {
    existingReference.remove();
  }
  
  const referencePanel = document.createElement('div');
  referencePanel.className = 'puzzle-reference';
  referencePanel.innerHTML = `
    <div class="reference-label">Target Image</div>
    <div class="reference-preview">
      <img src="${randomImage}" alt="Target Image" class="target-image" />
    </div>
  `;
  
  if (elements.gameBoard.parentElement) {
    elements.gameBoard.parentElement.appendChild(referencePanel);
  }
}

function updatePicturePuzzleTiles() {
  // Update tile positions without changing the image
  const tileEls = elements.gameBoard.querySelectorAll('.tile');
  const n = state.gridSize;
  
  tileEls.forEach((tile) => {
    const idx = parseInt(tile.dataset.index);
    const tileValue = state.tiles[idx];
    
    if (tileValue === 0) {
      // Empty tile - hide it
      tile.style.backgroundImage = 'none';
      tile.style.backgroundColor = 'transparent';
      tile.textContent = '';
    } else {
      // For each tile, calculate which part of the image should be displayed
      // based on the tile's VALUE (where it came from), not its current position
      const sourcePieceIndex = tileValue - 1; // The piece this tile contains
      const sourceRow = Math.floor(sourcePieceIndex / n);
      const sourceCol = sourcePieceIndex % n;
      
      // Calculate background position to show the correct image segment
      const bgX = (sourceCol / n) * 100;
      const bgY = (sourceRow / n) * 100;
      
      // Update the background position to show the correct image segment
      // Keep the same image, just update the position
      tile.style.backgroundPosition = `${bgX}% ${bgY}%`;
      tile.style.backgroundColor = 'rgba(31, 41, 55, 0.5)';
      tile.style.color = 'transparent';
      tile.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.3)';
      tile.style.border = '2px solid rgba(255, 255, 255, 0.2)';
      
      // Hide the number text
      tile.textContent = '';
    }
  });
}

function applyPicturePattern() {
  // Create a visual pattern on the tiles
  const tileEls = elements.gameBoard.querySelectorAll('.tile:not(.empty)');
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  
  tileEls.forEach((tile, index) => {
    // Create a gradient pattern based on position
    const row = Math.floor(index / state.gridSize);
    const col = index % state.gridSize;
    
    // Create diagonal stripe pattern
    const angle = (row + col) % 2 === 0 ? '45deg' : '135deg';
    const color1 = colors[(row + col) % colors.length];
    const color2 = colors[(row + col + 1) % colors.length];
    
    tile.style.background = `linear-gradient(${angle}, ${color1}, ${color2})`;
    tile.style.color = '#ffffff';
    tile.style.fontWeight = 'bold';
    tile.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.3)';
    
    // Remove the number text for picture mode
    tile.textContent = '';
    
    // Add a subtle pattern or texture to make it look like a picture piece
    tile.style.backgroundSize = '200% 200%';
    tile.style.backgroundPosition = 'center';
    tile.style.backgroundRepeat = 'no-repeat';
    
    // Add a subtle border to define the picture pieces
    tile.style.border = '2px solid rgba(255, 255, 255, 0.3)';
  });
  
  // Add a "solved" pattern reference
  const solvedPattern = document.createElement('div');
  solvedPattern.className = 'solved-pattern';
  solvedPattern.innerHTML = `
    <div class="pattern-label">Target Pattern</div>
    <div class="pattern-preview">
      ${createPatternPreview()}
    </div>
  `;
  
  if (elements.gameBoard.parentElement) {
    elements.gameBoard.parentElement.appendChild(solvedPattern);
  }
}

function createPatternPreview() {
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
  let preview = '';
  
  for (let i = 0; i < 9; i++) {
    const color = colors[i % colors.length];
    preview += `<div class="pattern-tile" style="background: ${color}"></div>`;
  }
  
  return preview;
}

function cleanupPicturePattern() {
  // Remove any existing pattern displays
  const existingPattern = document.querySelector('.puzzle-reference');
  if (existingPattern) {
    existingPattern.remove();
  }
  
  // Remove picture puzzle mode class
  document.body.classList.remove('picture-puzzle-mode');
  
  // Reset tile styles to default
  const tileEls = elements.gameBoard?.querySelectorAll('.tile:not(.empty)');
  if (tileEls) {
    tileEls.forEach(tile => {
      tile.style.background = '';
      tile.style.color = '';
      tile.style.fontWeight = '';
      tile.style.boxShadow = '';
      tile.style.border = '';
      tile.style.backgroundSize = '';
      tile.style.backgroundPosition = '';
      tile.style.backgroundRepeat = '';
    });
  }
}

function startCountdown(seconds) {
  let timeLeft = seconds;
  state.timeLeft = timeLeft; // Store remaining time in state
  
  const countdown = setInterval(() => {
    if (!state.gameActive || state.paused) return;
    
    timeLeft--;
    state.timeLeft = timeLeft;
    updateTimerDisplay();
    
    // Visual warning when time is low
    if (timeLeft <= 10) {
      elements.timerDisplay.style.color = '#ef4444';
      if (timeLeft % 2 === 0) {
        elements.gameBoard.style.borderColor = '#ef4444';
      } else {
        elements.gameBoard.style.borderColor = 'rgba(255,255,255,0.1)';
      }
    }
    
    if (timeLeft <= 0) {
      clearInterval(countdown);
      onTimeUp();
    }
  }, 1000);
}

function onTimeUp() {
  state.gameActive = false;
  clearInterval(state.timerID);
  
  showToast('Time\'s up! Game over.', 'error');
  
  // Show restart option
  setTimeout(() => {
    showScreen('home-screen');
  }, 2000);
}

// ===== Timer & Moves =====
function startTimer() {
  state.timerID = setInterval(() => {
    if (state.gameActive && !state.paused) {
      state.seconds++;
      updateTimerDisplay();
    }
  }, 1000);
}

function updateTimerDisplay() {
  // For Time Attack mode, show countdown
  if (state.gameMode === 'time-attack' && state.timeLeft !== undefined) {
    const m = String(Math.floor(state.timeLeft / 60)).padStart(2, '0');
    const s = String(state.timeLeft % 60).padStart(2, '0');
    elements.timerDisplay.textContent = `${m}:${s}`;
  } else {
    // For other modes, show elapsed time
    const m = String(Math.floor(state.seconds / 60)).padStart(2, '0');
    const s = String(state.seconds % 60).padStart(2, '0');
    elements.timerDisplay.textContent = `${m}:${s}`;
  }
  
  elements.timerDisplay.style.color = '#f8fafc'; // Reset color
  elements.gameBoard.style.borderColor = 'rgba(255,255,255,0.1)'; // Reset border
}

function updateMovesDisplay() {
  elements.movesCount.textContent = state.moves;
}

function updateBestScoreDisplay() {
  const key = `${state.gridSize}x${state.gridSize}_${state.gameMode}`;
  const best = state.bestScores[key];
  
  if (best) {
    const m = String(Math.floor(best.seconds / 60)).padStart(2, '0');
    const s = String(best.seconds % 60).padStart(2, '0');
    elements.bestScore.textContent = `${best.moves} moves · ${m}:${s}`;
  } else {
    elements.bestScore.textContent = '--';
  }
}

// ===== Board Rendering =====
function renderBoard() {
  const n = state.gridSize;
  const tileSize = CONFIG.TILE_SIZE[n] || 72;
  const gap = 8;
  const boardSize = tileSize * n + gap * (n - 1) + 32;

  elements.gameBoard.style.gridTemplateColumns = `repeat(${n}, ${tileSize}px)`;
  elements.gameBoard.style.width = `${boardSize}px`;
  elements.gameBoard.style.height = `${boardSize}px`;

  elements.gameBoard.innerHTML = '';

  state.tiles.forEach((val, idx) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.dataset.index = idx;
    tile.dataset.value = val;

    tile.style.width = `${tileSize}px`;
    tile.style.height = `${tileSize}px`;
    tile.style.fontSize = CONFIG.FONT_SIZE[n] || '1.2rem';

    if (val === 0) {
      tile.classList.add('empty');
    } else {
      // Always show numbers in non-picture modes
      if (state.gameMode !== 'picture-puzzle') {
        tile.textContent = val;
      } else {
        // In picture mode, clear any existing text
        tile.textContent = '';
      }
      tile.addEventListener('click', () => handleTileClick(idx));
      
      // Add animation class if enabled
      if (state.settings.animations) {
        tile.classList.add('slide-anim');
      }
    }

    elements.gameBoard.appendChild(tile);
  });
  
  // Apply picture puzzle styling if in picture mode
  if (state.gameMode === 'picture-puzzle') {
    applyPicturePuzzle();
  }
}

function updateCorrectHighlights() {
  const tileEls = elements.gameBoard.querySelectorAll('.tile:not(.empty)');
  tileEls.forEach(el => {
    const idx = parseInt(el.dataset.index);
    const val = state.tiles[idx];
    const correctPos = val - 1;
    
    if (idx === correctPos) {
      // Only add the class if it's not already there to prevent re-triggering animation
      if (!el.classList.contains('correct')) {
        el.classList.add('correct');
      }
    } else {
      el.classList.remove('correct');
    }
  });
}

// ===== Game Controls =====
function giveHint() {
  if (!state.gameActive || state.moves === 0) return;
  
  const neighbors = getNeighbors(state.emptyIndex, state.gridSize);
  let bestNeighbors = [];
  let bestScore = Infinity;

  // Find all neighbors with the best score
  neighbors.forEach(nIdx => {
    const val = state.tiles[nIdx];
    if (val === 0) return;
    
    const goalIdx = val - 1;
    const goalRow = Math.floor(goalIdx / state.gridSize);
    const goalCol = goalIdx % state.gridSize;
    const curRow = Math.floor(state.emptyIndex / state.gridSize);
    const curCol = state.emptyIndex % state.gridSize;
    const dist = Math.abs(goalRow - curRow) + Math.abs(goalCol - curCol);
    
    if (dist < bestScore) {
      bestScore = dist;
      bestNeighbors = [nIdx];
    } else if (dist === bestScore) {
      bestNeighbors.push(nIdx);
    }
  });

  // Remove hint from all tiles first
  const allTiles = elements.gameBoard.querySelectorAll('.tile:not(.empty)');
  allTiles.forEach(tile => {
    tile.classList.remove('hint');
  });

  // Add hint to best neighbors
  if (bestNeighbors.length > 0) {
    bestNeighbors.forEach(nIdx => {
      const tileEl = elements.gameBoard.querySelector(`.tile[data-index="${nIdx}"]`);
      if (tileEl) {
        tileEl.classList.add('hint');
        tileEl.addEventListener('animationend', () => tileEl.classList.remove('hint'), { once: true });
      }
    });
    playSound('hint');
  }
}

function undoMove() {
  if (state.moveHistory.length === 0 || !state.gameActive) return;
  
  const lastMove = state.moveHistory.pop();
  state.tiles = lastMove.tiles;
  state.emptyIndex = lastMove.emptyIndex;
  state.moves = lastMove.moves;
  state.seconds = lastMove.seconds;
  
  updateMovesDisplay();
  updateTimerDisplay();
  renderBoard();
  
  // Reapply picture styling after rendering if in picture mode
  if (state.gameMode === 'picture-puzzle') {
    applyPicturePuzzle();
  }
  
  updateCorrectHighlights();
  playSound('undo');
}

function pauseGame() {
  if (!state.gameActive) return;
  
  state.paused = true;
  clearInterval(state.timerID);
  elements.pauseOverlay.classList.remove('hidden');
  showToast('Game paused', 'info');
}

function resumeGame() {
  if (!state.paused) return;
  
  state.paused = false;
  startTimer();
  elements.pauseOverlay.classList.add('hidden');
  showToast('Game resumed', 'info');
}

function restartGame() {
  initGame(state.gameMode, state.difficulty);
  showToast('Game restarted', 'info');
}

function changePicturePuzzleImage() {
  if (state.gameMode !== 'picture-puzzle') return;
  
  // Show confirmation dialog
  if (!confirm('Change the picture and restart the game?')) {
    return;
  }
  
  // Restart the game with a new image
  initGame('picture-puzzle', state.difficulty);
  showToast('Picture changed! New puzzle generated.', 'info');
}

// ===== Win Logic =====
function onWin() {
  state.gameActive = false;
  clearInterval(state.timerID);
  state.statistics.wins++;
  
  // Update statistics
  const modeStats = state.statistics.modeStats[state.gameMode];
  modeStats.games++;
  modeStats.wins++;
  
  if (state.seconds < modeStats.bestTime) {
    modeStats.bestTime = state.seconds;
  }
  if (state.moves < modeStats.bestMoves) {
    modeStats.bestMoves = state.moves;
  }
  
  // Update weekly stats
  const day = new Date().toLocaleDateString('en-US', { weekday: 'short' });
  state.statistics.weeklyGames[day]++;
  
  // Check for new best
  const key = `${state.gridSize}x${state.gridSize}_${state.gameMode}`;
  const isNewBest = !state.bestScores[key] || 
                   state.moves < state.bestScores[key].moves ||
                   (state.moves === state.bestScores[key].moves && state.seconds < state.bestScores[key].seconds);
  
  if (isNewBest) {
    state.bestScores[key] = { moves: state.moves, seconds: state.seconds };
    updateBestScoreDisplay();
  }
  
  // If this was a daily challenge, record completion
  if (state.gameMode === 'daily-challenge' && state.dailyChallengeDate) {
    state.dailyCompleted = true;
    const today = state.dailyChallengeDate;
    state.dailyChallenges[today] = { moves: state.moves, seconds: state.seconds };
    updateDailyRecordDisplay();
  }
  
  // Check achievements
  checkAchievements();
  
  // Save data
  if (state.settings.autosave) {
    saveGameData();
  }
  
  // Show win overlay
  showWinOverlay();
}

function showWinOverlay() {
  const m = String(Math.floor(state.seconds / 60)).padStart(2, '0');
  const s = String(state.seconds % 60).padStart(2, '0');
  const isNewBest = state.bestScores[`${state.gridSize}x${state.gridSize}_${state.gameMode}`].moves === state.moves &&
                   state.bestScores[`${state.gridSize}x${state.gridSize}_${state.gameMode}`].seconds === state.seconds;
  
  elements.winStatsText.innerHTML = `
    Solved in <strong>${state.moves}</strong> moves · <strong>${m}:${s}</strong>
    ${isNewBest ? '<br><span style="color:#10b981">🏆 New Best!</span>' : ''}
  `;
  
  elements.winOverlay.classList.remove('hidden');
  playSound('win');
  
  // Celebrate correct tiles
  const tileEls = elements.gameBoard.querySelectorAll('.tile:not(.empty)');
  tileEls.forEach((el, i) => {
    setTimeout(() => el.classList.add('correct'), i * 50);
  });
}

// ===== Settings & Customization =====
function updateTheme() {
  // Set theme attributes
  document.documentElement.setAttribute('data-theme', state.settings.theme);
  document.documentElement.setAttribute('data-tile-style', state.settings.tileStyle);
  document.documentElement.setAttribute('data-colorblind', state.settings.colorblind);
  
  // Force reflow to ensure CSS variables are applied
  document.documentElement.style.display = 'none';
  document.documentElement.offsetHeight; // Trigger reflow
  document.documentElement.style.display = '';
}

function saveSettings() {
  localStorage.setItem('puzzle_master_settings', JSON.stringify(state.settings));
}

function loadSettings() {
  const saved = localStorage.getItem('puzzle_master_settings');
  if (saved) {
    state.settings = { ...state.settings, ...JSON.parse(saved) };
  }
  
  // Apply settings to UI
  elements.themeSelect.value = state.settings.theme;
  elements.tileStyleSelect.value = state.settings.tileStyle;
  elements.soundToggle.checked = state.settings.sound;
  elements.vibrationToggle.checked = state.settings.vibration;
  elements.animationsToggle.checked = state.settings.animations;
  elements.autosaveToggle.checked = state.settings.autosave;
  elements.colorblindToggle.checked = state.settings.colorblind;
  
  updateTheme();
}

// ===== Statistics & Achievements =====
function updateStatistics() {
  const winRate = state.statistics.totalGames > 0 
    ? Math.round((state.statistics.wins / state.statistics.totalGames) * 100) 
    : 0;
  
  // Update home screen stats
  elements.totalGames.textContent = state.statistics.totalGames;
  elements.bestTime.textContent = formatTime(getBestTime());
  elements.winRate.textContent = `${winRate}%`;
  
  // Update stats screen
  elements.statTotalGames.textContent = state.statistics.totalGames;
  elements.statWinRate.textContent = `${winRate}%`;
  elements.statBestTime.textContent = formatTime(getBestTime());
  elements.statBestMoves.textContent = getBestMoves().toString();
  
  // Update mode stats
  const modes = ['classic', 'time-attack', 'moves-challenge', 'picture-puzzle', 'daily-challenge'];
  modes.forEach(mode => {
    const stats = state.statistics.modeStats[mode];
    const element = elements[`stat${mode.replace('-', '')}`];
    if (element) {
      element.textContent = `${stats.games} games`;
    }
  });
  
  // Update weekly chart
  updateWeeklyChart();
  
  // Update daily challenge record display
  updateDailyRecordDisplay();
  
  // Update achievements
  renderAchievements();
}

function getBestTime() {
  let best = Infinity;
  Object.values(state.bestScores).forEach(score => {
    if (score.seconds < best) best = score.seconds;
  });
  return best === Infinity ? 0 : best;
}

function getBestMoves() {
  let best = Infinity;
  Object.values(state.bestScores).forEach(score => {
    if (score.moves < best) best = score.moves;
  });
  return best === Infinity ? 0 : best;
}

function formatTime(seconds) {
  if (seconds === 0) return '00:00';
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function updateWeeklyChart() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const maxGames = Math.max(...Object.values(state.statistics.weeklyGames), 1);
  
  days.forEach(day => {
    const bar = Array.from(elements.chartBars).find(el => el.dataset.day === day);
    if (bar) {
      const percentage = (state.statistics.weeklyGames[day] / maxGames) * 100;
      bar.style.height = `${Math.max(percentage, 10)}%`;
      bar.dataset.value = state.statistics.weeklyGames[day];
    }
  });
}

// ===== Achievements System =====
function checkAchievements() {
  // First win
  if (state.statistics.wins >= 1) {
    updateAchievementProgress('first_win', 1);
  }
  
  // Ten wins
  if (state.statistics.wins >= 10) {
    updateAchievementProgress('ten_wins', 10);
  }
  
  // Speedster (3x3 under 30 seconds)
  if (state.gridSize === 3 && state.seconds < 30) {
    updateAchievementProgress('speedster', state.seconds);
  }
  
  // Efficient (3x3 under 50 moves)
  if (state.gridSize === 3 && state.moves < 50) {
    updateAchievementProgress('efficient', state.moves);
  }
  
  // Hardcore (5 wins on hard)
  if (state.difficulty === 'hard' && state.statistics.modeStats[state.gameMode].wins >= 5) {
    updateAchievementProgress('hardcore', state.statistics.modeStats[state.gameMode].wins);
  }
  
  // Time Attack completion
  if (state.gameMode === 'time-attack') {
    updateAchievementProgress('time_attack', 1);
  }
  
  // Moves Challenge completion
  if (state.gameMode === 'moves-challenge') {
    updateAchievementProgress('moves_challenge', 1);
  }

  // Daily challenge completion and streak tracking
  if (state.gameMode === 'daily-challenge') {
    // record that we finished today's challenge
    updateAchievementProgress('daily_streak', state.rewards.streakBonus);
  }
  
  // Perfect game (no hints)
  // This would need tracking of hint usage
  
  // All modes completion
  const completedModes = Object.values(state.statistics.modeStats).filter(stats => stats.games > 0).length;
  if (completedModes >= 4) {
    updateAchievementProgress('all_modes', completedModes);
  }
  
  // Speed Demon (under 15 seconds)
  if (state.seconds < 15) {
    updateAchievementProgress('speed_demon', state.seconds);
  }
  
  // Move Minimizer (3x3 under 30 moves)
  if (state.gridSize === 3 && state.moves < 30) {
    updateAchievementProgress('move_minimizer', state.moves);
  }
  
  // Time-based achievements
  const hour = new Date().getHours();
  if (hour >= 22 || hour <= 6) {
    updateAchievementProgress('night_owl', 1);
  } else if (hour >= 6 && hour <= 9) {
    updateAchievementProgress('early_bird', 1);
  }
  
  // Marathon Player (10 games in session)
  const totalSessionGames = Object.values(state.statistics.modeStats).reduce((sum, stats) => sum + stats.games, 0);
  if (totalSessionGames >= 10) {
    updateAchievementProgress('marathon_player', totalSessionGames);
  }
  
  saveAchievements();
  renderAchievements();
}

function updateAchievementProgress(id, value) {
  const achievement = state.achievements.find(a => a.id === id);
  if (achievement && value > achievement.progress) {
    achievement.progress = value;
    
    // Check if achievement is completed
    if (achievement.progress >= achievement.target) {
      // Award points
      const points = achievement.reward || 100;
      state.rewards.totalPoints += points;
      
      showToast(`Achievement Unlocked: ${achievement.title}! +${points} points`, 'success');
      playSound('achievement');
      
      // Show celebration
      showAchievementCelebration(achievement);
    }
  }
}

// ===== Reward System =====
function calculateGameRewards() {
  let basePoints = 0;
  let bonusMultiplier = 1.0;
  
  // Base points based on difficulty
  switch (state.difficulty) {
    case 'easy': basePoints = 50; break;
    case 'medium': basePoints = 100; break;
    case 'hard': basePoints = 200; break;
  }
  
  // Time bonus (faster = more points)
  if (state.seconds < 30) bonusMultiplier += 0.5;
  else if (state.seconds < 60) bonusMultiplier += 0.25;
  
  // Move efficiency bonus
  const gridSize = state.gridSize;
  const optimalMoves = gridSize * gridSize * 2; // Rough estimate
  if (state.moves < optimalMoves) bonusMultiplier += 0.25;
  
  // Mode bonus
  if (state.gameMode === 'time-attack') bonusMultiplier += 0.2;
  if (state.gameMode === 'moves-challenge') bonusMultiplier += 0.2;
  if (state.gameMode === 'picture-puzzle') bonusMultiplier += 0.1;
  
  // Perfect game bonus (no hints)
  // This would need hint tracking implementation
  
  const totalPoints = Math.floor(basePoints * bonusMultiplier);
  state.rewards.totalPoints += totalPoints;
  
  return totalPoints;
}

function checkDailyBonus() {
  const today = new Date().toDateString();
  const lastLogin = state.rewards.lastLoginDate;
  
  if (lastLogin === today) {
    // Already logged in today
    return 0;
  }
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (lastLogin === yesterday.toDateString()) {
    // Streak continues
    state.rewards.streakBonus++;
  } else {
    // Streak broken
    state.rewards.streakBonus = 1;
  }
  
  state.rewards.lastLoginDate = today;
  const dailyPoints = 50 * state.rewards.streakBonus;
  state.rewards.totalPoints += dailyPoints;
  
  return dailyPoints;
}

function showAchievementCelebration(achievement) {
  // Create floating text effect
  const overlay = document.createElement('div');
  overlay.className = 'achievement-celebration';
  overlay.innerHTML = `
    <div class="achievement-popup">
      <div class="achievement-icon-large">${achievement.icon}</div>
      <h3>${achievement.title}</h3>
      <p>+${achievement.reward} points</p>
    </div>
  `;
  
  document.body.appendChild(overlay);
  
  setTimeout(() => {
    overlay.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    overlay.classList.remove('show');
    setTimeout(() => {
      overlay.remove();
    }, 500);
  }, 2000);
}

function saveAchievements() {
  localStorage.setItem('puzzle_master_achievements', JSON.stringify(state.achievements));
}

function loadAchievements() {
  const saved = localStorage.getItem('puzzle_master_achievements');
  if (saved) {
    try {
      state.achievements = JSON.parse(saved);
    } catch (e) {
      console.error('Error loading achievements:', e);
    }
  }
}

function renderAchievements() {
  elements.achievementsGrid.innerHTML = '';
  
  state.achievements.forEach(achievement => {
    const card = document.createElement('div');
    card.className = `achievement-card ${achievement.progress >= achievement.target ? '' : 'locked'}`;
    
    const progressPercent = Math.min((achievement.progress / achievement.target) * 100, 100);
    
    card.innerHTML = `
      <div class="achievement-icon">${achievement.icon}</div>
      <div class="achievement-info">
        <div class="achievement-title">${achievement.title}</div>
        <div class="achievement-desc">${achievement.desc}</div>
        <div class="achievement-progress-bar">
          <div class="achievement-progress-fill" style="width: ${progressPercent}%"></div>
        </div>
      </div>
    `;
    
    elements.achievementsGrid.appendChild(card);
  });
  
  // Update progress ring
  const completed = state.achievements.filter(a => a.progress >= a.target).length;
  const total = state.achievements.length;
  elements.achievementsCompleted.textContent = completed;
  elements.achievementsTotal.textContent = total;
  
  const progress = (completed / total) * 283;
  const ring = elements.achievementProgress.querySelector('.progress-ring');
  if (ring) {
    ring.style.strokeDashoffset = 283 - progress;
  }
}

// ===== Sound & Vibration =====
function playSound(type) {
  if (!state.settings.sound) return;
  
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  switch (type) {
    case 'move':
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.1);
      break;
      
    case 'hint':
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.2);
      break;
      
    case 'win':
      oscillator.type = 'triangle';
      [440, 554, 659].forEach((freq, i) => {
        oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + i * 0.1);
      });
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.5);
      break;
      
    case 'achievement':
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.3);
      break;
      
    case 'undo':
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.05);
      break;
  }
}

function vibrate(pattern) {
  if (state.settings.vibration && 'vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}

// ===== Data Persistence =====
function saveGameData() {
  const data = {
    statistics: state.statistics,
    bestScores: state.bestScores,
    settings: state.settings,
    achievements: state.achievements,
    lastPlayed: new Date().toISOString()
  };
  
  localStorage.setItem(CONFIG.SAVE_KEY, JSON.stringify(data));
}

function loadGameData() {
  loadSettings();
  
  const saved = localStorage.getItem(CONFIG.SAVE_KEY);
  if (saved) {
    try {
      const data = JSON.parse(saved);
      state.statistics = { ...state.statistics, ...data.statistics };
      state.bestScores = { ...state.bestScores, ...data.bestScores };
      state.settings = { ...state.settings, ...data.settings };
      state.achievements = data.achievements || state.achievements;
    } catch (e) {
      console.error('Error loading saved data:', e);
    }
  }
  
  updateStatistics();
}

function resetProgress() {
  if (confirm('Are you sure you want to reset all your progress? This cannot be undone.')) {
    state.statistics = {
      totalGames: 0,
      wins: 0,
      totalTime: 0,
      totalMoves: 0,
      modeStats: {
        classic: { games: 0, wins: 0, bestTime: Infinity, bestMoves: Infinity },
        'time-attack': { games: 0, wins: 0, bestTime: Infinity, bestMoves: Infinity },
        'moves-challenge': { games: 0, wins: 0, bestTime: Infinity, bestMoves: Infinity },
        'picture-puzzle': { games: 0, wins: 0, bestTime: Infinity, bestMoves: Infinity }
      },
      weeklyGames: { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 }
    };
    state.bestScores = {};
    state.achievements.forEach(a => a.progress = 0);
    
    saveGameData();
    updateStatistics();
    renderAchievements();
    showToast('Progress reset successfully', 'success');
  }
}

function exportData() {
  const data = {
    exportDate: new Date().toISOString(),
    statistics: state.statistics,
    bestScores: state.bestScores,
    achievements: state.achievements
  };
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `puzzle-master-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast('Data exported successfully', 'success');
}

// ===== UI & Navigation =====
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  document.getElementById(screenId).classList.add('active');
}

function hideOverlays() {
  elements.winOverlay.classList.add('hidden');
  elements.pauseOverlay.classList.add('hidden');
}

function updateGameModeDisplay() {
  const modeNames = {
    'classic': 'Classic Mode',
    'time-attack': 'Time Attack',
    'moves-challenge': 'Moves Challenge',
    'picture-puzzle': 'Picture Puzzle'
  };
  elements.currentMode.textContent = modeNames[state.gameMode] || 'Classic Mode';
}

function updateDifficultyDisplay() {
  elements.currentDifficulty.textContent = state.difficulty.toUpperCase();
  elements.difficultyButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.size === state.gridSize.toString());
  });
}

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${getToastIcon(type)}</span>${message}`;
  
  elements.toastContainer.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('show');
  }, 100);
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

function getToastIcon(type) {
  switch (type) {
    case 'success': return '✅';
    case 'error': return '❌';
    case 'warning': return '⚠️';
    case 'info': return 'ℹ️';
    default: return '📢';
  }
}

function hideLoadingScreen() {
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    loadingScreen.style.opacity = '0';
    setTimeout(() => {
      loadingScreen.style.display = 'none';
    }, 500);
  }
}

// ===== Event Listeners =====
function initializeEventListeners() {
  // Game Mode Selection
  if (elements.modeCards && elements.modeCards.length > 0) {
    elements.modeCards.forEach(card => {
      card.addEventListener('click', () => {
        const mode = card.dataset.mode;
        startGameMode(mode, 'easy');
      });
    });
  } else {
    console.error('No mode cards found or modeCards is undefined');
  }
  
  // Difficulty Selection
  if (elements.difficultyButtons && elements.difficultyButtons.length > 0) {
    elements.difficultyButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        elements.difficultyButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const difficulty = btn.textContent.toLowerCase();
        initGame(state.gameMode, difficulty);
      });
    });
  }
  
  // Game Controls
  if (elements.pauseBtn) elements.pauseBtn.addEventListener('click', () => {
    if (state.paused) resumeGame();
    else pauseGame();
  });
  
  if (elements.undoBtn) elements.undoBtn.addEventListener('click', undoMove);
  if (elements.hintBtn) elements.hintBtn.addEventListener('click', giveHint);
  if (elements.shuffleBtn) elements.shuffleBtn.addEventListener('click', () => initGame(state.gameMode, state.difficulty));
  
  if (elements.changeImageBtn) elements.changeImageBtn.addEventListener('click', () => {
    if (state.gameMode === 'picture-puzzle') {
      changePicturePuzzleImage();
    }
  });
  
  if (elements.playAgainBtn) elements.playAgainBtn.addEventListener('click', () => {
    if (state.gameMode === 'daily-challenge') {
      startDailyChallenge();
    } else {
      initGame(state.gameMode, state.difficulty);
    }
    elements.winOverlay.classList.add('hidden');
  });
  
  if (elements.nextPuzzleBtn) elements.nextPuzzleBtn.addEventListener('click', () => {
    if (state.gameMode === 'daily-challenge') {
      startDailyChallenge();
    } else {
      initGame(state.gameMode, state.difficulty);
    }
    elements.winOverlay.classList.add('hidden');
  });
  
  if (elements.resumeBtn) elements.resumeBtn.addEventListener('click', resumeGame);
  if (elements.restartBtn) elements.restartBtn.addEventListener('click', restartGame);
  if (elements.mainMenuBtn) elements.mainMenuBtn.addEventListener('click', () => showScreen('home-screen'));
  if (elements.settingsGameBtn) elements.settingsGameBtn.addEventListener('click', () => showScreen('settings-screen'));
  
  // Navigation
  if (elements.settingsBtn) elements.settingsBtn.addEventListener('click', () => showScreen('settings-screen'));
  if (elements.statsBtn) elements.statsBtn.addEventListener('click', () => {
    updateStatistics();
    showScreen('stats-screen');
  });
  
  // Back buttons
  const backToGameBtn = document.getElementById('back-to-game-btn');
  if (backToGameBtn) backToGameBtn.addEventListener('click', () => showScreen('game-screen'));
  
  const backToHomeBtn = document.getElementById('back-to-home-btn');
  if (backToHomeBtn) backToHomeBtn.addEventListener('click', () => showScreen('home-screen'));
  
  const backToHomeAchievementsBtn = document.getElementById('back-to-home-achievements-btn');
  if (backToHomeAchievementsBtn) backToHomeAchievementsBtn.addEventListener('click', () => showScreen('home-screen'));
  
  const achievementsBtn = document.getElementById('achievements-btn');
  if (achievementsBtn) achievementsBtn.addEventListener('click', () => showScreen('achievements-screen'));
  
  const dailyChallengeBtn = document.getElementById('daily-challenge-btn');
  if (dailyChallengeBtn) dailyChallengeBtn.addEventListener('click', handleDailyChallengeClick);
  // initialize record display right away
  updateDailyRecordDisplay();
  
  // Settings
  elements.themeSelect.addEventListener('change', (e) => {
    state.settings.theme = e.target.value;
    updateTheme();
    saveSettings();
  });
  
  elements.tileStyleSelect.addEventListener('change', (e) => {
    state.settings.tileStyle = e.target.value;
    updateTheme();
    saveSettings();
  });
  
  elements.soundToggle.addEventListener('change', (e) => {
    state.settings.sound = e.target.checked;
    saveSettings();
  });
  
  elements.vibrationToggle.addEventListener('change', (e) => {
    state.settings.vibration = e.target.checked;
    saveSettings();
  });
  
  elements.animationsToggle.addEventListener('change', (e) => {
    state.settings.animations = e.target.checked;
    saveSettings();
  });
  
  elements.autosaveToggle.addEventListener('change', (e) => {
    state.settings.autosave = e.target.checked;
    saveSettings();
  });
  
  elements.colorblindToggle.addEventListener('change', (e) => {
    state.settings.colorblind = e.target.checked;
    updateTheme();
    saveSettings();
  });
  
  elements.resetProgressBtn.addEventListener('click', resetProgress);
  elements.exportDataBtn.addEventListener('click', exportData);
  
  // Keyboard Controls
  document.addEventListener('keydown', (e) => {
    if (!state.gameActive && state.moves === 0 && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
      startTimer();
      state.gameActive = true;
      state.statistics.totalGames++;
    }
    
    if (!state.gameActive || state.paused) return;
    
    const n = state.gridSize;
    const eRow = Math.floor(state.emptyIndex / n);
    const eCol = state.emptyIndex % n;
    let targetIdx = -1;
    
    switch (e.key) {
      case 'ArrowUp':    if (eRow < n - 1) targetIdx = state.emptyIndex + n; break;
      case 'ArrowDown':  if (eRow > 0)     targetIdx = state.emptyIndex - n; break;
      case 'ArrowLeft':  if (eCol < n - 1) targetIdx = state.emptyIndex + 1; break;
      case 'ArrowRight': if (eCol > 0)     targetIdx = state.emptyIndex - 1; break;
      case 'u': case 'U': undoMove(); return;
      case 'h': case 'H': giveHint(); return;
      case ' ': pauseGame(); return;
    }
    
    if (targetIdx !== -1) {
      e.preventDefault();
      handleTileClick(targetIdx);
    }
  });
  
  // Window focus/blur for pause
  window.addEventListener('blur', () => {
    if (state.gameActive && !state.paused) {
      pauseGame();
    }
  });
  
  window.addEventListener('focus', () => {
    if (state.paused) {
      resumeGame();
    }
  });
  
  // Save on page unload
  window.addEventListener('beforeunload', () => {
    if (state.settings.autosave) {
      saveGameData();
    }
  });
}

// ===== Service Worker Registration =====
// Temporarily disabled to fix loading issues
// if ('serviceWorker' in navigator) {
//   window.addEventListener('load', () => {
//     navigator.serviceWorker.register('sw.js')
//       .then(registration => console.log('SW registered'))
//       .catch(error => console.log('SW registration failed'));
//   });
// }
