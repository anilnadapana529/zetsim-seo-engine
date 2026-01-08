import "dotenv/config";
import OpenAI from "openai";
import { buildPrompt } from "./prompt.js";

// ✅ Single OpenAI client (source of truth)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Generic page generation (already used earlier)
 */
export async function generatePage(input) {
  const prompt = buildPrompt(input);

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.6,
    messages: [
      { role: "system", content: "You are a professional SEO writer." },
      { role: "user", content: prompt },
    ],
  });

  return response.choices[0].message.content;
}

/**
 * Keyword → SEO landing page generation
 */
export async function generateSeoPage({ keyword, brand, country }) {
  const prompt = `
Generate a high-quality SEO landing page for:

Brand: ${brand}
Keyword: ${keyword}
Country: ${country}

Include:
- SEO title
- Meta description
- H1
- Introduction
- Benefits
- FAQ (3 questions)
- CTA
`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.6,
    messages: [
      { role: "system", content: "You are a professional SEO writer." },
      { role: "user", content: prompt }
    ]
  });

  return response.choices[0].message.content;
}
