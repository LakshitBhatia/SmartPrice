"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

// ─── Types & Mock Data ───────────────────────────────────────────────────────

interface MockProduct {
    id: string;
    name: string;
    brand: string;
    category: string;
    icon: string;
    description: string;
    bestPrice: number;
    mrp: number;
    bestStore: string;
    discount: number;
    rating: number;
    reviewCount: number;
    inStock: boolean;
    stores: number;
    badges: string[];
}

const MOCK_PRODUCTS: MockProduct[] = [
    { id: "1", name: "Samsung Galaxy S24 5G (8GB/256GB)", brand: "Samsung", category: "smartphones", icon: "📱",
      description: "Exynos 2400 · 6.2\" AMOLED 120Hz · 50MP Triple Camera · 4000mAh",
      bestPrice: 54999, mrp: 74999, bestStore: "Flipkart", discount: 27, rating: 4.4, reviewCount: 12400, inStock: true, stores: 5, badges: ["Best Seller"] },
    { id: "2", name: "Apple iPhone 15 (128GB)", brand: "Apple", category: "smartphones", icon: "📱",
      description: "A16 Bionic · 6.1\" OLED · 48MP Dual Camera · Dynamic Island",
      bestPrice: 61999, mrp: 79900, bestStore: "Amazon", discount: 22, rating: 4.7, reviewCount: 21000, inStock: true, stores: 4, badges: ["Premium"] },
    { id: "3", name: "Nothing Phone 2a Plus (12GB/256GB)", brand: "Nothing", category: "smartphones", icon: "📱",
      description: "Dimensity 7350 Pro · 6.7\" AMOLED · 50MP Dual · 5000mAh 50W",
      bestPrice: 22999, mrp: 31999, bestStore: "Amazon", discount: 28, rating: 4.2, reviewCount: 6800, inStock: true, stores: 3, badges: ["Best Value"] },
    { id: "4", name: "OnePlus 12R (8GB/128GB)", brand: "OnePlus", category: "smartphones", icon: "📱",
      description: "Snapdragon 8 Gen 1 · 6.78\" 120Hz · 50MP Triple · 5400mAh 80W",
      bestPrice: 34999, mrp: 44999, bestStore: "Amazon", discount: 22, rating: 4.3, reviewCount: 8900, inStock: true, stores: 3, badges: [] },
    { id: "5", name: "Redmi Note 13 Pro+ (12GB/256GB)", brand: "Xiaomi", category: "smartphones", icon: "📱",
      description: "Dimensity 7200 Ultra · 6.67\" AMOLED · 200MP · 120W Charging",
      bestPrice: 28999, mrp: 38999, bestStore: "Flipkart", discount: 26, rating: 4.1, reviewCount: 14200, inStock: true, stores: 4, badges: ["Trending"] },
    { id: "6", name: "Google Pixel 8a (128GB)", brand: "Google", category: "smartphones", icon: "📱",
      description: "Tensor G3 · 6.1\" OLED 120Hz · 64MP · AI-powered features",
      bestPrice: 52999, mrp: 62999, bestStore: "Flipkart", discount: 16, rating: 4.5, reviewCount: 5400, inStock: false, stores: 2, badges: [] },
    { id: "7", name: "MacBook Air M2 (8GB/256GB)", brand: "Apple", category: "laptops", icon: "💻",
      description: "Apple M2 · 13.6\" Liquid Retina · 8-core GPU · 18hr battery",
      bestPrice: 89999, mrp: 114900, bestStore: "Amazon", discount: 22, rating: 4.8, reviewCount: 18600, inStock: true, stores: 4, badges: ["Premium", "Best Seller"] },
    { id: "8", name: "ASUS ROG Zephyrus G14", brand: "ASUS", category: "laptops", icon: "💻",
      description: "Ryzen 9 8945HS · 14\" QHD 165Hz · RTX 4070 · 32GB/1TB",
      bestPrice: 109999, mrp: 134999, bestStore: "Flipkart", discount: 19, rating: 4.4, reviewCount: 5800, inStock: true, stores: 3, badges: ["Gaming Pick"] },
    { id: "9", name: "Acer Aspire 5 (Ryzen 5)", brand: "Acer", category: "laptops", icon: "💻",
      description: "AMD Ryzen 5 7530U · 15.6\" FHD IPS · 16GB RAM · 512GB SSD",
      bestPrice: 42999, mrp: 59999, bestStore: "Flipkart", discount: 28, rating: 4.0, reviewCount: 21000, inStock: true, stores: 5, badges: ["Budget Pick"] },
    { id: "10", name: "Sony WH-1000XM5", brand: "Sony", category: "headphones", icon: "🎧",
      description: "Industry-best ANC · 30hr battery · LDAC · Multipoint · Foldable",
      bestPrice: 24990, mrp: 34990, bestStore: "Amazon", discount: 29, rating: 4.7, reviewCount: 31000, inStock: true, stores: 5, badges: ["Best ANC"] },
    { id: "11", name: "boAt Rockerz 550", brand: "boAt", category: "headphones", icon: "🎧",
      description: "50mm Drivers · 20hr battery · SBC codec · Over-ear cushioned",
      bestPrice: 1499, mrp: 4990, bestStore: "Amazon", discount: 70, rating: 3.9, reviewCount: 52000, inStock: true, stores: 3, badges: ["Budget"] },
    { id: "12", name: "Samsung QLED 65\" Q70C 4K", brand: "Samsung", category: "smart-tvs", icon: "📺",
      description: "QLED 4K · 120Hz · HDR10+ · Tizen · 4 HDMI 2.1 · 40W 2.1ch",
      bestPrice: 94999, mrp: 149900, bestStore: "Amazon", discount: 37, rating: 4.5, reviewCount: 8200, inStock: true, stores: 4, badges: ["Top Rated"] },
];

const BRANDS = ["Apple", "Samsung", "Sony", "OnePlus", "Xiaomi", "ASUS", "Google", "boAt", "Nothing", "Acer"];
const CATEGORIES = [
    { id: "all", label: "All" },
    { id: "smartphones", label: "📱 Smartphones" },
    { id: "laptops", label: "💻 Laptops" },
    { id: "headphones", label: "🎧 Headphones" },
    { id: "smart-tvs", label: "📺 Smart TVs" },
];
const SORT_OPTIONS = [
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
    { value: "discount", label: "Biggest Discount" },
    { value: "rating", label: "Highest Rated" },
    { value: "popular", label: "Most Popular" },
];

// ─── Smart Search: keyword aliases → category ────────────────────────────────
const CATEGORY_ALIASES: Record<string, string> = {
    // Laptops
    laptop: "laptops", laptops: "laptops", notebook: "laptops", macbook: "laptops",
    "mac book": "laptops", ultrabook: "laptops", chromebook: "laptops",
    // Smartphones
    phone: "smartphones", phones: "smartphones", smartphone: "smartphones",
    mobile: "smartphones", iphone: "smartphones", android: "smartphones",
    "5g phone": "smartphones", "camera phone": "smartphones",
    // Headphones
    headphone: "headphones", headphones: "headphones", earphone: "headphones",
    earphones: "headphones", headset: "headphones", earbuds: "headphones",
    "noise cancelling": "headphones", anc: "headphones", wireless: "headphones",
    // Smart TVs
    tv: "smart-tvs", television: "smart-tvs", "smart tv": "smart-tvs",
    "smart television": "smart-tvs", oled: "smart-tvs", qled: "smart-tvs",
    "4k tv": "smart-tvs", "big screen": "smart-tvs",
};

const POPULAR_SEARCHES = [
    "iPhone 15", "Samsung Galaxy", "MacBook Air", "Sony WH-1000XM5",
    "Laptops under ₹50,000", "Gaming Laptops", "Best 4K TV", "OnePlus phone",
];

// ─── Smart search: score a product against a query ───────────────────────────
function scoreProduct(p: MockProduct, q: string): number {
    const ql = q.toLowerCase().trim();
    if (!ql) return 1;
    const fields = [
        p.name.toLowerCase(),
        p.brand.toLowerCase(),
        p.description.toLowerCase(),
        p.category.toLowerCase(),
        p.category.replace("-", " ").toLowerCase(),
    ];
    // Exact match in name = highest
    if (p.name.toLowerCase().includes(ql)) return 100;
    // Brand match
    if (p.brand.toLowerCase().includes(ql)) return 80;
    // Category alias match
    const mappedCat = CATEGORY_ALIASES[ql];
    if (mappedCat && p.category === mappedCat) return 90;
    // Partial word-level match
    const words = ql.split(/\s+/).filter(Boolean);
    let score = 0;
    for (const word of words) {
        if (word.length < 2) continue;
        for (const field of fields) {
            if (field.includes(word)) score += word.length * 2;
        }
    }
    // Fuzzy: match individual characters in sequence (very loose)
    if (score === 0) {
        const name = p.name.toLowerCase();
        let i = 0;
        for (const ch of ql) { const idx = name.indexOf(ch, i); if (idx !== -1) { score++; i = idx + 1; } }
    }
    return score;
}

function fmt(n: number) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

function StarRow({ rating, size = 13 }: { rating: number; size?: number }) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    return (
        <span style={{ fontSize: size, color: "#f59e0b", letterSpacing: 1 }}>
            {"★".repeat(full)}{half ? "½" : ""}{"☆".repeat(5 - full - (half ? 1 : 0))}
        </span>
    );
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

function ProductSkeleton() {
    return (
        <div className="srp-card srp-skeleton">
            <div className="srp-card-img skeleton" style={{ height: 180 }} />
            <div className="srp-card-body">
                <div className="skeleton" style={{ height: 12, width: "70%", borderRadius: 6, marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 10, width: "90%", borderRadius: 6, marginBottom: 6 }} />
                <div className="skeleton" style={{ height: 10, width: "60%", borderRadius: 6, marginBottom: 16 }} />
                <div className="skeleton" style={{ height: 18, width: "50%", borderRadius: 6 }} />
            </div>
        </div>
    );
}

// ─── Filter Section ──────────────────────────────────────────────────────────

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className="srp-filter-section">
            <button className="srp-filter-section-hdr" onClick={() => setOpen(o => !o)}>
                <span>{title}</span>
                <span className="srp-filter-chevron">{open ? "▾" : "▸"}</span>
            </button>
            {open && <div className="srp-filter-body">{children}</div>}
        </div>
    );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function SearchPage() {
    const router = useRouter();
    const sp = useSearchParams();

    const [query, setQuery] = useState(sp.get("q") || "");
    const [liveQuery, setLiveQuery] = useState(query);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [sort, setSort] = useState(sp.get("sort") || "price_asc");
    const [activeCategory, setActiveCategory] = useState(sp.get("category") || "all");
    const [priceMin, setPriceMin] = useState(0);
    const [priceMax, setPriceMax] = useState(200000);
    const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set());
    const [minRating, setMinRating] = useState(0);
    const [inStockOnly, setInStockOnly] = useState(false);
    const [minDiscount, setMinDiscount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const PER_PAGE = 8;

    // Autocomplete suggestions
    const autoSuggestions = useMemo(() => {
        const q = liveQuery.trim().toLowerCase();
        if (!q) return [];
        const results: { type: "product" | "brand" | "category" | "popular"; label: string; sub?: string; icon: string; action: () => void }[] = [];

        // Category alias shortcut
        const catMatch = CATEGORY_ALIASES[q];
        if (catMatch) {
            const cat = CATEGORIES.find(c => c.id === catMatch);
            if (cat) results.push({ type: "category", label: `${cat.label}`, sub: "Browse category", icon: "📂",
                action: () => { setActiveCategory(catMatch); setLiveQuery(""); setQuery(""); setShowSuggestions(false); setPage(1); } });
        }

        // Brand matches
        BRANDS.filter(b => b.toLowerCase().includes(q)).slice(0, 2).forEach(brand => {
            results.push({ type: "brand", label: brand, sub: "All products", icon: "🏷️",
                action: () => { setSelectedBrands(new Set([brand])); setLiveQuery(""); setQuery(""); setShowSuggestions(false); setPage(1); } });
        });

        // Product name matches (scored)
        const scored = MOCK_PRODUCTS
            .map(p => ({ p, score: scoreProduct(p, liveQuery.trim()) }))
            .filter(x => x.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);
        scored.forEach(({ p }) => {
            results.push({ type: "product", label: p.name, sub: `${fmt(p.bestPrice)} · ${p.brand}`, icon: p.icon,
                action: () => { setLiveQuery(p.name); setQuery(p.name); setShowSuggestions(false); setPage(1); } });
        });

        return results.slice(0, 8);
    }, [liveQuery]);

    // Simulate loading on search
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setShowSuggestions(false);
        setQuery(liveQuery);
        setPage(1);
        router.push(`/search?q=${encodeURIComponent(liveQuery)}`);
        setTimeout(() => setLoading(false), 700);
    };

    const commitSuggestion = (action: () => void) => { action(); };

    const toggleBrand = (brand: string) => {
        setSelectedBrands(prev => {
            const next = new Set(prev);
            next.has(brand) ? next.delete(brand) : next.add(brand);
            return next;
        });
        setPage(1);
    };

    const clearFilters = () => {
        setActiveCategory("all");
        setPriceMin(0);
        setPriceMax(200000);
        setSelectedBrands(new Set());
        setMinRating(0);
        setInStockOnly(false);
        setMinDiscount(0);
        setPage(1);
    };

    const filtered = useMemo(() => {
        let list = [...MOCK_PRODUCTS];

        if (query) {
            const ql = query.toLowerCase().trim();
            // Check if the query is a category alias (e.g. "laptop" → laptops)
            const catAlias = CATEGORY_ALIASES[ql];
            if (catAlias && activeCategory === "all") {
                list = list.filter(p => p.category === catAlias);
            } else {
                // Smart scored search — only keep score > 0
                list = list
                    .map(p => ({ p, score: scoreProduct(p, query) }))
                    .filter(x => x.score > 0)
                    .sort((a, b) => b.score - a.score)
                    .map(x => x.p);
            }
        }

        if (activeCategory !== "all") list = list.filter(p => p.category === activeCategory);
        list = list.filter(p => p.bestPrice >= priceMin && p.bestPrice <= priceMax);
        if (selectedBrands.size > 0) list = list.filter(p => selectedBrands.has(p.brand));
        if (minRating > 0) list = list.filter(p => p.rating >= minRating);
        if (inStockOnly) list = list.filter(p => p.inStock);
        if (minDiscount > 0) list = list.filter(p => p.discount >= minDiscount);

        if (sort === "price_asc") list.sort((a, b) => a.bestPrice - b.bestPrice);
        else if (sort === "price_desc") list.sort((a, b) => b.bestPrice - a.bestPrice);
        else if (sort === "discount") list.sort((a, b) => b.discount - a.discount);
        else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
        else if (sort === "popular") list.sort((a, b) => b.reviewCount - a.reviewCount);

        return list;
    }, [query, activeCategory, priceMin, priceMax, selectedBrands, minRating, inStockOnly, minDiscount, sort]);

    const paginated = filtered.slice(0, page * PER_PAGE);
    const hasMore = paginated.length < filtered.length;

    const activeFiltersCount = [
        activeCategory !== "all",
        selectedBrands.size > 0,
        minRating > 0,
        inStockOnly,
        minDiscount > 0,
        priceMin > 0 || priceMax < 200000,
    ].filter(Boolean).length;

    return (
        <div className="srp-page">
            {/* ── Top Search Bar ── */}
            <div className="srp-topbar">
                <div className="container">
                    <form className="srp-search-form" onSubmit={handleSearch} style={{ position: "relative" }}>
                        <div className="srp-search-box">
                            <span className="srp-search-icon">🔍</span>
                            <input
                                type="text"
                                className="srp-search-input"
                                placeholder="Search for laptops, iPhone 15, Sony headphones..."
                                value={liveQuery}
                                onChange={e => { setLiveQuery(e.target.value); setShowSuggestions(true); }}
                                onFocus={() => setShowSuggestions(true)}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
                                autoComplete="off"
                            />
                            {liveQuery && (
                                <button type="button" className="srp-search-clear" onClick={() => { setLiveQuery(""); setQuery(""); setShowSuggestions(false); }}>✕</button>
                            )}
                        </div>
                        <button type="submit" className="srp-search-btn">Search</button>

                        {/* ── Autocomplete Dropdown ── */}
                        {showSuggestions && (
                            <div className="srp-autocomplete">
                                {liveQuery.trim() === "" ? (
                                    /* Popular searches when input is empty */
                                    <>
                                        <div className="srp-ac-section-label">🔥 Popular Searches</div>
                                        {POPULAR_SEARCHES.map(s => (
                                            <button key={s} type="button" className="srp-ac-item srp-ac-popular"
                                                onMouseDown={() => { setLiveQuery(s); setQuery(s); setShowSuggestions(false); setPage(1); }}>
                                                <span className="srp-ac-icon">⏱</span>
                                                <span className="srp-ac-label">{s}</span>
                                            </button>
                                        ))}
                                    </>
                                ) : autoSuggestions.length === 0 ? (
                                    <div className="srp-ac-no-results">
                                        <span>🔍</span> No suggestions for &ldquo;<strong>{liveQuery}</strong>&rdquo;
                                        <div className="srp-ac-hint">Press Enter to search anyway</div>
                                    </div>
                                ) : (
                                    <>
                                        {/* Group by type */}
                                        {["category", "brand", "product"].map(type => {
                                            const items = autoSuggestions.filter(s => s.type === type);
                                            if (items.length === 0) return null;
                                            const labels: Record<string, string> = { category: "📂 Category", brand: "🏷️ Brand", product: "📦 Products" };
                                            return (
                                                <div key={type}>
                                                    <div className="srp-ac-section-label">{labels[type]}</div>
                                                    {items.map((sug, i) => (
                                                        <button key={i} type="button" className="srp-ac-item"
                                                            onMouseDown={() => commitSuggestion(sug.action)}>
                                                            <span className="srp-ac-icon">{sug.icon}</span>
                                                            <div className="srp-ac-text">
                                                                <span className="srp-ac-label">
                                                                    {sug.label.split(new RegExp(`(${liveQuery.trim()})`, 'gi')).map((part, j) =>
                                                                        part.toLowerCase() === liveQuery.trim().toLowerCase()
                                                                            ? <mark key={j} className="srp-ac-highlight">{part}</mark>
                                                                            : <span key={j}>{part}</span>
                                                                    )}
                                                                </span>
                                                                {sug.sub && <span className="srp-ac-sub">{sug.sub}</span>}
                                                            </div>
                                                            <span className="srp-ac-arrow">→</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            );
                                        })}
                                        <div className="srp-ac-footer" onMouseDown={() => handleSearch({ preventDefault: () => {} } as React.FormEvent)}>
                                            🔍 Search for &ldquo;<strong>{liveQuery}</strong>&rdquo;
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </form>

                    {/* Category pills */}
                    <div className="srp-cat-pills">
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat.id}
                                className={`srp-cat-pill${activeCategory === cat.id ? " active" : ""}`}
                                onClick={() => { setActiveCategory(cat.id); setPage(1); }}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="container">
                <div className="srp-layout">
                    {/* ── Sidebar ── */}
                    <aside className="srp-sidebar">
                        <div className="srp-sidebar-inner">
                            <div className="srp-filter-header">
                                <span className="srp-filter-title">
                                    Filters
                                    {activeFiltersCount > 0 && (
                                        <span className="srp-filter-badge">{activeFiltersCount}</span>
                                    )}
                                </span>
                                {activeFiltersCount > 0 && (
                                    <button className="srp-clear-btn" onClick={clearFilters}>Clear All</button>
                                )}
                            </div>

                            {/* Price Range */}
                            <FilterSection title="Price Range">
                                <div className="srp-price-labels">
                                    <span>{fmt(priceMin)}</span>
                                    <span>{fmt(priceMax)}</span>
                                </div>
                                <input type="range" min={0} max={200000} step={1000} value={priceMax}
                                    className="srp-range-slider"
                                    onChange={e => { setPriceMax(+e.target.value); setPage(1); }}
                                />
                                <div className="srp-price-presets">
                                    {[5000, 10000, 25000, 50000, 100000].map(v => (
                                        <button key={v} className={`srp-preset-pill${priceMax === v ? " active" : ""}`}
                                            onClick={() => { setPriceMax(v); setPage(1); }}>
                                            Under {fmt(v)}
                                        </button>
                                    ))}
                                </div>
                            </FilterSection>

                            {/* Brand */}
                            <FilterSection title="Brand">
                                <div className="srp-brand-list">
                                    {BRANDS.map(brand => (
                                        <label key={brand} className="srp-checkbox-label">
                                            <input type="checkbox" checked={selectedBrands.has(brand)}
                                                onChange={() => toggleBrand(brand)} className="srp-checkbox" />
                                            <span className="srp-checkbox-custom" />
                                            <span>{brand}</span>
                                        </label>
                                    ))}
                                </div>
                            </FilterSection>

                            {/* Rating */}
                            <FilterSection title="Customer Rating">
                                {[4, 3, 2, 1].map(r => (
                                    <button key={r}
                                        className={`srp-rating-row${minRating === r ? " active" : ""}`}
                                        onClick={() => { setMinRating(minRating === r ? 0 : r); setPage(1); }}>
                                        <StarRow rating={r} />
                                        <span className="srp-rating-label">& above</span>
                                    </button>
                                ))}
                            </FilterSection>

                            {/* Discount */}
                            <FilterSection title="Min. Discount" defaultOpen={false}>
                                <div className="srp-discount-pills">
                                    {[10, 20, 30, 50].map(d => (
                                        <button key={d}
                                            className={`srp-disc-pill${minDiscount === d ? " active" : ""}`}
                                            onClick={() => { setMinDiscount(minDiscount === d ? 0 : d); setPage(1); }}>
                                            {d}%+
                                        </button>
                                    ))}
                                </div>
                            </FilterSection>

                            {/* Availability */}
                            <FilterSection title="Availability" defaultOpen={false}>
                                <label className="srp-toggle-label">
                                    <div className={`srp-toggle${inStockOnly ? " on" : ""}`}
                                        onClick={() => { setInStockOnly(v => !v); setPage(1); }}>
                                        <div className="srp-toggle-thumb" />
                                    </div>
                                    <span>In Stock Only</span>
                                </label>
                            </FilterSection>
                        </div>
                    </aside>

                    {/* ── Results ── */}
                    <main className="srp-main">
                        {/* Results topbar */}
                        <div className="srp-results-bar">
                            <div className="srp-results-info">
                                <span className="srp-results-count">
                                    <strong>{filtered.length}</strong> results
                                    {query && <> for <em>&ldquo;{query}&rdquo;</em></>}
                                    {activeCategory !== "all" && <> in <em>{CATEGORIES.find(c => c.id === activeCategory)?.label}</em></>}
                                </span>
                            </div>
                            <div className="srp-sort-wrap">
                                <label className="srp-sort-label">Sort:</label>
                                <select className="srp-sort-select" value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}>
                                    {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                </select>
                            </div>
                        </div>

                        {/* Product grid */}
                        {loading ? (
                            <div className="srp-grid">
                                {Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />)}
                            </div>
                        ) : filtered.length === 0 ? (
                            /* Empty state */
                            <div className="srp-empty">
                                <div className="srp-empty-icon">🔍</div>
                                <div className="srp-empty-title">No products found</div>
                                <div className="srp-empty-sub">
                                    Try adjusting your filters or search for something else
                                </div>
                                <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
                            </div>
                        ) : (
                            <>
                                <div className="srp-grid">
                                    {paginated.map((product, idx) => {
                                        const isBestDeal = product.discount === Math.max(...filtered.map(p => p.discount));
                                        return (
                                            <div key={product.id} className={`srp-card${!product.inStock ? " srp-card--oos" : ""}${isBestDeal && idx === 0 ? " srp-card--hot" : ""}`}>
                                                {/* Badges */}
                                                <div className="srp-card-badges">
                                                    {product.badges.map(b => (
                                                        <span key={b} className="srp-badge">{b}</span>
                                                    ))}
                                                    {product.discount >= 30 && (
                                                        <span className="srp-badge srp-badge--hot">🔥 {product.discount}% Off</span>
                                                    )}
                                                </div>
                                                {!product.inStock && <div className="srp-oos-overlay">Out of Stock</div>}

                                                {/* Image */}
                                                <div className="srp-card-img">
                                                    <span className="srp-card-icon">{product.icon}</span>
                                                </div>

                                                {/* Body */}
                                                <div className="srp-card-body">
                                                    <div className="srp-card-brand">{product.brand}</div>
                                                    <h3 className="srp-card-name">{product.name}</h3>
                                                    <p className="srp-card-desc">{product.description}</p>

                                                    {/* Rating */}
                                                    <div className="srp-card-rating">
                                                        <StarRow rating={product.rating} />
                                                        <span className="srp-card-rcount">{product.reviewCount.toLocaleString("en-IN")}</span>
                                                    </div>

                                                    {/* Price */}
                                                    <div className="srp-card-pricing">
                                                        <div className="srp-card-price">{fmt(product.bestPrice)}</div>
                                                        {product.mrp > product.bestPrice && (
                                                            <div className="srp-card-mrp">
                                                                <span className="srp-card-mrp-num">{fmt(product.mrp)}</span>
                                                                <span className="srp-card-disc">{product.discount}% off</span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Best price tag */}
                                                    <div className="srp-card-store">
                                                        <span className="srp-best-tag">✓ Best</span>
                                                        at {product.bestStore}
                                                        <span className="srp-card-stores-count">+{product.stores - 1} more</span>
                                                    </div>

                                                    {/* CTAs */}
                                                    <div className="srp-card-ctas">
                                                        <Link href={`/product/${product.id}`} className="srp-btn-view">
                                                            View Details
                                                        </Link>
                                                        <Link href={`/compare?add=${product.id}`} className="srp-btn-compare">
                                                            ⚖ Compare
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Load more */}
                                {hasMore && (
                                    <div className="srp-load-more">
                                        <button className="srp-load-btn" onClick={() => setPage(p => p + 1)}>
                                            Load More · {filtered.length - paginated.length} remaining
                                        </button>
                                    </div>
                                )}

                                {/* Pagination info */}
                                <div className="srp-pagination-info">
                                    Showing {paginated.length} of {filtered.length} products
                                </div>
                            </>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
