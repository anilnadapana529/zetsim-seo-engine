import fetch from "node-fetch";

/**
 * Fetch Google autocomplete suggestions
 */
export async function getGoogleSuggestions(query) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(query)}`;

  const res = await fetch(url);
  const data = await res.json();

  return data[1] || [];
}
