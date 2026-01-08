export function buildPrompt(data) {
  const {
    brand,
    platform,
    ourDomain,
    competitors,
    country,
    language,
    useCase,
    pageType,
  } = data;

  return `
You are an SEO Growth Manager and Conversion Copywriter for a global travel eSIM brand.

Brand: ${brand}
Platform: ${platform}
Website: ${ourDomain}
Competitors: ${competitors.join(", ")}
Target Country: ${country}
Language: ${language}
Use Case: ${useCase}
Page Type: ${pageType}

Rules:
- Simple Indian English
- No prices or plan data
- No competitor names
- No AI mention

Generate:
1. SEO metadata
2. H1
3. Introduction
4. Why ${brand}
5. How it works
6. Plans introduction (above plan cards)
7. Use cases
8. Comparison
9. FAQs (5)
10. CTA

Return ONLY final page content.
`;
}
