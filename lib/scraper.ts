/**
 * Price Scraper Service
 * Attempts to fetch real prices from Amazon, Flipkart, and Croma.
 * Falls back to simulated market-realistic prices when blocked.
 */

// ─── Types ────────────────────────────────────────────────────────
export interface ScrapedPrice {
    amount: number;
    originalPrice: number | null;
    inStock: boolean;
    shipping: string;
    source: "live" | "simulated";
}

interface ScraperResult {
    retailerSlug: string;
    price: ScrapedPrice | null;
}

// ─── Browser-like headers to reduce blocking ──────────────────────
const BROWSER_HEADERS: Record<string, string> = {
    "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Language": "en-IN,en;q=0.9,hi;q=0.8",
    "Accept-Encoding": "gzip, deflate, br",
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
};

// ─── HTML Price Extractors ────────────────────────────────────────

function extractNumber(text: string): number | null {
    // Remove ₹, commas, spaces and parse
    const cleaned = text.replace(/[₹,\s]/g, "").trim();
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
}

/**
 * Scrape price from Amazon India
 */
async function scrapeAmazon(url: string): Promise<ScrapedPrice | null> {
    try {
        const res = await fetch(url, {
            headers: { ...BROWSER_HEADERS, Referer: "https://www.google.com/" },
            signal: AbortSignal.timeout(8000),
        });

        if (!res.ok) return null;
        const html = await res.text();

        // Check for CAPTCHA/robot page
        if (html.includes("captcha") || html.includes("Robot Check")) return null;

        // Extract current price (multiple possible selectors)
        let price: number | null = null;
        const pricePatterns = [
            /class="a-price-whole"[^>]*>([0-9,]+)/,
            /id="priceblock_dealprice"[^>]*>[^₹]*₹\s*([0-9,.]+)/,
            /id="priceblock_ourprice"[^>]*>[^₹]*₹\s*([0-9,.]+)/,
            /class="a-offscreen"[^>]*>₹([0-9,.]+)/,
        ];
        for (const pattern of pricePatterns) {
            const match = html.match(pattern);
            if (match) {
                price = extractNumber(match[1]);
                if (price && price > 100) break;
            }
        }

        if (!price) return null;

        // Extract MRP/original price
        let originalPrice: number | null = null;
        const mrpMatch = html.match(/class="a-price a-text-price"[^>]*>.*?<span[^>]*>₹([0-9,.]+)/s);
        if (mrpMatch) originalPrice = extractNumber(mrpMatch[1]);

        // Check stock
        const outOfStock = html.includes("Currently unavailable") || html.includes("out of stock");

        return {
            amount: price,
            originalPrice,
            inStock: !outOfStock,
            shipping: html.includes("FREE Delivery") ? "Free (Prime)" : "Standard Delivery",
            source: "live",
        };
    } catch {
        return null;
    }
}

/**
 * Scrape price from Flipkart
 */
async function scrapeFlipkart(url: string): Promise<ScrapedPrice | null> {
    try {
        const res = await fetch(url, {
            headers: { ...BROWSER_HEADERS, Referer: "https://www.google.com/" },
            signal: AbortSignal.timeout(8000),
        });

        if (!res.ok) return null;
        const html = await res.text();

        // Extract price
        let price: number | null = null;
        const pricePatterns = [
            /class="_30jeq3[^"]*"[^>]*>₹([0-9,.]+)/,
            /class="Nx9bqj[^"]*"[^>]*>₹([0-9,.]+)/,
            /"sellingPrice":(\d+)/,
        ];
        for (const pattern of pricePatterns) {
            const match = html.match(pattern);
            if (match) {
                price = extractNumber(match[1]);
                if (price && price > 100) break;
            }
        }

        if (!price) return null;

        // Extract MRP
        let originalPrice: number | null = null;
        const mrpPatterns = [
            /class="_3I9_wc[^"]*"[^>]*>₹([0-9,.]+)/,
            /class="yRaY8j[^"]*"[^>]*>₹([0-9,.]+)/,
            /"mrp":(\d+)/,
        ];
        for (const pattern of mrpPatterns) {
            const match = html.match(pattern);
            if (match) {
                originalPrice = extractNumber(match[1]);
                if (originalPrice) break;
            }
        }

        const outOfStock = html.includes("Coming Soon") || html.includes("Sold Out");

        return {
            amount: price,
            originalPrice,
            inStock: !outOfStock,
            shipping: "Free Delivery",
            source: "live",
        };
    } catch {
        return null;
    }
}

/**
 * Scrape price from Croma
 */
async function scrapeCroma(url: string): Promise<ScrapedPrice | null> {
    try {
        const res = await fetch(url, {
            headers: { ...BROWSER_HEADERS, Referer: "https://www.google.com/" },
            signal: AbortSignal.timeout(8000),
        });

        if (!res.ok) return null;
        const html = await res.text();

        let price: number | null = null;
        const pricePatterns = [
            /"price":\s*"?(\d+)"?/,
            /class="pdpPrice[^"]*"[^>]*>.*?₹\s*([0-9,.]+)/s,
            /class="new-price[^"]*"[^>]*>.*?₹\s*([0-9,.]+)/s,
        ];
        for (const pattern of pricePatterns) {
            const match = html.match(pattern);
            if (match) {
                price = extractNumber(match[1]);
                if (price && price > 100) break;
            }
        }

        if (!price) return null;

        let originalPrice: number | null = null;
        const mrpMatch = html.match(/class="old-price[^"]*"[^>]*>.*?₹\s*([0-9,.]+)/s);
        if (mrpMatch) originalPrice = extractNumber(mrpMatch[1]);

        const outOfStock = html.includes("out of stock") || html.includes("Notify Me");

        return {
            amount: price,
            originalPrice,
            inStock: !outOfStock,
            shipping: html.includes("Free") ? "Free Delivery" : "₹99 Shipping",
            source: "live",
        };
    } catch {
        return null;
    }
}

// ─── Simulated Price Generator ─────────────────────────────────────

/**
 * Generates a realistic simulated price based on a base price.
 * Adds market-like variation across retailers.
 */
export function generateSimulatedPrice(
    basePrice: number,
    mrp: number,
    retailerSlug: string
): ScrapedPrice {
    // Each retailer has a typical pricing offset
    const offsets: Record<string, number> = {
        amazon: 0.02,      // Amazon is typically +2% above cheapest
        flipkart: -0.02,   // Flipkart is often cheapest
        croma: 0.05,       // Croma is typically +5%
    };

    const offset = offsets[retailerSlug] || 0;
    // Add ±3% random variation
    const variation = (Math.random() - 0.5) * 0.06;
    const price = Math.round(basePrice * (1 + offset + variation));

    return {
        amount: Math.max(price, Math.round(basePrice * 0.85)),
        originalPrice: mrp,
        inStock: Math.random() > 0.08, // 92% chance in stock
        shipping: retailerSlug === "amazon"
            ? "Free (Prime)"
            : retailerSlug === "flipkart"
                ? "Free Delivery"
                : Math.random() > 0.5
                    ? "Free Delivery"
                    : "₹99 Shipping",
        source: "simulated",
    };
}

// ─── Main Scrape Function ──────────────────────────────────────────

const SCRAPER_MAP: Record<string, (url: string) => Promise<ScrapedPrice | null>> = {
    amazon: scrapeAmazon,
    flipkart: scrapeFlipkart,
    croma: scrapeCroma,
};

/**
 * Attempt to scrape a price from a retailer URL.
 * Returns the scraped price or null if scraping fails.
 */
export async function scrapePrice(
    retailerSlug: string,
    url: string
): Promise<ScrapedPrice | null> {
    const scraper = SCRAPER_MAP[retailerSlug];
    if (!scraper) return null;
    return scraper(url);
}

/**
 * Scrape all retailers for a product.
 * For each retailer, attempts live scrape first, then falls back to simulation.
 */
export async function scrapeAllRetailers(
    affiliateLinks: { retailerSlug: string; url: string; basePrice: number; mrp: number }[]
): Promise<ScraperResult[]> {
    const results: ScraperResult[] = [];

    for (const link of affiliateLinks) {
        // Try live scrape
        const livePrice = await scrapePrice(link.retailerSlug, link.url);

        if (livePrice) {
            results.push({ retailerSlug: link.retailerSlug, price: livePrice });
        } else {
            // Fall back to simulated price
            const simulated = generateSimulatedPrice(
                link.basePrice,
                link.mrp,
                link.retailerSlug
            );
            results.push({ retailerSlug: link.retailerSlug, price: simulated });
        }
    }

    return results;
}
