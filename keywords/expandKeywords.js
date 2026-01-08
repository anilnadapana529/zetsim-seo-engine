import { getGoogleSuggestions } from "./googleAutocomplete.js";

const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");
const MODIFIERS = [
  "best",
  "price",
  "buy",
  "for tourists",
  "for iphone",
  "for android",
  "unlimited",
  "cheap",
  "how to buy"
];

export async function expandKeyword(seed) {
  const results = new Set();

  // Alphabet expansion
  for (const letter of ALPHABET) {
    const query = `${seed} ${letter}`;
    const suggestions = await getGoogleSuggestions(query);
    suggestions.forEach(k => results.add(k));
  }

  // Modifier expansion
  for (const mod of MODIFIERS) {
    const query = `${seed} ${mod}`;
    const suggestions = await getGoogleSuggestions(query);
    suggestions.forEach(k => results.add(k));
  }

  return Array.from(results);
}
