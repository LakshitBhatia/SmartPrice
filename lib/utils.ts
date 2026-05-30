import type { PriceWithRetailer, ProductWithPrices, CategoryInfo } from "@/types";

/**
 * Format price in INR (Indian Rupees)
 */
export function formatPrice(amount: number): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

/**
 * Calculate discount percentage
 */
export function calculateDiscount(
    currentPrice: number,
    originalPrice: number | null
): number {
    if (!originalPrice || originalPrice <= currentPrice) return 0;
    return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
}

/**
 * Sort prices ascending and mark the cheapest as bestDeal
 */
export function markBestDeal(
    prices: PriceWithRetailer[]
): PriceWithRetailer[] {
    if (prices.length === 0) return prices;

    const sorted = [...prices].sort((a, b) => a.amount - b.amount);

    return sorted.map((price, index) => ({
        ...price,
        bestDeal: index === 0 && price.inStock,
    }));
}

/**
 * Enrich product with computed fields
 */
export function enrichProduct(
    product: ProductWithPrices
): ProductWithPrices {
    const sortedPrices = markBestDeal(product.prices);

    const inStockPrices = sortedPrices.filter((p) => p.inStock);
    const lowestPrice = inStockPrices.length > 0 ? inStockPrices[0].amount : undefined;

    const discounts = sortedPrices
        .map((p) => calculateDiscount(p.amount, p.originalPrice))
        .filter((d) => d > 0);
    const highestDiscount = discounts.length > 0 ? Math.max(...discounts) : undefined;

    return {
        ...product,
        prices: sortedPrices,
        lowestPrice,
        highestDiscount,
    };
}

/**
 * Category definitions with icons and gradients
 */
export const CATEGORIES: CategoryInfo[] = [
    { name: "Smartphones", slug: "smartphones", icon: "📱", count: 2340, gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
    { name: "Laptops", slug: "laptops", icon: "💻", count: 1890, gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" },
    { name: "Headphones", slug: "headphones", icon: "🎧", count: 3120, gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" },
    { name: "Tablets", slug: "tablets", icon: "📟", count: 780, gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)" },
    { name: "Smart TVs", slug: "smart-tvs", icon: "📺", count: 1450, gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)" },
    { name: "Cameras", slug: "cameras", icon: "📷", count: 920, gradient: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)" },
    { name: "Smartwatches", slug: "smartwatches", icon: "⌚", count: 1150, gradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)" },
    { name: "Gaming", slug: "gaming", icon: "🎮", count: 890, gradient: "linear-gradient(135deg, #ff0844 0%, #ffb199 100%)" },
    { name: "Speakers", slug: "speakers", icon: "🔊", count: 670, gradient: "linear-gradient(135deg, #30cfd0 0%, #330867 100%)" },
];

/**
 * Get retailer badge color schemes
 */
export function getRetailerColor(slug: string): { bg: string; text: string } {
    const colors: Record<string, { bg: string; text: string }> = {
        amazon: { bg: "#FFF3E0", text: "#E65100" },
        flipkart: { bg: "#E8F5E9", text: "#2E7D32" },
        croma: { bg: "#E3F2FD", text: "#1565C0" },
        "reliance-digital": { bg: "#F3E5F5", text: "#7B1FA2" },
        "vijay-sales": { bg: "#FFF8E1", text: "#F57F17" },
        "tata-cliq": { bg: "#E8EAF6", text: "#283593" },
    };
    return colors[slug] || { bg: "#F0F0F0", text: "#333333" };
}
