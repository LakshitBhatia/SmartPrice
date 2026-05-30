import Link from "next/link";
import { CATEGORIES } from "@/lib/utils";

const FILTER_CHIPS = ["All", "Under ₹5,000", "Under ₹10,000", "Under ₹25,000", "50%+ Off"];

export default function CategoriesPage() {
    return (
        <>
            {/* Header */}
            <section className="categories-hero">
                <div className="container">
                    <h1>Browse Categories</h1>
                    <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 8 }}>
                        Explore thousands of electronics deals across every category
                    </p>
                    {/* Filter chips */}
                    <div style={{ display: "flex", gap: 8, marginTop: 20, flexWrap: "wrap" }}>
                        {FILTER_CHIPS.map((chip, i) => (
                            <button key={chip} className={`filter-chip${i === 0 ? " active" : ""}`}>
                                {chip}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured banner */}
            <div className="container">
                <div className="deal-hero" style={{ marginTop: 0, marginBottom: 24 }}>
                    <span className="deal-hero-badge">🔥 Featured</span>
                    <div className="deal-hero-image" style={{ width: 80, height: 80, fontSize: 40 }}>📱</div>
                    <div className="deal-hero-info">
                        <div className="deal-brand">Today&apos;s Featured</div>
                        <div className="deal-name">Best deals on Samsung, Apple, OnePlus & more</div>
                        <div className="deal-savings" style={{ marginTop: 8 }}>245 deals available right now</div>
                    </div>
                    <Link href="/search?category=smartphones" className="btn btn-primary" style={{ flexShrink: 0 }}>
                        Browse →
                    </Link>
                </div>
            </div>

            {/* Categories Grid */}
            <div className="container">
                <div className="section-header" style={{ marginBottom: 16 }}>
                    <h2 className="section-title">All Categories</h2>
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>1,519 total deals</span>
                </div>
                <div className="categories-grid">
                    {CATEGORIES.map((cat) => (
                        <Link
                            key={cat.slug}
                            href={`/search?category=${cat.slug}`}
                            className="category-large-card"
                        >
                            <div className="cat-bg" style={{ background: cat.gradient }}></div>
                            <div className="cat-content">
                                <h2>{cat.icon} {cat.name}</h2>
                                <p className="cat-count-label">{cat.count.toLocaleString()} products</p>
                                <span className="btn btn-outline" style={{ padding: "6px 16px", fontSize: 12 }}>
                                    Browse →
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </>
    );
}
