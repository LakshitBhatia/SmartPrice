import { formatPrice } from "@/lib/utils";
import { getRetailerColor } from "@/lib/utils";
import type { PriceWithRetailer } from "@/types";

interface PriceTableProps {
    prices: PriceWithRetailer[];
}

export default function PriceTable({ prices }: PriceTableProps) {
    return (
        <div className="comparison-section">
            <div className="comparison-card">
                <div className="comp-header">
                    <h2>Compare Prices Across Retailers</h2>
                </div>
                <table className="comparison-table">
                    <thead>
                        <tr>
                            <th>Retailer</th>
                            <th>Price</th>
                            <th>Shipping</th>
                            <th>Availability</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {prices.map((price) => {
                            const colors = getRetailerColor(price.retailer.slug);
                            return (
                                <tr
                                    key={price.id}
                                    className={price.bestDeal ? "best-deal-row" : ""}
                                >
                                    <td>
                                        <div className="retailer-cell">
                                            <span
                                                className="retailer-icon"
                                                style={{
                                                    background: colors.bg,
                                                    color: colors.text,
                                                }}
                                            >
                                                {price.retailer.name.charAt(0)}
                                            </span>
                                            {price.retailer.name}
                                            {price.bestDeal && (
                                                <span className="best-label" style={{ marginLeft: 8 }}>
                                                    BEST DEAL
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="price-cell">
                                        {formatPrice(price.amount)}
                                        {price.originalPrice && (
                                            <span className="old-price">
                                                {formatPrice(price.originalPrice)}
                                            </span>
                                        )}
                                    </td>
                                    <td>{price.shipping || "Standard"}</td>
                                    <td
                                        className={`availability-cell ${price.inStock ? "in-stock" : "out-of-stock"
                                            }`}
                                    >
                                        {price.inStock ? "✓ In Stock" : "✗ Out of Stock"}
                                    </td>
                                    <td>
                                        {price.inStock ? (
                                            <a
                                                href={price.affiliateLink || "#"}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`btn ${price.bestDeal ? "btn-primary" : "btn-outline"
                                                    }`}
                                                style={{ padding: "8px 20px", fontSize: 13 }}
                                            >
                                                Buy Now →
                                            </a>
                                        ) : (
                                            <span
                                                className="btn btn-outline"
                                                style={{
                                                    padding: "8px 20px",
                                                    fontSize: 13,
                                                    opacity: 0.5,
                                                    pointerEvents: "none",
                                                }}
                                            >
                                                Unavailable
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
