import fs from "fs";
import path from "path";

const deals = JSON.parse(fs.readFileSync("src/deals/data/fallbackDeals280.json", "utf8"));

let sql = `-- =============================================================================
-- KSAM DEAL - MIGRATION 020: SEED FULL 280 PRODUCTS & MULTI-STORE OFFERS
-- Execute this migration in your Supabase SQL Editor to populate all 280 products
-- into your remote public.products and public.product_offers tables.
-- =============================================================================

INSERT INTO public.products (
  id,
  name,
  title,
  brand,
  category,
  description,
  image_url,
  price,
  old_price,
  discount,
  discount_percent,
  rating,
  reviews,
  stock,
  availability,
  store_name,
  affiliate_url,
  is_active
) VALUES
`;

const productRows = deals.map((d) => {
  const esc = (s) => (s ? String(s).replace(/'/g, "''") : "");
  const id = d.id;
  const name = esc(d.name);
  const title = esc(d.title || d.name);
  const brand = esc(d.brand);
  const category = esc(d.category);
  const description = esc(d.description);
  const img = esc(d.image || d.image_url);
  const price = Number(d.price) || 0;
  const oldPrice = Number(d.old_price || d.mrp || price);
  const discount = Number(d.discount || d.discount_percent || 0);
  const rating = Number(d.rating) || 4.5;
  const reviews = Number(d.review_count) || 100;
  const stock = Number(d.stock) || 20;
  const availability = "In Stock";
  const store = esc(d.store || d.store_name || "Amazon");
  const affUrl = esc(d.affiliate_url || d.product_url || "#");

  return `  ('${id}', '${name}', '${title}', '${brand}', '${category}', '${description}', '${img}', ${price}, ${oldPrice}, ${discount}, ${discount}, ${rating}, ${reviews}, ${stock}, '${availability}', '${store}', '${affUrl}', true)`;
});

sql += productRows.join(",\n");
sql += `
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  title = EXCLUDED.title,
  brand = EXCLUDED.brand,
  category = EXCLUDED.category,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  price = EXCLUDED.price,
  old_price = EXCLUDED.old_price,
  discount = EXCLUDED.discount,
  discount_percent = EXCLUDED.discount_percent,
  rating = EXCLUDED.rating,
  reviews = EXCLUDED.reviews,
  stock = EXCLUDED.stock,
  availability = EXCLUDED.availability,
  store_name = EXCLUDED.store_name,
  affiliate_url = EXCLUDED.affiliate_url,
  is_active = true;

NOTIFY pgrst, 'reload schema';
`;

fs.writeFileSync("supabase/migrations/020_seed_full_280_products.sql", sql, "utf8");
console.log(`Successfully generated supabase/migrations/020_seed_full_280_products.sql with ${deals.length} products`);
