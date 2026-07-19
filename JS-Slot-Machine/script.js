// Guest-only slot machine (Lucky Meter + Auth removed)
const slotEmojiPacks = {
  classic: ["🐶", "🐱", "🐻", "🐼", "🦊", "🐵", "🐯", "🐸", "🐰"],
  gems: ["🐲", "🦁", "🐮", "🐔", "🦄", "🦉", "🐙", "🦋", "🐬"],
  casino: ["🐳", "🦒", "🦁", "🐷", "🐨", "🦝", "🦔", "🦩", "🐊"]
};


const slots = [...document.querySelectorAll('.slot')];
const reelsEl = document.querySelector('.reels');
const gameCard = document.querySelector('.game-card');

const coinsEl = document.getElementById('coins');
const betDisplayEl = document.getElementById('betDisplay');
const winsEl = document.getElementById('wins');
const streakEl = document.getElementById('streak');
const resultEl = document.getElementById('result');
const spinBtn = document.getElementById('spinBtn');
const resetBtn = document.getElementById('resetBtn');
const autoBtn = document.getElementById('autoBtn');
const betSelect = document.getElementById('betSelect');
const muteBtn = document.getElementById('muteBtn');
const confettiLayer = document.getElementById('confettiLayer');

const jackpotEl = document.getElementById('jackpotValue');
const spinsEl = document.getElementById('spinsCount');
const winRateEl = document.getElementById('winRate');
const highestWinEl = document.getElementById('highestWin');

const dailyLoginBtn = document.getElementById('dailyLoginBtn');
const wheelBtn = document.getElementById('wheelBtn');

const rewardTextEl = document.getElementById('rewardText');
const cooldownTextEl = document.getElementById('cooldownText');
const bonusMessageEl = document.getElementById('bonusMessage');

const wheelModal = document.getElementById('wheelModal');
const settingsModal = document.getElementById('settingsModal');
const modalOverlay = document.getElementById('modalOverlay');
const closeWheelBtn = document.getElementById('closeWheelBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const closeModalBtn = document.getElementById('closeModalBtn'); // not used (auth removed)

const profileName = document.getElementById('profileName');
const profileStatus = document.getElementById('profileStatus');
const avatar = document.getElementById('avatar');
const panelAvatar = document.getElementById('panelAvatar');
const panelName = document.getElementById('panelName');
const panelRank = document.getElementById('panelRank');
const usernameInput = document.getElementById('usernameInput');
const avatarPicker = document.getElementById('avatarPicker');
const saveProfileBtn = document.getElementById('saveProfileBtn');
const joinDateEl = document.getElementById('joinDate');
const profileCoinsEl = document.getElementById('profileCoins');
const profileWinsEl = document.getElementById('profileWins');
const statsListEl = document.getElementById('statsList');

const leaderboardBody = document.getElementById('leaderboardBody');
const settingsBtn = document.getElementById('settingsBtn');

const themeSelect = document.getElementById('themeSelect');
const volumeRange = document.getElementById('volumeRange');
const animationRange = document.getElementById('animationRange');
const resetSaveBtn = document.getElementById('resetSaveBtn');

const wheelCircle = document.getElementById('wheelCircle');
const wheelResult = document.getElementById('wheelResult');
const spinWheelBtn = document.getElementById('spinWheelBtn');

const loadingScreen = document.getElementById('loadingScreen');
const loadingBar = document.getElementById('loadingBar');
const loadingText = document.getElementById('loadingText');

const gameContent = document.getElementById('gameContent');
const ageRestrictedMessage = document.getElementById('ageRestricted');
const ageModal = document.getElementById('ageModal');
const ageYesBtn = document.getElementById('ageYesBtn');
const ageNoBtn = document.getElementById('ageNoBtn');

const helpBtn = document.getElementById('helpBtn');
const helpModal = document.getElementById('helpModal');
const closeHelpBtn = document.getElementById('closeHelpBtn');

const taskModal = document.getElementById('taskModal');
const taskTitleEl = document.getElementById('taskTitle');
const taskMessageEl = document.getElementById('taskMessage');
const taskContentEl = document.getElementById('taskContent');
const taskStatusEl = document.getElementById('taskStatus');
const taskActionBtn = document.getElementById('taskActionBtn');

const soundToggleBtn = document.getElementById('soundToggleBtn');
const resetProgressBtn = document.getElementById('resetProgressBtn');
const particleField = document.querySelector('.particle-field');

let state = null;
let ageVerified = localStorage.getItem('luckyAgeVerified') !== 'false';
let taskState = null;
let taskTimerId = null;

let autoSpin = false;
let autoIntervalId = null;
let isSpinning = false;
let musicContext = null;
let musicGain = null;
let musicOscillator = null;
let musicTimer = null;

function createDefaultState() {
  return {
    coins: 300,
    currentBet: 10,
    wins: 0,
    losses: 0,
    totalWins: 0,
    totalLosses: 0,
    totalSpins: 0,
    totalCoinsEarned: 0,
    highestBalance: 3000,
    bestWin: 0,
    biggestJackpot: 0,
    streak: 0,

    soundEnabled: true,
    volume: 0.7,
    animationSpeed: 1,

    theme: 'classic',
    frameColor: 'gold',
    emojiPack: 'classic',


    dailyReward: { lastLogin: null, lastWheel: null },

    username: 'Player',
    avatar: 'G',
    joinDate: new Date().toDateString()
  };
}

function ensureState() {
  const base = createDefaultState();
  state = state && typeof state === 'object'
    ? { ...base, ...state, dailyReward: { ...base.dailyReward, ...(state.dailyReward || {}) } }
    : base;
  state.username = state.username || 'Player';
  state.avatar = state.avatar || 'G';
  state.joinDate = state.joinDate || new Date().toDateString();
  return state;
}

function saveState() {
  ensureState();
  localStorage.setItem('luckyAnimalGuestState', JSON.stringify(state));
}

function loadState() {
  const stored = JSON.parse(localStorage.getItem('luckyAnimalGuestState') || 'null');
  state = stored && typeof stored === 'object' ? stored : createDefaultState();
}

function getRandomSymbol() {
  const pack = slotEmojiPacks[state.emojiPack] || slotEmojiPacks.classic;
  return pack[Math.floor(Math.random() * pack.length)];
}


function animateNumber(element, endValue) {
  const startValue = Number(String(element.textContent).replace(/[^0-9.-]/g, '')) || 0;
  const duration = 250;
  const startTime = performance.now();
  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const currentValue = Math.round(startValue + (endValue - startValue) * eased);
    element.textContent = currentValue.toLocaleString();
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function setResult(message, type = '') {
  resultEl.className = 'result';
  if (type) resultEl.classList.add(type === 'jackpot' ? 'jackpot-glow' : type);
  resultEl.textContent = message;
}

function setLoading(isLoading) {
  gameCard.classList.toggle('is-loading', isLoading);
  slots.forEach((slot) => slot.classList.toggle('loading', isLoading));
}

function openModal(modal) {
  modal.classList.remove('hidden');
  modalOverlay.classList.remove('hidden');
}

function closeModal(modal) {
  modal.classList.add('hidden');
  if ([wheelModal, settingsModal, helpModal, taskModal].every((item) => item.classList.contains('hidden'))) {
    modalOverlay.classList.add('hidden');
  }
}

function showAgeGate() {
  if (ageVerified) {
    ageModal.classList.add('hidden');
    gameContent.classList.remove('hidden');
    ageRestrictedMessage.classList.add('hidden');
    return;
  }

  ageModal.classList.remove('hidden');
  gameContent.classList.remove('hidden');
  ageRestrictedMessage.classList.remove('hidden');
}

function handleAgeChoice(allowed) {
  ageVerified = allowed;
  localStorage.setItem('luckyAgeVerified', String(allowed));

  if (allowed) {
    showAgeGate();
    return;
  }

  ageModal.classList.add('hidden');
  gameContent.classList.remove('hidden');
  ageRestrictedMessage.classList.remove('hidden');
}

function applyTheme() {
  document.body.classList.remove('light-mode', 'neon-theme', 'royal-theme');
  if (state.theme === 'light') document.body.classList.add('light-mode');
  if (state.theme === 'neon') document.body.classList.add('neon-theme');
  if (state.theme === 'royal') document.body.classList.add('royal-theme');

  const frameColors = {
    gold: '#ffd166',
    purple: '#8b5cf6',
    cyan: '#22d3ee',
    rose: '#fb7185'
  };

  document.documentElement.style.setProperty('--accent', frameColors[state.frameColor] || '#ffd166');
  document.documentElement.style.setProperty('--accent-alt', state.theme === 'royal' ? '#c084fc' : '#7c3aed');
  themeSelect.value = state.theme;
  volumeRange.value = state.volume;
  animationRange.value = state.animationSpeed;
}

function updateProfileUI() {
  profileName.textContent = `Welcome, ${state.username}`;
  profileStatus.textContent = 'Playing (guest)';
  avatar.textContent = state.avatar || 'G';
  panelAvatar.textContent = state.avatar || 'G';
  panelName.textContent = state.username || 'Player';
  panelRank.textContent = 'Player';

  usernameInput.value = state.username || 'Player';
  joinDateEl.textContent = `Joined: ${state.joinDate}`;
  profileCoinsEl.textContent = `Coins: ${state.coins}`;
  profileWinsEl.textContent = `Wins: ${state.wins}`;
}

function ensureProfileButtons() {
  const avatars = ['G', 'A', 'B', 'C', 'D', 'E'];
  avatarPicker.innerHTML = avatars
    .map((letter) => `<button class="avatar-option ${state.avatar === letter ? 'active' : ''}" data-avatar="${letter}">${letter}</button>`)
    .join('');

  avatarPicker.querySelectorAll('.avatar-option').forEach((button) => {
    button.addEventListener('click', () => {
      avatarPicker.querySelectorAll('.avatar-option').forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
    });
  });
}

function updateStats() {
  animateNumber(coinsEl, state.coins);
  betDisplayEl.textContent = state.currentBet;
  winsEl.textContent = state.wins;
  streakEl.textContent = state.streak;
  jackpotEl.textContent = (state.currentBet * 3).toLocaleString();
  spinsEl.textContent = state.totalSpins;

  const winRate = state.totalSpins === 0 ? 0 : Math.round((state.wins / state.totalSpins) * 100);
  winRateEl.textContent = `${winRate}%`;
  highestWinEl.textContent = state.bestWin.toLocaleString();

  statsListEl.innerHTML = [
    ['Total Spins', state.totalSpins],
    ['Total Wins', state.totalWins],
    ['Total Losses', state.totalLosses],
    ['Win %', `${Math.round((state.totalWins / Math.max(1, state.totalSpins)) * 100)}%`],
    ['Biggest Jackpot', state.biggestJackpot],
    ['Total Coins Earned', state.totalCoinsEarned],
    ['Highest Balance', state.highestBalance]
  ]
    .map(([label, value]) => `<div class="badge"><span>${label}</span><strong>${value}</strong></div>`)
    .join('');

  rewardTextEl.textContent = state.dailyReward.lastLogin && isToday(state.dailyReward.lastLogin)
    ? 'Daily bonus claimed today'
    : 'Daily bonus ready';

  bonusMessageEl.textContent = state.dailyReward.lastLogin && isToday(state.dailyReward.lastLogin)
    ? 'Bonus already claimed today.'
    : 'Claim your daily bonus!';
}

function updateLeaderboard() {
  const players = [{
    username: state.username || 'Player',
    coins: state.coins,
    wins: state.wins,
    bestWin: state.bestWin
  }];

  players.sort((a, b) => b.coins - a.coins);
  leaderboardBody.innerHTML = players.slice(0, 10)
    .map((p) => `<tr><td>${p.username}</td><td>${p.coins}</td><td>${p.wins}</td><td>${p.bestWin}</td></tr>`)
    .join('');
}

function isToday(timestamp) {
  return new Date(timestamp).toDateString() === new Date().toDateString();
}

function renderAll() {
  ensureState();
  applyTheme();
  updateProfileUI();
  updateStats();
  updateLeaderboard();
}

function resetGame() {
  stopAutoSpin();
  state = createDefaultState();
  betSelect.value = '10';
  ensureState();

  slots.forEach((slot) => {
    slot.textContent = '❔';
    slot.classList.remove('spinning', 'highlight', 'winning', 'reel-bounce');
  });

  setResult('Good Luck!');
  saveState();
  renderAll();
  spinBtn.disabled = false;
}

function playSound(type, customVolume = 0.08) {
  if (!state.soundEnabled || state.volume <= 0) return;
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const frequency = type === 'win' ? 660 : type === 'jackpot' ? 880 : type === 'spin' ? 420 : 560;
    oscillator.type = type === 'jackpot' ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(type === 'jackpot' ? 1200 : 300, audioContext.currentTime + 0.25);
    gainNode.gain.setValueAtTime(customVolume * state.volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.25);
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.25);
  } catch (error) {
    console.warn('Audio not available', error);
  }
}

function startBackgroundMusic() {
  if (!state.soundEnabled || state.volume <= 0) return;
  try {
    if (!musicContext) {
      musicContext = new (window.AudioContext || window.webkitAudioContext)();
      musicGain = musicContext.createGain();
      musicGain.gain.value = 0.015 * state.volume;
      musicGain.connect(musicContext.destination);
    }
    if (musicOscillator) return;
    musicOscillator = musicContext.createOscillator();
    musicOscillator.type = 'triangle';
    musicOscillator.frequency.value = 220;
    musicOscillator.connect(musicGain);
    musicOscillator.start();
    musicTimer = setInterval(() => {
      if (!musicOscillator) return;
      const nextFreq = [220, 260, 330][Math.floor(Math.random() * 3)];
      musicOscillator.frequency.setValueAtTime(nextFreq, musicContext.currentTime);
    }, 1100);
  } catch (error) {
    console.warn('Music not available', error);
  }
}

function stopBackgroundMusic() {
  if (musicOscillator) {
    musicOscillator.stop();
    musicOscillator.disconnect();
    musicOscillator = null;
  }
  if (musicTimer) clearInterval(musicTimer);
}

function checkOutOfCoins() {
  if (state.coins <= 0 && taskModal && !taskModal.classList.contains('hidden')) return;
  if (state.coins <= 0) showFreeCoinsTask();
}

function burstCoins(x, y) {
  for (let i = 0; i < 12; i += 1) {
    const coin = document.createElement('div');
    coin.className = 'coin-burst';
    coin.style.left = `${x}px`;
    coin.style.top = `${y}px`;
    coin.style.setProperty('--dx', `${(Math.random() - 0.5) * 130}px`);
    coin.style.setProperty('--dy', `${(Math.random() - 0.5) * 130}px`);
    document.body.appendChild(coin);
    setTimeout(() => coin.remove(), 900);
  }
}

function createConfetti() {
  const pieces = 30;
  for (let i = 0; i < pieces; i += 1) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty('--x', `${(Math.random() - 0.5) * 220}px`);
    piece.style.background = ['#ff6b6b', '#ffd166', '#7ef0a8', '#7dd3fc'][i % 4];
    piece.style.animationDelay = `${Math.random() * 0.1}s`;
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 1600);
  }
}

function claimDailyBonus() {
  if (state.dailyReward.lastLogin && isToday(state.dailyReward.lastLogin)) {
    bonusMessageEl.textContent = 'Bonus already claimed today.';
    rewardTextEl.textContent = 'Daily bonus claimed today';
    return;
  }
  state.coins += 100;
  state.totalCoinsEarned += 100;
  state.dailyReward.lastLogin = Date.now();
  state.highestBalance = Math.max(state.highestBalance, state.coins);
  saveState();
  renderAll();
  burstCoins(200, 160);
  playSound('win', 0.1);
}

function claimWheelReward() {
  const cooldown = state.dailyReward.lastWheel ? Date.now() - state.dailyReward.lastWheel : 0;
  if (cooldown < 86400000) {
    const remainingMs = 86400000 - cooldown;
    const hours = Math.ceil(remainingMs / 3600000);
    wheelResult.textContent = `Wait ${hours} hour(s) for the next spin.`;
    return;
  }
  wheelCircle.classList.add('spinning');
  spinWheelBtn.disabled = true;

  setTimeout(() => {
    wheelCircle.classList.remove('spinning');

    const rewardOptions = [
      { label: '+20 Coins', coins: 20 },
      { label: '+50 Coins', coins: 50 },
      { label: '+100 Coins', coins: 100 },
      { label: 'Free Spin', coins: 0, freeSpin: true },
      { label: 'Jackpot Bonus', coins: 250, jackpot: true }
    ];

    const reward = rewardOptions[Math.floor(Math.random() * rewardOptions.length)];

    if (reward.freeSpin) {
      wheelResult.textContent = 'Free Spin unlocked!';
    } else {
      state.coins += reward.coins;
      state.totalCoinsEarned += reward.coins;
      wheelResult.textContent = reward.label;
    }

    if (reward.jackpot) {
      state.biggestJackpot = Math.max(state.biggestJackpot, 250);
      state.coins += 250;
      state.totalCoinsEarned += 250;
      playSound('jackpot', 0.14);
      flashScreen();
      shakeScreen();
      createConfetti();
      wheelResult.textContent = 'Jackpot Bonus! +250';
    } else if (reward.coins > 0) {
      playSound('win', 0.1);
    }

    state.dailyReward.lastWheel = Date.now();
    state.highestBalance = Math.max(state.highestBalance, state.coins);
    saveState();
    renderAll();
    spinWheelBtn.disabled = false;
  }, 1800);
}

function openWheel() {
  openModal(wheelModal);
  const cooldown = state.dailyReward.lastWheel ? 86400000 - (Date.now() - state.dailyReward.lastWheel) : 0;
  wheelResult.textContent = cooldown > 0
    ? `Next wheel in ${Math.ceil(cooldown / 3600000)}h`
    : 'Spin once every 24 hours.';
}

function flashScreen() {
  document.body.classList.add('flash-screen');
  setTimeout(() => document.body.classList.remove('flash-screen'), 600);
}

function stopAutoSpin() {
  if (autoIntervalId) {
    clearInterval(autoIntervalId);
    autoIntervalId = null;
  }
  autoSpin = false;
  autoBtn.textContent = 'AUTO SPIN';
}

function playWinOrJackpot(winType, reward) {
  if (winType === 'jackpot') {
    playSound('jackpot', 0.14);
  } else {
    playSound('win', 0.12);
  }
}

function checkMissions() {
  // kept but missions block exists in UI via stats only; logic retained as in original
  const rewards = [];
  // NOTE: missions stored in state originally; not required for this task.
  // Keeping behavior minimal: no mission tracking to avoid breaking.
  if (rewards.length) {
    rewardTextEl.textContent = rewards[0];
    playSound('win', 0.12);
  }
}

function spin() {
  if (isSpinning) return;
  if (state.coins < state.currentBet) {
    setResult('Not enough coins!', 'lose');
    stopAutoSpin();
    checkOutOfCoins();
    return;
  }

  isSpinning = true;
  spinBtn.disabled = true;
  setResult('Spinning...');
  setLoading(true);
  reelsEl.classList.remove('win-line');

  slots.forEach((slot) => {
    slot.classList.add('spinning');
    slot.classList.remove('winning', 'highlight', 'reel-bounce');
  });

  playSound('spin', 0.05);
  startBackgroundMusic();

  const stopDelay = 235 * state.animationSpeed;
  const values = [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()];

  setTimeout(() => {
    slots.forEach((slot, index) => {
      setTimeout(() => {
        slot.textContent = values[index];
        slot.classList.remove('spinning');
        slot.classList.remove('reel-bounce');
        slot.classList.add('reel-settle');
        setTimeout(() => slot.classList.remove('reel-settle'), 420);
      }, index * stopDelay);
    });

    setTimeout(() => {
      const [slot1, slot2, slot3] = values;
      let winType = '';
      let reward = 0;

      if (slot1 === slot2 && slot2 === slot3) {
        reward = state.currentBet * 3;
        winType = 'jackpot';

        state.biggestJackpot = Math.max(state.biggestJackpot, reward);
        state.coins += reward;
        state.wins += 1;
        state.totalWins += 1;
        state.totalCoinsEarned += reward;
        state.bestWin = Math.max(state.bestWin, reward);
        state.highestBalance = Math.max(state.highestBalance, state.coins);

        // add extra settle after jackpot line
        reelsEl.classList.add('win-line');


        setResult(`🎉 JACKPOT! +${reward}`, 'jackpot');
        createConfetti();
        flashScreen();
        shakeScreen();
        playWinOrJackpot(winType, reward);
        burstCoins(180, 100);

        slots.forEach((s) => s.classList.add('winning'));
        reelsEl.classList.add('win-line');
      } else if (slot1 === slot2 || slot1 === slot3 || slot2 === slot3) {
        reward = state.currentBet * 2;
        winType = 'win';

        state.coins += reward;
        state.wins += 1;
        state.totalWins += 1;
        state.totalCoinsEarned += reward;
        state.bestWin = Math.max(state.bestWin, reward);
        state.highestBalance = Math.max(state.highestBalance, state.coins);

        setResult(`✨ Nice! +${reward}`, 'win');
        playSound('win', 0.12);
        slots.forEach((s) => s.classList.add('winning'));
        reelsEl.classList.add('win-line');
      } else {
        state.coins -= state.currentBet;
        state.losses += 1;
        state.totalLosses += 1;
        setResult('Try Again!', 'lose');
        playSound('spin', 0.08);
      }

      state.totalSpins += 1;
      state.streak = winType ? state.streak + 1 : 0;

      if (state.coins <= 0) checkOutOfCoins();

      state.highestBalance = Math.max(state.highestBalance, state.coins);
      checkMissions();

      saveState();
      renderAll();
      setLoading(false);

      isSpinning = false;
      spinBtn.disabled = false;
    }, 800 + stopDelay * 2);
  }, 400);
}

function showFreeCoinsTask() {
  const taskTypes = ['click', 'wait', 'math', 'watch'];
  const selectedType = taskTypes[Math.floor(Math.random() * taskTypes.length)];
  taskState = { type: selectedType, reward: 50 };
  taskTitleEl.textContent = 'Free Coins Challenge';
  taskStatusEl.textContent = 'Complete this task to keep playing.';
  taskContentEl.innerHTML = '';

  if (selectedType === 'click') {
    taskMessageEl.textContent = 'Click the floating coins 10 times.';
    taskContentEl.innerHTML = '<div class="task-counter">0 / 10</div>';
    for (let i = 0; i < 10; i += 1) {
      const coin = document.createElement('button');
      coin.className = 'task-coin';
      coin.textContent = '🪙';
      coin.addEventListener('click', () => {
        const counter = taskContentEl.querySelector('.task-counter');
        const current = Number(counter.textContent.split('/')[0].trim());
        const next = current + 1;
        counter.textContent = `${next} / 10`;
        if (next >= 10) finishFreeCoinsTask(50, 'You completed the click challenge!');
      });
      taskContentEl.appendChild(coin);
    }
  } else if (selectedType === 'wait') {
    taskMessageEl.textContent = 'Wait 15 seconds to earn 30 coins.';
    taskContentEl.innerHTML = '<div class="task-counter">15s</div>';
    taskState.reward = 30;
  } else if (selectedType === 'math') {
    taskMessageEl.textContent = 'Solve the math question to earn 40 coins.';
    taskContentEl.innerHTML = '<p class="task-counter">7 + 5 = ?</p><input id="mathAnswer" class="math-input" type="number" placeholder="Type your answer" /><button id="mathSubmitBtn" class="full-btn">Submit</button>';
    taskState.reward = 40;
  } else {
    taskMessageEl.textContent = 'Watch the animation finish to earn 20 coins.';
    taskContentEl.innerHTML = '<div class="task-counter">3s</div>';
    taskState.reward = 20;
  }

  taskActionBtn.textContent = selectedType === 'math' ? 'Start Math Task' : 'Start Task';
  openModal(taskModal);
}

function startFreeCoinsTask() {
  if (!taskState) {
    showFreeCoinsTask();
    return;
  }

  if (taskState.type === 'wait') {
    taskStatusEl.textContent = 'Waiting...';
    let remaining = 15;
    taskContentEl.querySelector('.task-counter').textContent = `${remaining}s`;
    taskTimerId = setInterval(() => {
      remaining -= 1;
      taskContentEl.querySelector('.task-counter').textContent = `${remaining}s`;
      if (remaining <= 0) {
        clearInterval(taskTimerId);
        finishFreeCoinsTask(30, 'You completed the wait challenge!');
      }
    }, 1000);
  } else if (taskState.type === 'math') {
    taskStatusEl.textContent = 'Solve the question.';
    const submitBtn = document.getElementById('mathSubmitBtn');
    submitBtn.addEventListener('click', () => {
      const answer = Number(document.getElementById('mathAnswer').value);
      if (answer === 12) finishFreeCoinsTask(40, 'You solved the math question!');
      else taskStatusEl.textContent = 'Try again! The answer was 12.';
    });
  } else if (taskState.type === 'watch') {
    taskStatusEl.textContent = 'Watching...';
    taskContentEl.querySelector('.task-counter').textContent = '3s';
    taskTimerId = setTimeout(() => {
      finishFreeCoinsTask(20, 'You completed the animation challenge!');
    }, 3000);
  }
}

function finishFreeCoinsTask(reward, message) {
  if (taskTimerId) {
    clearInterval(taskTimerId);
    clearTimeout(taskTimerId);
    taskTimerId = null;
  }

  state.coins += reward;
  state.totalCoinsEarned += reward;
  state.highestBalance = Math.max(state.highestBalance, state.coins);

  taskStatusEl.textContent = message;
  taskActionBtn.textContent = 'Claimed';
  taskActionBtn.disabled = true;

  saveState();
  renderAll();

  setTimeout(() => {
    closeModal(taskModal);
    taskActionBtn.disabled = false;
    taskActionBtn.textContent = 'Start Task';
  }, 1200);
}

function updateDailyRewardInfo() {
  const now = Date.now();
  const lastLogin = state.dailyReward.lastLogin;
  const nextBonusTime = lastLogin ? lastLogin + 86400000 : 0;
  const remainingMs = Math.max(0, nextBonusTime - now);

  const hours = Math.floor(remainingMs / 3600000);
  const minutes = Math.floor((remainingMs % 3600000) / 60000);

  if (lastLogin && isToday(lastLogin)) {
    rewardTextEl.textContent = 'Daily bonus claimed today';
    cooldownTextEl.textContent = `Next bonus in ${hours}h ${minutes}m`;
  } else {
    rewardTextEl.textContent = 'Daily bonus ready';
    cooldownTextEl.textContent = 'Claim now for +100 coins';
  }

  const wheelCooldown = state.dailyReward.lastWheel ? 86400000 - (now - state.dailyReward.lastWheel) : 0;
  if (wheelCooldown > 0) {
    cooldownTextEl.textContent += ` • Wheel in ${Math.ceil(wheelCooldown / 3600000)}h`;
  }
}

function init() {
  loadState();
  ensureState();
  ensureProfileButtons();
  applyTheme();
  renderAll();
  updateDailyRewardInfo();
  showAgeGate();

  setInterval(updateDailyRewardInfo, 1000);

  setTimeout(() => {
    loadingScreen.classList.add('hidden');
    loadingText.textContent = 'Welcome to the casino!';
  }, 1400);
}

// Events
spinBtn.addEventListener('click', spin);
resetBtn.addEventListener('click', resetGame);

aimAuto();
function aimAuto() {
  if (!autoBtn) return;
  autoBtn.addEventListener('click', () => {
    if (autoSpin) {
      stopAutoSpin();
      return;
    }
    autoSpin = true;
    autoBtn.textContent = 'STOP AUTO';
    autoIntervalId = setInterval(() => {
      if (!isSpinning) spin();
    }, 1500);
  });
}

if (dailyLoginBtn) dailyLoginBtn.addEventListener('click', claimDailyBonus);
bonusBtn && bonusBtn.addEventListener('click', claimDailyBonus);
if (wheelBtn) wheelBtn.addEventListener('click', openWheel);
spinWheelBtn && spinWheelBtn.addEventListener('click', claimWheelReward);

if (settingsBtn) settingsBtn.addEventListener('click', () => openModal(settingsModal));
closeWheelBtn && closeWheelBtn.addEventListener('click', () => closeModal(wheelModal));
closeSettingsBtn && closeSettingsBtn.addEventListener('click', () => closeModal(settingsModal));

ageYesBtn.addEventListener('click', () => handleAgeChoice(true));
ageNoBtn.addEventListener('click', () => handleAgeChoice(false));
helpBtn && helpBtn.addEventListener('click', () => openModal(helpModal));
closeHelpBtn && closeHelpBtn.addEventListener('click', () => closeModal(helpModal));

taskActionBtn.addEventListener('click', startFreeCoinsTask);

window.addEventListener('click', (event) => {
  if (event.target instanceof HTMLButtonElement) playSound('spin', 0.03);
});

betSelect.addEventListener('change', (event) => {
  state.currentBet = Number(event.target.value);
  saveState();
  renderAll();
});

muteBtn.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  muteBtn.textContent = state.soundEnabled ? '🔊' : '🔈';
  saveState();
});

soundToggleBtn.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  soundToggleBtn.textContent = state.soundEnabled ? 'Sound On' : 'Sound Off';
  saveState();
});

volumeRange.addEventListener('input', (event) => {
  state.volume = Number(event.target.value);
  saveState();
});

animationRange.addEventListener('input', (event) => {
  state.animationSpeed = Number(event.target.value);
  saveState();
});

saveProfileBtn.addEventListener('click', () => {
  state.username = usernameInput.value.trim() || 'Player';
  state.avatar = avatarPicker.querySelector('.active')?.dataset.avatar || state.avatar;
  saveState();
  renderAll();
});

resetProgressBtn && resetProgressBtn.addEventListener('click', () => {
  state.coins = 300;
  state.wins = 0;
  state.totalWins = 0;
  state.totalLosses = 0;
  state.totalSpins = 0;
  state.totalCoinsEarned = 0;
  state.highestBalance = 3000;
  state.bestWin = 0;
  state.biggestJackpot = 0;
  state.currentBet = 10;
  state.streak = 0;

  saveState();
  renderAll();
});

resetSaveBtn && resetSaveBtn.addEventListener('click', () => {
  localStorage.removeItem('luckyAnimalGuestState');
  state = createDefaultState();
  saveState();
  renderAll();
});

modalOverlay.addEventListener('click', () => {
  closeModal(wheelModal);
  closeModal(settingsModal);
  closeModal(helpModal);
  closeModal(taskModal);
});

// Start
window.addEventListener('load', () => {
  init();
  setTimeout(() => loadingScreen.classList.add('hidden'), 1400);
});

