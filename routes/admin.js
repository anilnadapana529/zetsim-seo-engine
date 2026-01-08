import express from "express";
import fs from "fs";
import path from "path";
import { createShopifyPage } from "../shopify.js";

const router = express.Router();

const KEYWORDS_FILE = path.resolve("data/keywords.json");
const PAGES_FILE = path.resolve("data/pages.json");

/* =========================
   SAFE JSON READER
========================= */
function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (err) {
    console.error(`Failed reading ${filePath}`, err.message);
    return fallback;
  }
}

/* =========================
   ADMIN APIs (NO AUTH)
========================= */

/* GET keywords */
router.get("/api/keywords", (req, res) => {
  const data = readJsonSafe(KEYWORDS_FILE, { keywords: [] });
  res.json(data.keywords || []);
});

/* GET pages */
router.get("/api/pages", (req, res) => {
  const data = readJsonSafe(PAGES_FILE, []);
  res.json(data);
});

/* Dashboard stats */
router.get("/api/stats", (req, res) => {
  const keywords = readJsonSafe(KEYWORDS_FILE, { keywords: [] }).keywords;
  const pages = readJsonSafe(PAGES_FILE, []);

  res.json({
    totalKeywords: keywords.length,
    generatedPages: pages.length,
    pendingKeywords: keywords.filter(k => k.status !== "generated").length
  });
});

/* 🔍 GET single page by slug */
router.get("/api/pages/:slug", (req, res) => {
  const pages = readJsonSafe(PAGES_FILE, []);
  const page = pages.find(p => p.slug === req.params.slug);

  if (!page) {
    return res.status(404).json({ error: "Page not found" });
  }

  res.send(`
    <html>
      <head>
        <title>${page.keyword}</title>
        <meta charset="utf-8" />
        <style>
          body { font-family: system-ui; padding: 40px; max-width: 900px; margin:auto }
        </style>
      </head>
      <body>
        ${page.content}
      </body>
    </html>
  `);
});
router.post("/api/shopify/publish", async (req, res) => {
  const { slug, shop, accessToken } = req.body;
  const pages = readJsonSafe(PAGES_FILE, []);
  const page = pages.find(p => p.slug === slug);

  if (!page) return res.status(404).json({ error: "Page not found" });

  const shopifyPage = await createShopifyPage({
    shop,
    accessToken,
    title: page.keyword,
    handle: page.slug,
    bodyHtml: page.content,
    seoTitle: page.keyword,
    seoDescription: page.keyword
  });

  res.json({ success: true, shopifyPage });
});


/* =========================
   PUBLISH PAGE TO SHOPIFY
========================= */
router.post("/api/publish-shopify", async (req, res) => {
  try {
    const { slug, shop, accessToken } = req.body;

    if (!slug || !shop || !accessToken) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const pages = readJsonSafe(PAGES_FILE, []);
    const page = pages.find(p => p.slug === slug);

    if (!page) {
      return res.status(404).json({ error: "Page not found" });
    }

    const result = await createShopifyPage({
      shop,
      accessToken,
      title: page.keyword,
      handle: page.slug,
      bodyHtml: page.content,
      seoTitle: page.keyword,
      seoDescription: page.keyword
    });

    res.json({
      success: true,
      shopifyPage: result
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
