import fetch from "node-fetch";

/* Create Shopify Page */
export async function createShopifyPage({
  shop,
  accessToken,
  title,
  handle,
  bodyHtml,
  seoTitle,
  seoDescription,
}) {
  const url = `https://${shop}/admin/api/2024-01/pages.json`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "X-Shopify-Access-Token": accessToken,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      page: {
        title,
        handle,
        body_html: bodyHtml,
        metafields: [
          {
            namespace: "seo",
            key: "title",
            value: seoTitle,
            type: "single_line_text_field",
          },
          {
            namespace: "seo",
            key: "description",
            value: seoDescription,
            type: "single_line_text_field",
          },
        ],
      },
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  return data.page;
}

/* Fetch Shopify Products as Plans */
export async function fetchShopifyPlans({ shop, accessToken, country }) {
  const url = `https://${shop}/admin/api/2024-01/products.json?status=active&limit=250`;

  const res = await fetch(url, {
    headers: {
      "X-Shopify-Access-Token": accessToken,
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));

  const countryLower = country.toLowerCase();

  return data.products
    .filter((p) => p.tags.toLowerCase().includes(countryLower))
    .map((p) => ({
      id: p.id,
      title: p.title,
      price: p.variants[0]?.price,
      currency: p.variants[0]?.currency || "USD",
      checkoutUrl: `/products/${p.handle}`,
    }));
}
