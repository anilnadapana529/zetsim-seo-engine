import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import { generatePage, generateSeoPage } from "./ai.js";
import { createShopifyPage, fetchShopifyPlans } from "./shopify.js";
import { expandKeyword } from "./keywords/expandKeywords.js";
import { storeKeywords } from "./keywords/storeKeywords.js";
import {
  getNewKeywords,
  savePage,
  markKeywordGenerated
} from "./pageStore.js";
import adminRoutes from "./routes/admin.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

/* ----------------------------------
   PATH SETUP (ESM FIX)
---------------------------------- */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ----------------------------------
   ROOT
---------------------------------- */
app.get("/", (req, res) => {
  res.send("ZetSIM Backend Running");
});

/* ----------------------------------
   ADMIN UI (STATIC)
---------------------------------- */
app.use("/admin", express.static(path.join(__dirname, "admin")));

/* ----------------------------------
   ADMIN APIs
---------------------------------- */
app.use("/admin", adminRoutes);

/* ----------------------------------
   AI PAGE GENERATION (Single)
---------------------------------- */
app.post("/generate-page", async (req, res) => {
  try {
    const content = await generatePage(req.body);
    res.json({ success: true, content });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ----------------------------------
   BULK SEO PAGE GENERATION
---------------------------------- */
app.post("/generate-pages", async (req, res) => {
  try {
    const { brand = "ZetSIM", country = "United States", limit = 3 } = req.body;

    const keywords = getNewKeywords(limit);
    const generated = [];

    for (const k of keywords) {
      const content = await generateSeoPage({
        keyword: k.keyword,
        brand,
        country
      });

      const page = {
        keyword: k.keyword,
        slug: k.keyword.replace(/\s+/g, "-"),
        content,
        createdAt: new Date().toISOString()
      };

      savePage(page);
      markKeywordGenerated(k.keyword);
      generated.push(k.keyword);
    }

    res.json({
      success: true,
      generatedCount: generated.length,
      keywords: generated
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------
   KEYWORD DISCOVERY
---------------------------------- */
app.post("/discover-keywords", async (req, res) => {
  try {
    const { seed } = req.body;
    if (!seed) {
      return res.status(400).json({ error: "Seed keyword required" });
    }

    const keywords = await expandKeyword(seed);
    const storageResult = storeKeywords(keywords, seed);

    res.json({
      success: true,
      seed,
      discovered: keywords.length,
      stored: storageResult.totalStored,
      newlyAdded: storageResult.newlyAdded
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------
   SHOPIFY
---------------------------------- */
app.post("/shopify/publish", async (req, res) => {
  try {
    const { shop, accessToken, seo, pageInput } = req.body;

    const aiContent = await generatePage(pageInput);
    const finalHtml = `${aiContent}<div id="zetsim-plans"></div>`;

    const page = await createShopifyPage({
      shop,
      accessToken,
      title: seo.title,
      handle: seo.handle,
      bodyHtml: finalHtml,
      seoTitle: seo.metaTitle,
      seoDescription: seo.metaDescription
    });

    res.json({ success: true, page });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/shopify/plans", async (req, res) => {
  try {
    const { shop, accessToken, country } = req.body;
    const plans = await fetchShopifyPlans({ shop, accessToken, country });
    res.json({ success: true, plans });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------
   SERVER
---------------------------------- */
const PORT = 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 ZetSIM Backend running on port ${PORT}`);
});
