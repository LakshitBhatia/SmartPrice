import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import ProductCard from "@/components/ProductCard";
import { prisma } from "@/lib/prisma";
import { enrichProduct } from "@/lib/utils";
import { CATEGORIES } from "@/lib/utils";
import type { ProductWithPrices } from "@/types";

export const dynamic = "force-dynamic";

const CATEGORY_PILLS = [
    "All Deals", "Mobiles", "Laptops", "Audio", "TVs", "Cameras", "Tablets", "Accessories"
];

const MOCK_BARS = [
    { store: "Amazon", price: "₹89,999", width: 72, cheapest: true },
    { store: "Flipkart", price: "₹91,999", width: 80 },
    { store: "Croma", price: "₹94,990", width: 88 },
    { store: "Reliance", price: "₹96,000", width: 92 },
];

export default async function HomePage() {
    let products: ProductWithPrices[] = [];
    try {
        const rawProducts = await prisma.product.findMany({
            include: { prices: { include: { retailer: true }, orderBy: { amount: "asc" } } },
        });
        products = rawProducts.map((p) => enrichProduct(p as unknown as ProductWithPrices));
    } catch { /* DB not connected */ }

    return (
        <>
            {/* Hero */}
            <section className="hero">
                <div className="container">
                    <div className="hero-content">
                        <p className="hero-tagline">Best electronics deals, all in one place</p>
                        <h1>
                            Find the <span className="accent">Best Price.</span>
                            <br />Every Time.
                        </h1>
                        <p className="hero-subtitle">
                            Compare prices across Amazon, Flipkart, Croma, Reliance Digital &amp; more.
                            Stop overpaying — start smart shopping.
                        </p>
                        <SearchBar />
                        <div className="trending-chips">
                            <Link href="/search?q=iPhone+15" className="chip">iPhone 15</Link>
                            <Link href="/search?q=MacBook+Air+M2" className="chip">MacBook Air M2</Link>
                            <Link href="/search?q=Sony+WH-1000XM5" className="chip">Sony WH-1000XM5</Link>
                            <Link href="/search?q=Samsung+65+TV" className="chip">Samsung 65&quot; TV</Link>
                        </div>
                    </div>
                    <div className="hero-visual">
                        <div className="hero-card">
                            <div className="hero-card-title">💻 MacBook Air M2 — Best Prices</div>
                            <div className="hero-card-row best">
                                <span className="retailer-name">✓ Amazon</span>
                                <span className="retailer-price">₹89,999</span>
                                <span className="best-label">BEST</span>
                            </div>
                            <div className="hero-card-row">
                                <span className="retailer-name">Flipkart</span>
                                <span className="retailer-price">₹91,999</span>
                            </div>
                            <div className="hero-card-row">
                                <span className="retailer-name">Croma</span>
                                <span className="retailer-price">₹94,990</span>
                            </div>
                            <div className="hero-card-row">
                                <span className="retailer-name">Reliance</span>
                                <span className="retailer-price">₹96,000</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Category Pills + Browse Strip */}
            <section className="category-section" id="categories">
                <div className="container">
                    {/* Pills */}
                    <div className="category-pills">
                        {CATEGORY_PILLS.map((pill, i) => (
                            <Link
                                key={pill}
                                href={`/search?category=${pill.toLowerCase().replace(" ", "-")}`}
                                className={`category-pill${i === 0 ? " active" : ""}`}
                            >
                                {pill}
                            </Link>
                        ))}
                    </div>

                    {/* Deal of the Day */}
                    <div className="deal-hero">
                        <span className="deal-hero-badge">🏆 Best Deal</span>
                        <div className="deal-hero-image">💻</div>
                        <div className="deal-hero-info">
                            <div className="deal-brand">Apple</div>
                            <div className="deal-name">MacBook Air M2 (8GB, 256GB, Midnight)</div>
                            <div className="deal-price-row">
                                <span className="deal-price">₹89,999</span>
                                <span className="deal-mrp">₹1,14,900</span>
                            </div>
                            <div className="deal-savings">▼ 22% off · Save ₹24,901</div>
                            <div className="deal-rating">
                                <span className="deal-stars">★★★★★</span> 4.6 (2.3k reviews)
                            </div>
                        </div>
                    </div>

                    {/* Inline Price Comparison Bars */}
                    <div className="price-bar-section">
                        <div className="section-label">Price across stores</div>
                        {MOCK_BARS.map((b) => (
                            <div key={b.store} className="price-bar-row">
                                <span className="price-bar-store">{b.store}</span>
                                <div className="price-bar-track">
                                    <div
                                        className={`price-bar-fill${b.cheapest ? " cheapest" : ""}`}
                                        style={{ width: `${b.width}%` }}
                                    />
                                </div>
                                <span className={`price-bar-price${b.cheapest ? " cheapest" : ""}`}>
                                    {b.price}{b.cheapest && <span className="price-bar-check"> ✓</span>}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Category scroll */}
                    <div className="section-header" style={{ marginBottom: 12 }}>
                        <h2 className="section-title">Browse by Category</h2>
                        <Link href="/categories" className="view-all">View All →</Link>
                    </div>
                    <div className="category-scroll">
                        {CATEGORIES.map((cat) => (
                            <Link key={cat.slug} href={`/search?category=${cat.slug}`} className="category-card">
                                <span className="cat-icon">{cat.icon}</span>
                                <span className="cat-name">{cat.name}</span>
                                <span className="cat-count">{cat.count.toLocaleString()} products</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Hot Deals Grid */}
            <section className="deals-section" id="deals">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">🔥 Hot Deals Today</h2>
                        <Link href="/search" className="view-all">View All →</Link>
                    </div>
                    <div className="product-grid">
                        {products.length > 0 ? (
                            products.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))
                        ) : (
                            /* Fallback mock cards when DB not connected */
                            [
                                { id: "1", icon: "📱", brand: "Samsung", name: "Galaxy S24 5G", price: "₹54,999", mrp: "₹74,999", save: "₹20,000", badge: "🔥 Hot", badgeClass: "badge-hot" },
                                { id: "2", icon: "🎧", brand: "Sony", name: "WH-1000XM5", price: "₹24,990", mrp: "₹34,990", save: "₹10,000", badge: "Top Pick", badgeClass: "badge-top-pick" },
                                { id: "3", icon: "📱", brand: "Nothing", name: "Phone 2a Plus", price: "₹22,999", mrp: "₹31,999", save: "₹9,000", badge: "28% off", badgeClass: "badge-discount" },
                                { id: "4", icon: "🎧", brand: "boAt", name: "Airdopes 141", price: "₹999", mrp: "₹3,990", save: "₹2,991", badge: "🔥 Hot", badgeClass: "badge-hot" },
                            ].map((item) => (
                                <div key={item.id} className="product-card">
                                    <div className="card-image">
                                        <span className={`badge-best ${item.badgeClass}`} style={{ right: 8, top: 8, position: "absolute" }}>{item.badge}</span>
                                        {item.icon}
                                    </div>
                                    <div className="card-brand">{item.brand}</div>
                                    <div className="card-name">{item.name}</div>
                                    <div className="card-price-row">
                                        <span className="card-price">{item.price}</span>
                                        <span className="card-old-price">{item.mrp}</span>
                                    </div>
                                    <div className="card-savings">Save {item.save}</div>
                                    <div className="retailer-logos">
                                        <span className="r-logo">Amazon</span>
                                        <span className="r-logo">Flipkart</span>
                                    </div>
                                    <div className="card-cta">
                                        <button className="btn btn-secondary btn-full" style={{ marginTop: 10 }}>
                                            Compare Prices
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="how-it-works">
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: "center", borderLeft: "none", paddingLeft: 0, marginBottom: 48 }}>
                        How SmartPrice Works
                    </h2>
                    <div className="hiw-grid">
                        <div className="hiw-item">
                            <div className="hiw-icon">🔍</div>
                            <h3>Search Any Product</h3>
                            <p>Type any electronics product name and we&apos;ll find it across every major Indian retailer instantly.</p>
                        </div>
                        <div className="hiw-item">
                            <div className="hiw-icon">📊</div>
                            <h3>We Compare 10+ Retailers</h3>
                            <p>Real-time prices from Amazon, Flipkart, Croma, Reliance Digital, Vijay Sales, and more.</p>
                        </div>
                        <div className="hiw-item">
                            <div className="hiw-icon">🏷️</div>
                            <h3>You Get the Best Price</h3>
                            <p>We highlight the lowest deal so you can buy with confidence and save money every time.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Retailers */}
            <section className="retailers-section">
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: "center", borderLeft: "none", paddingLeft: 0, marginBottom: 32 }}>
                        Retailers We Compare
                    </h2>
                    <div className="retailers-grid">
                        {["Amazon", "Flipkart", "Croma", "Reliance Digital", "Vijay Sales", "Tata Cliq", "Samsung Store", "Apple Store"].map((name) => (
                            <div key={name} className="retailer-card">{name}</div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Price Alert CTA */}
            <section className="alert-banner" id="alerts">
                <div className="container">
                    <h2>Never miss a <span>price drop</span> again. 🔔</h2>
                    <form className="alert-banner-form">
                        <input type="email" placeholder="Enter your email address" required />
                        <button type="submit" className="btn btn-primary">Set Alert</button>
                    </form>
                </div>
            </section>
        </>
    );
}
