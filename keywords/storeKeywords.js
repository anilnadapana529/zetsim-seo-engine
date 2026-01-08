import fs from "fs";
import path from "path";

const DATA_FILE = path.resolve("./data/keywords.json");

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { keywords: [] };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

/**
 * Store keywords and avoid duplicates
 */
export function storeKeywords(newKeywords, seed) {
  const data = readData();
  const existing = new Set(data.keywords.map(k => k.keyword));

  let added = 0;

  newKeywords.forEach(keyword => {
    if (!existing.has(keyword)) {
      data.keywords.push({
        keyword,
        seed,
        status: "new",        // new | published | skipped
        createdAt: new Date().toISOString()
      });
      existing.add(keyword);
      added++;
    }
  });

  writeData(data);

  return {
    totalStored: data.keywords.length,
    newlyAdded: added
  };
}
