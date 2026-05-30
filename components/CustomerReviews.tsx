"use client";

import { useEffect, useState } from "react";
import type { Review, ReviewsResponse } from "@/types";

interface CustomerReviewsProps {
    productId: string;
}

const SOURCE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
    amazon: { bg: "#FFF3E0", text: "#E65100", label: "Amazon" },
    flipkart: { bg: "#E8F5E9", text: "#2E7D32", label: "Flipkart" },
    croma: { bg: "#E3F2FD", text: "#1565C0", label: "Croma" },
};

function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
    return (
        <span className="star-rating" style={{ fontSize: size }}>
            {[1, 2, 3, 4, 5].map((star) => (
                <span
                    key={star}
                    style={{ color: star <= rating ? "#F59E0B" : "#D1D5DB" }}
                >
                    ★
                </span>
            ))}
        </span>
    );
}

export default function CustomerReviews({ productId }: CustomerReviewsProps) {
    const [data, setData] = useState<ReviewsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [showAll, setShowAll] = useState(false);

    useEffect(() => {
        fetch(`/api/reviews/${productId}`)
            .then((res) => res.json())
            .then((d) => {
                setData(d);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [productId]);

    if (loading) {
        return (
            <div className="reviews-section">
                <h2>Customer Reviews</h2>
                <p style={{ color: "var(--color-text-secondary)" }}>Loading reviews...</p>
            </div>
        );
    }

    if (!data || data.reviews.length === 0) {
        return (
            <div className="reviews-section">
                <h2>Customer Reviews</h2>
                <p style={{ color: "var(--color-text-secondary)" }}>No reviews available yet.</p>
            </div>
        );
    }

    const displayReviews = showAll ? data.reviews : data.reviews.slice(0, 5);

    return (
        <div className="reviews-section">
            <h2>Customer Reviews</h2>

            {/* Rating Summary */}
            <div className="reviews-summary">
                <div className="rating-overview">
                    <div className="rating-big-number">{data.averageRating.toFixed(1)}</div>
                    <StarRating rating={Math.round(data.averageRating)} size={20} />
                    <div className="rating-total">
                        Based on {data.totalReviews.toLocaleString("en-IN")} reviews
                    </div>
                    <div className="rating-sources">
                        from Amazon, Flipkart & Croma
                    </div>
                </div>
                <div className="rating-breakdown">
                    {[5, 4, 3, 2, 1].map((star) => {
                        const count = data.ratingBreakdown[star] || 0;
                        const pct = data.totalReviews > 0 ? (count / data.totalReviews) * 100 : 0;
                        return (
                            <div key={star} className="breakdown-row">
                                <span className="breakdown-label">{star}★</span>
                                <div className="breakdown-bar-bg">
                                    <div
                                        className="breakdown-bar-fill"
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                                <span className="breakdown-count">{count}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Individual Reviews */}
            <div className="reviews-list">
                {displayReviews.map((review: Review) => {
                    const source = SOURCE_COLORS[review.source] || { bg: "#F0F0F0", text: "#333", label: review.source };
                    return (
                        <div key={review.id} className="review-card">
                            <div className="review-header">
                                <div className="review-author-info">
                                    <div className="review-avatar">
                                        {review.author.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="review-author">{review.author}</div>
                                        <div className="review-meta">
                                            <span
                                                className="review-source-badge"
                                                style={{ background: source.bg, color: source.text }}
                                            >
                                                {source.label}
                                            </span>
                                            {review.verified && (
                                                <span className="review-verified">✓ Verified Purchase</span>
                                            )}
                                            <span className="review-date">
                                                {new Date(review.date).toLocaleDateString("en-IN", {
                                                    year: "numeric",
                                                    month: "short",
                                                    day: "numeric",
                                                })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <StarRating rating={review.rating} />
                            </div>
                            <h4 className="review-title">{review.title}</h4>
                            <p className="review-body">{review.body}</p>
                            <div className="review-footer">
                                <button className="review-helpful-btn">
                                    👍 Helpful ({review.helpfulCount})
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {data.reviews.length > 5 && (
                <button
                    className="btn btn-outline show-more-btn"
                    onClick={() => setShowAll(!showAll)}
                >
                    {showAll ? "Show Less" : `Show All ${data.reviews.length} Reviews`}
                </button>
            )}
        </div>
    );
}
