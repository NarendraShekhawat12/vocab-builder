const STORAGE_KEY = "vocabBuilderWords";

// 1. Get all saved words
function getSavedWords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.error("Unable to read saved words:", error);
    return [];
  }
}

// 2. Save a new word

function saveWord(wordData) {
  const words = getSavedWords();

  const exists = words.some(
    (item) => item.word.toLowerCase() === wordData.word.toLowerCase(),
  );

  if (exists) {
    return false;
  }

  try {
    words.push({
      ...wordData,
      savedAt: new Date().toISOString(),
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(words));

    return true;
  } catch (error) {
    console.error("Unable to save word:", error);
    throw error;
  }
}

// 3. Delete a saved word
function deleteWord(word) {
  const words = getSavedWords();

  const updatedWords = words.filter(
    (item) => item.word.toLowerCase() !== word.toLowerCase(),
  );

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedWords));
}

// 4. Search saved words
function searchSavedWords(searchText) {
  const words = getSavedWords();

  return words.filter((item) =>
    item.word.toLowerCase().includes(searchText.toLowerCase()),
  );
}

const QUIZ_STATS_KEY = "vocabBuilderQuizStats";

// Get quiz statistics
function getQuizStats() {
  try {
    const stats = JSON.parse(localStorage.getItem(QUIZ_STATS_KEY));

    return (
      stats || {
        known: 0,
        unknown: 0,
      }
    );
  } catch (error) {
    console.error("Unable to read quiz stats:", error);

    return {
      known: 0,
      unknown: 0,
    };
  }
}

// Save quiz answer
function saveQuizAnswer(knewIt) {
  const stats = getQuizStats();

  if (knewIt) {
    stats.known++;
  } else {
    stats.unknown++;
  }

  localStorage.setItem(QUIZ_STATS_KEY, JSON.stringify(stats));

  return stats;
}

// Calculate quiz accuracy
function getQuizAccuracy() {
  const stats = getQuizStats();

  const totalAttempts = stats.known + stats.unknown;

  if (totalAttempts === 0) {
    return 0;
  }

  return Math.round((stats.known / totalAttempts) * 100);
}

// Reset quiz statistics
function resetQuizStats() {
  localStorage.removeItem(QUIZ_STATS_KEY);
}

// ===============================
// DAILY LEARNING STREAK
// ===============================

const STREAK_KEY = "vocabBuilderStreak";

// Get today's local date
function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Get yesterday's local date
function getYesterdayDate() {
  const yesterday = new Date();

  yesterday.setDate(yesterday.getDate() - 1);

  const year = yesterday.getFullYear();
  const month = String(yesterday.getMonth() + 1).padStart(2, "0");
  const day = String(yesterday.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Get saved streak data
function getStreakData() {
  try {
    const streak = JSON.parse(localStorage.getItem(STREAK_KEY));

    return {
      lastActiveDate: streak?.lastActiveDate || null,
      currentStreak: Number(streak?.currentStreak) || 0,
      bestStreak: Number(streak?.bestStreak) || 0,
    };
  } catch (error) {
    console.error("Unable to read streak data:", error);

    return {
      lastActiveDate: null,
      currentStreak: 0,
      bestStreak: 0,
    };
  }
}

// Record daily learning activity
function recordLearningActivity() {
  const streak = getStreakData();

  const today = getTodayDate();
  const yesterday = getYesterdayDate();

  // Already active today
  if (streak.lastActiveDate === today) {
    return streak;
  }

  // Check consecutive days
  if (streak.lastActiveDate === yesterday) {
    streak.currentStreak++;
  } else {
    streak.currentStreak = 1;
  }

  // Update best streak
  streak.bestStreak = Math.max(streak.bestStreak, streak.currentStreak);

  streak.lastActiveDate = today;

  localStorage.setItem(STREAK_KEY, JSON.stringify(streak));

  return streak;
}
