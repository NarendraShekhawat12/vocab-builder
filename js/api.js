const API_URL = "https://api.dictionaryapi.dev/api/v2/entries/en/";

async function fetchWord(word) {
  try {
    // Send request to Dictionary API
    const response = await fetch(`${API_URL}${encodeURIComponent(word)}`);

    // Handle 404 error
    if (response.status === 404) {
      throw new Error("WORD_NOT_FOUND");
    }

    // Handle other HTTP errors
    if (!response.ok) {
      throw new Error("API_ERROR");
    }

    // Convert response into JavaScript data
    const data = await response.json();

    return data;
  } catch (error) {
    console.error("API Error:", error.message);

    throw error;
  }
}
