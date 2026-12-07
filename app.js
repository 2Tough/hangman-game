const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

const BODY_PARTS = [
  [4, 2, 1, 1], // Head
  [4, 3, 1, 2], // Torso
  [3, 3, 1, 1], // Left arm
  [5, 3, 1, 1], // Right arm
  [3, 5, 1, 1], // Left leg
  [5, 5, 1, 1], // Right leg
];

const STORAGE_KEY = "galgje_nl_progress_v1";

const state = {
  dictionary: [],
  currentLevel: "ALL",
  currentEntry: null,
  targetLetters: [],
  guessedLetters: new Set(),
  mistakes: 0,
  hintUsed: false,
  roundOver: false,
  streak: 0,
  masteredWords: new Set(),
};

const dom = {
  canvas: document.getElementById("canvas"),
  livesText: document.getElementById("livesText"),
  wordContainer: document.getElementById("wordContainer"),
  wordLevelBadge: document.getElementById("wordLevelBadge"),
  wordCategoryBadge: document.getElementById("wordCategoryBadge"),
  hintBanner: document.getElementById("hintBanner"),
  hintBtn: document.getElementById("hintBtn"),
  newWordBtn: document.getElementById("newWordBtn"),
  articleChallenge: document.getElementById("articleChallenge"),
  resultCard: document.getElementById("resultCard"),
  resultStatus: document.getElementById("resultStatus"),
  speakBtn: document.getElementById("speakBtn"),
  fullWordDisplay: document.getElementById("fullWordDisplay"),
  translationDisplay: document.getElementById("translationDisplay"),
  exampleNlDisplay: document.getElementById("exampleNlDisplay"),
  exampleEnDisplay: document.getElementById("exampleEnDisplay"),
  keyboard: document.getElementById("keyboard"),
  streakValue: document.getElementById("streakValue"),
  masteredValue: document.getElementById("masteredValue"),
  levelBtns: document.querySelectorAll(".level-btn"),
  articleBtns: document.querySelectorAll(".article-btn"),
};

const ctx = dom.canvas.getContext("2d");

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
      state.streak = saved.streak || 0;
      state.masteredWords = new Set(saved.mastered || []);
    }
  } catch {
    state.streak = 0;
    state.masteredWords = new Set();
  }
  updateStatsUI();
}

function saveProgress() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      streak: state.streak,
      mastered: [...state.masteredWords],
    })
  );
  updateStatsUI();
}

function updateStatsUI() {
  dom.streakValue.textContent = state.streak;
  dom.masteredValue.textContent = state.masteredWords.size;
}

function speakDutch(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "nl-NL";
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
}

function drawGallows() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, dom.canvas.width, dom.canvas.height);
  ctx.scale(24, 24);

  // Gallows structure
  ctx.fillStyle = "#e0633c";
  ctx.fillRect(0, 7, 5, 1);
  ctx.fillRect(1, 0, 1, 8);
  ctx.fillRect(2, 0, 3, 1);
  ctx.fillRect(4, 1, 1, 1);
}

function drawBodyPart(part) {
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(...part);
}

function buildKeyboard() {
  dom.keyboard.innerHTML = "";
  KEYBOARD_ROWS.forEach((row) => {
    const rowEl = document.createElement("div");
    rowEl.className = "keyboard-row";

    row.forEach((char) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "key-btn";
      btn.textContent = char;
      btn.dataset.key = char;
      btn.addEventListener("click", () => handleGuess(char));
      rowEl.appendChild(btn);
    });

    dom.keyboard.appendChild(rowEl);
  });
}

function renderWordSlots(revealAll = false) {
  dom.wordContainer.innerHTML = "";

  state.targetLetters.forEach((char) => {
    const slot = document.createElement("span");
    slot.className = "letter-slot";

    const isGuessed = state.guessedLetters.has(char);
    if (isGuessed) {
      slot.textContent = char;
    } else if (revealAll) {
      slot.textContent = char;
      slot.classList.add("missed-letter");
    } else {
      slot.textContent = "_";
      slot.classList.add("hidden-letter");
    }

    dom.wordContainer.appendChild(slot);
  });
}

function pickRandomWord() {
  const pool =
    state.currentLevel === "ALL"
      ? state.dictionary
      : state.dictionary.filter((item) => item.level === state.currentLevel);

  const unmastered = pool.filter((item) => !state.masteredWords.has(item.word));
  const activePool = unmastered.length > 0 ? unmastered : pool;

  if (activePool.length <= 1) return activePool[0];

  let candidate = activePool[Math.floor(Math.random() * activePool.length)];
  while (state.currentEntry && candidate.word === state.currentEntry.word) {
    candidate = activePool[Math.floor(Math.random() * activePool.length)];
  }
  return candidate;
}

function startNewRound() {
  const entry = pickRandomWord();
  if (!entry) return;

  state.currentEntry = entry;
  state.targetLetters = entry.word.toUpperCase().split("");
  state.guessedLetters = new Set();
  state.mistakes = 0;
  state.hintUsed = false;
  state.roundOver = false;

  dom.wordLevelBadge.textContent = entry.level;
  dom.wordCategoryBadge.textContent = entry.category;
  dom.livesText.textContent = `Lives: ${BODY_PARTS.length} / ${BODY_PARTS.length}`;

  dom.hintBanner.classList.add("hidden");
  dom.hintBanner.textContent = "";
  dom.hintBtn.disabled = false;

  dom.articleChallenge.classList.add("hidden");
  dom.resultCard.classList.add("hidden");
  dom.resultCard.classList.remove("lost");

  document.querySelectorAll(".key-btn").forEach((btn) => {
    btn.disabled = false;
    btn.classList.remove("correct", "wrong");
  });

  drawGallows();
  renderWordSlots(false);
}

function useHint() {
  if (state.hintUsed || state.roundOver || state.mistakes >= BODY_PARTS.length - 1) return;

  state.hintUsed = true;
  dom.hintBtn.disabled = true;

  drawBodyPart(BODY_PARTS[state.mistakes]);
  state.mistakes++;
  dom.livesText.textContent = `Lives: ${BODY_PARTS.length - state.mistakes} / ${BODY_PARTS.length}`;

  dom.hintBanner.textContent = `Hint: "${state.currentEntry.en}" (${state.currentEntry.category})`;
  dom.hintBanner.classList.remove("hidden");
}

function finishRound(won, articleNote = "") {
  state.roundOver = true;
  dom.hintBtn.disabled = true;
  dom.articleChallenge.classList.add("hidden");

  document.querySelectorAll(".key-btn").forEach((btn) => {
    btn.disabled = true;
  });

  renderWordSlots(true);

  const entry = state.currentEntry;
  const displayTitle = entry.article ? `${entry.article} ${entry.word}` : entry.word;

  if (won) {
    state.streak++;
    state.masteredWords.add(entry.word);
    dom.resultCard.classList.remove("lost");
    dom.resultStatus.textContent = `🎉 Goed gedaan! ${articleNote}`;
  } else {
    state.streak = 0;
    dom.resultCard.classList.add("lost");
    dom.resultStatus.textContent = "💀 Helaas! Try the next word";
  }

  saveProgress();

  dom.fullWordDisplay.textContent = displayTitle;
  dom.translationDisplay.textContent = `English: ${entry.en}`;
  dom.exampleNlDisplay.textContent = `"${entry.exampleNl}"`;
  dom.exampleEnDisplay.textContent = entry.exampleEn;
  dom.resultCard.classList.remove("hidden");

  speakDutch(displayTitle);
}

function handleGuess(letter) {
  if (state.roundOver || state.guessedLetters.has(letter)) return;

  state.guessedLetters.add(letter);
  const keyBtn = document.querySelector(`.key-btn[data-key="${letter}"]`);
  if (keyBtn) keyBtn.disabled = true;

  if (state.targetLetters.includes(letter)) {
    if (keyBtn) keyBtn.classList.add("correct");
    renderWordSlots(false);

    const allRevealed = state.targetLetters.every((ch) => state.guessedLetters.has(ch));
    if (allRevealed) {
      if (state.currentEntry.article) {
        state.roundOver = true;
        document.querySelectorAll(".key-btn").forEach((b) => (b.disabled = true));
        dom.articleChallenge.classList.remove("hidden");
      } else {
        finishRound(true);
      }
    }
  } else {
    if (keyBtn) keyBtn.classList.add("wrong");
    drawBodyPart(BODY_PARTS[state.mistakes]);
    state.mistakes++;
    dom.livesText.textContent = `Lives: ${BODY_PARTS.length - state.mistakes} / ${BODY_PARTS.length}`;

    if (state.mistakes >= BODY_PARTS.length) {
      finishRound(false);
    }
  }
}

function bindEvents() {
  dom.newWordBtn.addEventListener("click", startNewRound);
  dom.hintBtn.addEventListener("click", useHint);

  dom.speakBtn.addEventListener("click", () => {
    if (!state.currentEntry) return;
    const phrase = state.currentEntry.article
      ? `${state.currentEntry.article} ${state.currentEntry.word}. ${state.currentEntry.exampleNl}`
      : `${state.currentEntry.word}. ${state.currentEntry.exampleNl}`;
    speakDutch(phrase);
  });

  dom.levelBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      dom.levelBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.currentLevel = btn.dataset.level;
      startNewRound();
    });
  });

  dom.articleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosen = btn.dataset.article;
      const correct = state.currentEntry.article;
      if (chosen === correct) {
        state.streak++; // Bonus streak point for guessing de/het
        finishRound(true, `(+1 Bonus: "${correct} ${state.currentEntry.word}")`);
      } else {
        finishRound(true, `(Article is "${correct} ${state.currentEntry.word}")`);
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === "Enter" && !dom.resultCard.classList.contains("hidden")) {
      startNewRound();
      return;
    }

    const upper = e.key.toUpperCase();
    if (/^[A-Z]$/.test(upper)) {
      handleGuess(upper);
    }
  });
}

async function init() {
  loadProgress();
  buildKeyboard();
  bindEvents();

  try {
    const res = await fetch("data/words.json");
    if (!res.ok) throw new Error("Failed to load Dutch dictionary");
    state.dictionary = await res.json();
    startNewRound();
  } catch (err) {
    console.error(err);
    dom.wordContainer.textContent = "Run with Live Server or GitHub Pages to load words.json.";
  }
}

init();