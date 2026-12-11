// Select all navigation buttons
const navLinks = document.querySelectorAll(".nav-link");

// Select all page sections
const pageSections = document.querySelectorAll(".page-section");

// Select page title
const pageTitle = document.getElementById("pageTitle");

// Navigation functionality
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    // Get selected section name
    const selectedView = link.dataset.view;

    // Remove active class from all navigation buttons
    navLinks.forEach((nav) => {
      nav.classList.remove("active");
    });

    // Add active class to clicked navigation button
    link.classList.add("active");

    // Hide all page sections
    pageSections.forEach((section) => {
      section.classList.remove("active");
    });

    // Show selected page section
    const selectedSection = document.getElementById(selectedView);

    if (selectedSection) {
      selectedSection.classList.add("active");
    }

    // Update header title
    pageTitle.textContent = link.querySelector("span").textContent;

    if (selectedView === "words") {
      renderSavedWords(savedSearch.value);
    }
  });
});

/* =================================
   DICTIONARY SEARCH FUNCTIONALITY
================================= */

// Select HTML elements
const wordInput = document.getElementById("wordInput");
const searchBtn = document.getElementById("searchBtn");
const resultContainer = document.getElementById("resultContainer");

// Search button click
searchBtn.addEventListener("click", searchDictionary);

// Search using Enter key
wordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchDictionary();
  }
});

// Main search function
async function searchDictionary() {
  const word = wordInput.value.trim();

  // Validate input
  if (!word) {
    resultContainer.innerHTML = `
            <div class="message error-message">
                Please enter a word to search.
            </div>
        `;

    return;
  }

  try {
    // Show loading message
    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";

    resultContainer.innerHTML = `
            <div class="message loading-message">
                <i class="fa-solid fa-spinner fa-spin"></i>
                Searching for "${escapeHTML(word)}"...
            </div>
        `;

    // Fetch data from API
    const data = await fetchWord(word);

    // Display API result
    displayWord(data);
  } catch (error) {
    if (error.message === "WORD_NOT_FOUND") {
      resultContainer.innerHTML = `
                <div class="message error-message">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <h3>Word not found!</h3>
                    <p>
                        We couldn't find "${escapeHTML(word)}".
                        Please check your spelling.
                    </p>
                </div>
            `;
    } else {
      resultContainer.innerHTML = `
                <div class="message error-message">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <h3>Something went wrong!</h3>
                    <p>Please check your internet connection and try again.</p>
                </div>
            `;
    }
  } finally {
    // Restore search button
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
}

// Safely display external API text in HTML
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

// Display dictionary result

function displayWord(data) {
  const entry = data[0];

  // Get phonetic text
  const phonetic =
    entry.phonetic ||
    entry.phonetics?.find((item) => item.text)?.text ||
    "Pronunciation unavailable";

  // Find available audio URL
  const audioData = entry.phonetics?.find(
    (item) => item.audio && item.audio.trim() !== "",
  );

  const audioUrl = audioData ? audioData.audio : null;

  // Create meanings HTML
  const meaningsHTML = entry.meanings
    .map((meaning) => {
      const definitionsHTML = meaning.definitions
        .map((item, index) => {
          return `
                <div class="definition-item">

                    <p class="definition-number">
                        Definition ${index + 1}
                    </p>

                    <p class="definition-text">
                        ${escapeHTML(item.definition)}
                    </p>

                    ${
                      item.example
                        ? `<p class="example-text">
                                Example: "${escapeHTML(item.example)}"
                               </p>`
                        : ""
                    }

                </div>
            `;
        })
        .join("");

      return `
            <div class="meaning-card">

                <h3 class="part-of-speech">
                    ${escapeHTML(meaning.partOfSpeech)}
                </h3>

                ${definitionsHTML}

            </div>
        `;
    })
    .join("");

  // Display complete result
  resultContainer.innerHTML = `

        <div class="word-result">

            
<div class="word-header">

  <div>
    <h1>${escapeHTML(entry.word)}</h1>

    <p class="phonetic-text">
      ${escapeHTML(phonetic)}
    </p>
  </div>

  <div class="word-actions">

    <button class="save-btn" id="saveWordBtn">
      <i class="fa-solid fa-bookmark"></i>
      Save Word
    </button>

    <button
      class="audio-btn"
      id="audioBtn"
      ${!audioUrl ? "disabled" : ""}
      title="${audioUrl ? "Play pronunciation" : "Audio unavailable"}"
      aria-label="Play pronunciation"
    >
      <i class="fa-solid fa-volume-high"></i>
    </button>

  </div>

</div>


            ${
              !audioUrl
                ? `<p class="audio-unavailable">
                    Audio pronunciation is not available for this word.
                   </p>`
                : ""
            }

            <div class="meanings-section">

                <h2>Meanings & Definitions</h2>

                ${meaningsHTML}

            </div>

        </div>

    `;

  // Add audio button event
  const audioBtn = document.getElementById("audioBtn");
  const audioIcon = audioBtn.querySelector("i");

  audioBtn.addEventListener("click", () => {
    playPronunciation(entry, audioIcon);
  });

  // Save word functionality
  const saveBtn = document.getElementById("saveWordBtn");

  saveBtn.addEventListener("click", () => {
    const wordData = {
      word: entry.word,
      phonetic: phonetic,
      audioUrl: audioUrl,

      meanings: entry.meanings.map((meaning) => ({
        partOfSpeech: meaning.partOfSpeech,

        definitions: meaning.definitions.map((item) => ({
          definition: item.definition,
          example: item.example || "",
        })),
      })),
    };

    const isSaved = saveWord(wordData);

    if (isSaved) {
      saveBtn.innerHTML = `
        <i class="fa-solid fa-check"></i>
        Saved
      `;

      saveBtn.disabled = true;
      updateStats();
      showToast("Word saved successfully!", "success");
    } else {
      showToast("This word is already saved!", "warning");
    }
  });
}

const savedWordsContainer = document.getElementById("savedWordsContainer");

const savedSearch = document.getElementById("savedSearch");

// Display saved words
function renderSavedWords(searchText = "") {
  const words = searchText.trim()
    ? searchSavedWords(searchText.trim())
    : getSavedWords();

  if (words.length === 0) {
    savedWordsContainer.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-bookmark"></i>
        <h3>
          ${searchText ? "No matching words found" : "No words saved yet"}
        </h3>
        <p>
          ${
            searchText
              ? "Try searching with another word."
              : "Start searching and save your favourite words."
          }
        </p>
      </div>
    `;

    return;
  }

  savedWordsContainer.innerHTML = words
    .map((item) => {
      const firstMeaning = item.meanings[0];
      const firstDefinition = firstMeaning.definitions[0];

      return `
      <div class="saved-word-card">

        <div class="saved-word-header">

          <div>
            <h3>${escapeHTML(item.word)}</h3>

            <span class="saved-phonetic">
              ${escapeHTML(item.phonetic)}
            </span>
          </div>

          <button
            class="delete-btn"
            data-word="${escapeHTML(item.word)}"
            title="Delete word"
          >
            <i class="fa-solid fa-trash"></i>
          </button>

        </div>

        <span class="part-of-speech">
          ${escapeHTML(firstMeaning.partOfSpeech)}
        </span>

        <p class="saved-definition">
          ${escapeHTML(firstDefinition.definition)}
        </p>

        ${
          firstDefinition.example
            ? `<p class="example-text">
                Example: ${escapeHTML(firstDefinition.example)}
              </p>`
            : ""
        }

      </div>
    `;
    })
    .join("");
}

// Search saved words
savedSearch.addEventListener("input", () => {
  renderSavedWords(savedSearch.value);
});

// Delete saved word using event delegation
savedWordsContainer.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".delete-btn");

  if (!deleteBtn) return;

  const word = deleteBtn.dataset.word;

  deleteWord(word);

  renderSavedWords(savedSearch.value);

  updateStats();
});

/* =================================
   AUDIO PRONUNCIATION
================================= */

// Store current audio object
let currentAudio = null;

// Play pronunciation

async function playPronunciation(wordData, audioIcon) {
  const word = wordData.word;

  const phonetics = Array.isArray(wordData.phonetics) ? wordData.phonetics : [];

  const audioUrl = phonetics.find(
    (item) => item.audio && item.audio.trim() !== "",
  )?.audio;

  // Stop previous audio
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  window.speechSynthesis.cancel();

  let fallbackStarted = false;

  // Browser speech fallback
  function useSpeechFallback() {
    if (fallbackStarted) return;
    fallbackStarted = true;

    audioIcon.className = "fa-solid fa-volume-high";

    if (!("speechSynthesis" in window)) {
      showToast("Pronunciation is not supported in this browser.", "error");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(word);

    utterance.lang = "en-US";
    utterance.rate = 0.85;

    utterance.onstart = () => {
      audioIcon.className = "fa-solid fa-pause";
    };

    utterance.onend = () => {
      audioIcon.className = "fa-solid fa-volume-high";
    };

    utterance.onerror = (error) => {
      console.error("Speech error:", error);
      audioIcon.className = "fa-solid fa-volume-high";
    };

    window.speechSynthesis.speak(utterance);
  }

  // No dictionary audio available
  if (!audioUrl) {
    useSpeechFallback();
    return;
  }

  try {
    currentAudio = new Audio(audioUrl);

    audioIcon.className = "fa-solid fa-spinner fa-spin";

    currentAudio.onended = () => {
      audioIcon.className = "fa-solid fa-volume-high";
    };

    currentAudio.onerror = () => {
      console.warn("Dictionary audio unavailable. Using speech fallback.");
      useSpeechFallback();
    };

    await currentAudio.play();

    if (!fallbackStarted) {
      audioIcon.className = "fa-solid fa-pause";
    }
  } catch (error) {
    console.warn("Dictionary audio failed:", error.name, error.message);

    useSpeechFallback();
  }
}

function stopCurrentAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

renderSavedWords();

// ===============================
// QUIZ MODE
// ===============================

const quizContent = document.getElementById("quizContent");
const startQuizBtn = document.getElementById("startQuizBtn");

let currentQuizWord = null;
let previousQuizWord = null;

// Start Quiz
startQuizBtn.addEventListener("click", startQuiz);

function startQuiz() {
  const savedWords = getSavedWords();

  if (savedWords.length === 0) {
    quizContent.innerHTML = `
      <h3>No words available!</h3>
      <p>Please save some words before starting the quiz.</p>

      <button id="restartQuizBtn">
        Try Again
      </button>
    `;

    document
      .getElementById("restartQuizBtn")
      .addEventListener("click", startQuiz);

    return;
  }

  showQuizQuestion();
}

// Show Random Question
function showQuizQuestion() {
  const savedWords = getSavedWords();

  if (savedWords.length === 0) {
    quizContent.innerHTML = `
      <h3>No saved words available.</h3>
    `;
    return;
  }

  let availableWords = savedWords;

  // Avoid repeating the previous word
  if (savedWords.length > 1) {
    availableWords = savedWords.filter(
      (item) => item.word !== previousQuizWord,
    );
  }

  const randomIndex = Math.floor(Math.random() * availableWords.length);

  currentQuizWord = availableWords[randomIndex];

  previousQuizWord = currentQuizWord.word;

  // Get all available definitions
  const definitions = [];

  currentQuizWord.meanings.forEach((meaning) => {
    meaning.definitions.forEach((definition) => {
      definitions.push({
        definition: definition.definition,
        partOfSpeech: meaning.partOfSpeech,
      });
    });
  });

  if (definitions.length === 0) {
    quizContent.innerHTML = `
      <p>No definition available for this word.</p>
      <button id="nextQuizBtn">Next Question</button>
    `;

    document
      .getElementById("nextQuizBtn")
      .addEventListener("click", showQuizQuestion);

    return;
  }

  const randomDefinition =
    definitions[Math.floor(Math.random() * definitions.length)];

  renderQuizQuestion(randomDefinition);
}

// Render Question
function renderQuizQuestion(question) {
  quizContent.innerHTML = `
    <div class="quiz-card">

      <span class="quiz-label">Guess the Word</span>

      <h3>What is the word for this definition?</h3>

      <p class="quiz-definition">
        ${escapeHTML(question.definition)}
      </p>

      <span class="quiz-part">
        ${escapeHTML(question.partOfSpeech || "")}
      </span>

      <button id="revealWordBtn">
        Reveal Answer
      </button>

      <div id="quizAnswer"></div>

    </div>
  `;

  document
    .getElementById("revealWordBtn")
    .addEventListener("click", revealQuizAnswer);
}

// Reveal Answer
function revealQuizAnswer() {
  const quizAnswer = document.getElementById("quizAnswer");

  quizAnswer.innerHTML = `
    <h2 class="quiz-word">
      ${escapeHTML(currentQuizWord.word)}
    </h2>

    <p>Did you know this word?</p>

    <div class="quiz-actions">

      <button id="knownBtn">
        I knew it
      </button>

      <button id="unknownBtn">
        I didn't know it
      </button>

    </div>
  `;

  document.getElementById("revealWordBtn").disabled = true;

  document
    .getElementById("knownBtn")
    .addEventListener("click", () => submitQuizAnswer(true));

  document
    .getElementById("unknownBtn")
    .addEventListener("click", () => submitQuizAnswer(false));
}

// Save Quiz Answer
function submitQuizAnswer(knewIt) {
  saveQuizAnswer(knewIt);

  recordLearningActivity();

  updateStats();

  const stats = getQuizStats();
  const accuracy = getQuizAccuracy();

  quizContent.innerHTML = `
    <div class="quiz-result">

      <h3>
        ${knewIt ? "Great job!" : "Keep practicing!"}
      </h3>

      <p>
        ${knewIt ? "You knew this word." : "This word needs more practice."}
      </p>

      <p>Correct: ${stats.known}</p>
      <p>Incorrect: ${stats.unknown}</p>
      <p>Accuracy: ${accuracy}%</p>

      <button id="nextQuestionBtn">
        Next Question
      </button>

    </div>
  `;

  document
    .getElementById("nextQuestionBtn")
    .addEventListener("click", showQuizQuestion);
}

// ===============================
// STATISTICS DASHBOARD
// ===============================

const totalWordsElement = document.getElementById("totalWords");
const accuracyElement = document.getElementById("accuracy");

const quizKnownElement = document.getElementById("quizKnown");
const quizUnknownElement = document.getElementById("quizUnknown");
const totalAttemptsElement = document.getElementById("totalAttempts");

const currentStreakElement = document.getElementById("currentStreak");

const bestStreakElement = document.getElementById("bestStreak");

function updateStats() {
  // Get saved vocabulary
  const savedWords = getSavedWords();

  // Get quiz statistics
  const quizStats = getQuizStats();

  // Calculate total attempts
  const totalAttempts = quizStats.known + quizStats.unknown;

  // Calculate accuracy
  const accuracy = getQuizAccuracy();

  // Update dashboard
  totalWordsElement.textContent = savedWords.length;

  accuracyElement.textContent = `${accuracy}%`;

  quizKnownElement.textContent = quizStats.known;

  quizUnknownElement.textContent = quizStats.unknown;

  totalAttemptsElement.textContent = totalAttempts;

  if (totalAttempts === 0) {
    accuracyElement.textContent = "0%";
  } else {
    accuracyElement.textContent = `${getQuizAccuracy()}%`;
  }
  updateStreakStats();
}

// Initial dashboard update
updateStats();

const resetStatsBtn = document.getElementById("resetStatsBtn");

resetStatsBtn.addEventListener("click", () => {
  const confirmReset = confirm(
    "Are you sure you want to reset your quiz statistics?",
  );

  if (!confirmReset) return;

  resetQuizStats();

  updateStats();

  showToast("Quiz statistics reset successfully!", "success");
});

// Update streak dashboard
function updateStreakStats() {
  const streak = getStreakData();

  // A streak expires if the user missed yesterday
  const isActive =
    streak.lastActiveDate === getTodayDate() ||
    streak.lastActiveDate === getYesterdayDate();

  const currentStreak = isActive ? streak.currentStreak : 0;

  currentStreakElement.textContent = `${currentStreak} Days`;

  bestStreakElement.textContent = `${streak.bestStreak} Days`;
}

function showToast(message, type = "success") {
  const toastContainer = document.getElementById("toastContainer");

  const icons = {
    success: "✓",
    error: "✕",
    warning: "⚠",
    info: "ℹ",
  };

  const toast = document.createElement("div");

  toast.className = `toast ${type}`;

  const messageElement = document.createElement("span");
  messageElement.className = "toast-message";
  messageElement.textContent = message;

  const icon = document.createElement("span");
  icon.className = "toast-icon";
  icon.textContent = icons[type] || icons.info;

  const closeBtn = document.createElement("button");
  closeBtn.className = "toast-close";
  closeBtn.innerHTML = "&times;";
  closeBtn.setAttribute("aria-label", "Close notification");

  toast.append(icon, messageElement, closeBtn);
  toastContainer.appendChild(toast);

  let timeout;

  function removeToast() {
    clearTimeout(timeout);

    if (!toast.isConnected) return;

    toast.classList.add("hide");

    setTimeout(() => {
      toast.remove();
    }, 300);
  }

  closeBtn.addEventListener("click", removeToast);

  timeout = setTimeout(removeToast, 3000);
}
