import Link from "next/link";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import type { ProductWithPrices } from "@/types";

interface ProductCardProps {
    product: ProductWithPrices;
    showBestDeal?: boolean;
}

const categoryIcons: Record<string, string> = {
    smartphones: "📱", laptops: "💻", headphones: "🎧", tablets: "📟",
    "smart-tvs": "📺", cameras: "📷", smartwatches: "⌚", gaming: "🎮", speakers: "🔊",
};
const categoryLabels: Record<string, string> = {
    smartphones: "Mobile", laptops: "Laptop", headphones: "Audio", tablets: "Tablet",
    "smart-tvs": "Smart TV", cameras: "Camera", smartwatches: "Wearable", gaming: "Gaming", speakers: "Speaker",
};

export default function ProductCard({ product, showBestDeal = true }: ProductCardProps) {
    const bestPrice = product.prices.find((p) => p.bestDeal);
    const lowestPrice = product.lowestPrice;
    const originalPrice = bestPrice?.originalPrice;
    const discount = originalPrice ? calculateDiscount(lowestPrice || 0, originalPrice) : 0;
    const icon = categoryIcons[product.category] || "📦";
    const categoryLabel = categoryLabels[product.category] || product.category;
    const savings = originalPrice && lowestPrice ? originalPrice - lowestPrice : 0;

    return (
        <Link href={`/product/${product.id}`} className="product-card">
            <div className="card-image">
                <span className="badge-category">{categoryLabel}</span>
                {showBestDeal && bestPrice && (
                    <span className="badge-best">Best Deal</span>
                )}
                {icon}
            </div>
            <div className="card-brand">{product.brand}</div>
            <h3 className="card-name">{product.name}</h3>
            <div className="card-rating">
                <span className="stars">★★★★★</span>
                <span className="review-count">({Math.floor(Math.random() * 9000 + 1000).toLocaleString()})</span>
            </div>
            <div className="card-price-row">
                <span className="card-price">
                    {lowestPrice ? formatPrice(lowestPrice) : "N/A"}
                </span>
                {originalPrice && (
                    <span className="card-old-price">{formatPrice(originalPrice)}</span>
                )}
            </div>
            {savings > 0 && (
                <div className="card-savings">Save {formatPrice(savings)}</div>
            )}
            {discount > 0 && <span className="badge-discount">↓ {discount}% OFF</span>}
            <div className="retailer-logos" style={{ marginTop: 8 }}>
                {product.prices.slice(0, 3).map((p) => (
                    <span key={p.retailer.id} className="r-logo">{p.retailer.name}</span>
                ))}
            </div>
            <div className="card-cta">
                <button className="btn btn-secondary btn-full" style={{ marginTop: 10 }}>
                    Compare Prices
                </button>
            </div>
        </Link>
    );
}
