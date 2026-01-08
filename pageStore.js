import fs from "fs";
import path from "path";

const keywordsFile = path.join("data", "keywords.json");
const pagesFile = path.join("data", "pages.json");

function readKeywordsFile() {
  const raw = JSON.parse(fs.readFileSync(keywordsFile, "utf8"));
  return raw.keywords || [];
}

function writeKeywordsFile(keywords) {
  fs.writeFileSync(
    keywordsFile,
    JSON.stringify({ keywords }, null, 2)
  );
}

export function getNewKeywords(limit = 5) {
  const keywords = readKeywordsFile();
  return keywords.filter(k => k.status === "new").slice(0, limit);
}

export function markKeywordGenerated(keyword) {
  const keywords = readKeywordsFile();

  const index = keywords.findIndex(k => k.keyword === keyword);
  if (index !== -1) {
    keywords[index].status = "generated";
    keywords[index].generatedAt = new Date().toISOString();
  }

  writeKeywordsFile(keywords);
}

export function savePage(page) {
  const pages = JSON.parse(fs.readFileSync(pagesFile, "utf8"));
  pages.push(page);
  fs.writeFileSync(pagesFile, JSON.stringify(pages, null, 2));
}
