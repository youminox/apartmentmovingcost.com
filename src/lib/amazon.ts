import productsData from "@/data/amazon-products.json";

export const AMAZON_TAG_US = "apartmentmovingcost-20";

export interface AmazonProduct {
  id: string;
  category: string;
  badge: string;
  brand: string;
  title: string;
  subtitle: string;
  specs: {
    capacityOrSize: string;
    filtrationOrGrade: string;
    footprintOrReach: string;
    dutyProfile: string;
  };
  features: string[];
  bestForSize: string;
  queryUS: string;
  ctaLabel: string;
}

export const AMAZON_PRODUCTS: AmazonProduct[] = productsData as AmazonProduct[];

const BY_ID = new Map<string, AmazonProduct>(
  AMAZON_PRODUCTS.map((p) => [p.id, p])
);

export function buildAmazonUrl(product: AmazonProduct): string {
  return `https://www.amazon.com/s?k=${encodeURIComponent(
    product.queryUS
  )}&tag=${AMAZON_TAG_US}`;
}

export function getAmazonProductById(id: string): AmazonProduct | undefined {
  return BY_ID.get(id);
}

export function getProductsByIds(ids?: string[], count = 3): AmazonProduct[] {
  const out: AmazonProduct[] = [];
  const used = new Set<string>();
  if (Array.isArray(ids)) {
    for (const id of ids) {
      const p = BY_ID.get(id);
      if (p && !used.has(p.id)) {
        used.add(p.id);
        out.push(p);
      }
    }
  }
  for (const p of AMAZON_PRODUCTS) {
    if (out.length >= count) break;
    if (!used.has(p.id)) {
      used.add(p.id);
      out.push(p);
    }
  }
  return out.slice(0, Math.max(count, out.length));
}

export function getContextualAmazonProducts(opts: {
  productIds?: string[];
  pillar?: string;
  slug?: string;
  apartmentSize?: string;
  count?: number;
}): AmazonProduct[] {
  const count = opts.count ?? 3;
  if (opts.productIds && opts.productIds.length > 0) {
    return getProductsByIds(opts.productIds, count);
  }

  const hay = `${opts.pillar || ""} ${opts.slug || ""} ${opts.apartmentSize || ""}`.toLowerCase();
  const scored = AMAZON_PRODUCTS.map((p, idx) => {
    let score = 0;
    if (opts.apartmentSize && p.bestForSize === opts.apartmentSize) score += 8;
    if (/box|kit|wardrobe|closet|tv|dish|studio|bedroom/.test(hay) && (p.category === "moving-box-kits" || p.category === "corrugated-boxes" || p.category === "wardrobe-and-tv-boxes")) score += 6;
    if (/tape|bubble|paper|label|fragile|pack|kitchen/.test(hay) && (p.category === "packing-tape" || p.category === "tape-guns-and-labels" || p.category === "bubble-wrap-and-paper")) score += 6;
    if (/blanket|mattress|sofa|couch|bed|stretch|wrap|furniture/.test(hay) && (p.category === "moving-blankets" || p.category === "mattress-bags" || p.category === "stretch-wrap-and-covers")) score += 6;
    if (/stair|walk-up|elevator|dolly|strap|slider|truck|diy|appliance/.test(hay) && (p.category === "lifting-straps" || p.category === "hand-trucks-and-dollies" || p.category === "furniture-sliders-and-locks")) score += 6;
    const hash = Array.from(hay).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 997, 7);
    return { p, score: score * 100 - ((idx + hash) % 37) };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.p);
}
