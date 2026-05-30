import Link from "next/link";
import PriceTable from "@/components/PriceTable";
import PriceComparisonChart from "@/components/PriceComparisonChart";
import PriceChart from "@/components/PriceChart";
import CustomerReviews from "@/components/CustomerReviews";
import PriceAlertForm from "@/components/PriceAlertForm";
import type { ProductWithPrices } from "@/types";
import { enrichProduct, formatPrice, calculateDiscount } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// ─── Full mock catalog (mirrors search page) ────────────────────────────────

const MOCK_DETAIL: Record<string, {
    id: string; name: string; brand: string; category: string; icon: string;
    description: string; bestPrice: number; mrp: number; bestStore: string;
    discount: number; rating: number; reviewCount: number; inStock: boolean;
    specs: Record<string, string>;
    highlights: string[];
    stores: { name: string; price: number; url: string; inStock: boolean }[];
    verdict: string;
}> = {
    "1": {
        id: "1", name: "Samsung Galaxy S24 5G (8GB/256GB)", brand: "Samsung", category: "smartphones", icon: "📱",
        description: "The Samsung Galaxy S24 5G brings the next level of AI-powered smartphone performance with the Exynos 2400 chipset, a stunning 6.2\" Dynamic AMOLED 2X display, and a versatile 50MP triple camera system.",
        bestPrice: 54999, mrp: 74999, bestStore: "Flipkart", discount: 27, rating: 4.4, reviewCount: 12400, inStock: true,
        specs: { RAM: "8 GB", Storage: "256 GB", Processor: "Exynos 2400 (4nm)", Display: "6.2\" AMOLED 120Hz 2340×1080", Camera: "50MP + 10MP + 12MP Triple", Battery: "4000 mAh", Charging: "25W Wired + 15W Wireless", OS: "Android 14 (One UI 6.1)" },
        highlights: ["Exynos 2400 with 10-core CPU for flagship performance", "6.2\" Dynamic AMOLED 2X, 120Hz adaptive refresh rate", "50MP main + 10MP telephoto + 12MP ultrawide", "Galaxy AI features: Circle to Search, Live Translate", "IP68 dust & water resistance", "7 years of OS & security updates"],
        stores: [
            { name: "Flipkart", price: 54999, url: "https://www.flipkart.com/search?q=Samsung+Galaxy+S24+5G", inStock: true },
            { name: "Amazon", price: 56999, url: "https://www.amazon.in/s?k=Samsung+Galaxy+S24+5G", inStock: true },
            { name: "Croma", price: 58990, url: "https://www.croma.com/searchB?q=Samsung+Galaxy+S24", inStock: true },
            { name: "Samsung Store", price: 74999, url: "https://www.samsung.com/in/smartphones/galaxy-s/", inStock: true },
            { name: "Reliance Digital", price: 59990, url: "https://www.reliancedigital.in/search?q=Samsung+Galaxy+S24", inStock: false },
        ],
        verdict: "Best flagship for performance and display quality under ₹60,000",
    },
    "2": {
        id: "2", name: "Apple iPhone 15 (128GB)", brand: "Apple", category: "smartphones", icon: "📱",
        description: "iPhone 15 features the powerful A16 Bionic chip, a new 48MP main camera with second-generation sensor-shift OIS, and the Dynamic Island — bringing a completely new way to interact with iPhone.",
        bestPrice: 61999, mrp: 79900, bestStore: "Amazon", discount: 22, rating: 4.7, reviewCount: 21000, inStock: true,
        specs: { RAM: "6 GB", Storage: "128 GB", Processor: "A16 Bionic (4nm)", Display: "6.1\" Super Retina XDR OLED 60Hz", Camera: "48MP Main + 12MP Ultrawide", Battery: "3877 mAh (up to 20hr video)", Charging: "20W Wired + 15W MagSafe", OS: "iOS 17 (upgradable to iOS 18)" },
        highlights: ["A16 Bionic — fastest chip in any iPhone 15 model", "48MP main camera with 2x optical zoom", "Dynamic Island replaces the notch", "USB-C for universal connectivity", "Emergency SOS via satellite", "Ceramic Shield front glass"],
        stores: [
            { name: "Amazon", price: 61999, url: "https://www.amazon.in/s?k=Apple+iPhone+15+128GB", inStock: true },
            { name: "Flipkart", price: 63999, url: "https://www.flipkart.com/search?q=Apple+iPhone+15+128GB", inStock: true },
            { name: "Croma", price: 66990, url: "https://www.croma.com/searchB?q=Apple+iPhone+15", inStock: true },
            { name: "Apple Store", price: 79900, url: "https://www.apple.com/in/shop/buy-iphone/iphone-15", inStock: true },
        ],
        verdict: "Best ecosystem & camera performance. Worth every rupee for Apple users.",
    },
    "3": {
        id: "3", name: "Nothing Phone 2a Plus (12GB/256GB)", brand: "Nothing", category: "smartphones", icon: "📱",
        description: "Nothing Phone 2a Plus packs the Dimensity 7350 Pro with 12GB RAM, a massive 5000mAh battery with 50W fast charging, and Nothing OS 2.5 built on Android 14 — all in the iconic Glyph Interface design.",
        bestPrice: 22999, mrp: 31999, bestStore: "Amazon", discount: 28, rating: 4.2, reviewCount: 6800, inStock: true,
        specs: { RAM: "12 GB", Storage: "256 GB", Processor: "Dimensity 7350 Pro (4nm)", Display: "6.7\" AMOLED 120Hz 2412×1080", Camera: "50MP Sony + 50MP Ultrawide", Battery: "5000 mAh", Charging: "50W SuperVOOC", OS: "Nothing OS 2.5 (Android 14)" },
        highlights: ["Dimensity 7350 Pro — fastest chip in this price range", "6.7\" AMOLED 120Hz for smooth scrolling", "50W fast charging fills 0–100% in 56 minutes", "Iconic Glyph Interface with customizable LED strips", "12GB RAM with RAM Boost up to 19GB total", "3 years of OS + 4 years of security updates"],
        stores: [
            { name: "Amazon", price: 22999, url: "https://www.amazon.in/s?k=Nothing+Phone+2a+Plus", inStock: true },
            { name: "Flipkart", price: 23499, url: "https://www.flipkart.com/search?q=Nothing+Phone+2a+Plus", inStock: true },
            { name: "Reliance Digital", price: 24999, url: "https://www.reliancedigital.in/search?q=Nothing+Phone+2a", inStock: true },
        ],
        verdict: "Best value under ₹25,000 — outperforms phones double its price",
    },
    "4": {
        id: "4", name: "OnePlus 12R (8GB/128GB)", brand: "OnePlus", category: "smartphones", icon: "📱",
        description: "OnePlus 12R delivers flagship-class power with Snapdragon 8 Gen 1, a brilliantly smooth 6.78\" ProXDR display, insane 80W SUPERVOOC charging, and a massive 5400mAh battery.",
        bestPrice: 34999, mrp: 44999, bestStore: "Amazon", discount: 22, rating: 4.3, reviewCount: 8900, inStock: true,
        specs: { RAM: "8 GB", Storage: "128 GB", Processor: "Snapdragon 8 Gen 1", Display: "6.78\" OLED 120Hz 2780×1264", Camera: "50MP + 8MP + 2MP", Battery: "5400 mAh", Charging: "80W SUPERVOOC", OS: "OxygenOS 14 (Android 14)" },
        highlights: ["Snapdragon 8 Gen 1 — flagship tier performance", "80W SUPERVOOC: 0-100% in just 31 minutes", "5400mAh battery lasts all day and more", "6.78\" 120Hz LTPO OLED display", "OxygenOS 14 with 3 years OS updates", "Alert Slider for quick profile switching"],
        stores: [
            { name: "Amazon", price: 34999, url: "https://www.amazon.in/s?k=OnePlus+12R", inStock: true },
            { name: "OnePlus Store", price: 36999, url: "https://www.oneplus.in/12r", inStock: true },
            { name: "Flipkart", price: 35999, url: "https://www.flipkart.com/search?q=OnePlus+12R", inStock: true },
        ],
        verdict: "Best for fast charging & battery life under ₹35,000",
    },
    "5": {
        id: "5", name: "Redmi Note 13 Pro+ (12GB/256GB)", brand: "Xiaomi", category: "smartphones", icon: "📱",
        description: "Redmi Note 13 Pro+ is the world's first phone with a 200MP Samsung ISOCELL HP3 sensor, 120W HyperCharge that fills the battery in just 19 minutes, and an IP68-rated glass body at an unbelievable price.",
        bestPrice: 28999, mrp: 38999, bestStore: "Flipkart", discount: 26, rating: 4.1, reviewCount: 14200, inStock: true,
        specs: { RAM: "12 GB", Storage: "256 GB", Processor: "Dimensity 7200 Ultra", Display: "6.67\" AMOLED 120Hz 2712×1220", Camera: "200MP + 8MP + 2MP", Battery: "5000 mAh", Charging: "120W HyperCharge (0-100% in 19 min)", OS: "MIUI 14 (Android 13)" },
        highlights: ["200MP Samsung ISOCELL HP3 — insane camera detail", "120W HyperCharge fastest charging in this segment", "6.67\" CrystalRes AMOLED 120Hz display", "IP68 rated — fully waterproof", "12GB RAM + 256GB UFS 3.1 storage", "Corning Gorilla Glass 5 front & back"],
        stores: [
            { name: "Flipkart", price: 28999, url: "https://www.flipkart.com/search?q=Redmi+Note+13+Pro+Plus", inStock: true },
            { name: "Amazon", price: 29999, url: "https://www.amazon.in/s?k=Redmi+Note+13+Pro+Plus", inStock: true },
            { name: "Mi Store", price: 29999, url: "https://www.mi.com/in/product/redmi-note-13-pro-plus-5g", inStock: true },
        ],
        verdict: "Best camera & fastest charging in its segment by far",
    },
    "6": {
        id: "6", name: "Google Pixel 8a (128GB)", brand: "Google", category: "smartphones", icon: "📱",
        description: "Pixel 8a is powered by the Google Tensor G3 chip bringing the most advanced AI features to a mid-range price, including Magic Eraser, Best Take, and real-time call screening.",
        bestPrice: 52999, mrp: 62999, bestStore: "Flipkart", discount: 16, rating: 4.5, reviewCount: 5400, inStock: false,
        specs: { RAM: "8 GB", Storage: "128 GB", Processor: "Google Tensor G3", Display: "6.1\" Actua OLED 120Hz", Camera: "64MP Main + 13MP Ultrawide", Battery: "4492 mAh", Charging: "18W Wired + Wireless", OS: "Android 14 (7 years updates)" },
        highlights: ["Google Tensor G3 — fastest AI processing on a phone", "64MP camera with 8x Super Res Zoom", "Magic Eraser, Photo Unblur, Real Tone", "7 years of OS and security updates — unmatched", "Call Screen & Direct My Call with AI", "IP67 water resistance"],
        stores: [
            { name: "Flipkart", price: 52999, url: "https://www.flipkart.com/search?q=Google+Pixel+8a", inStock: false },
            { name: "Amazon", price: 54999, url: "https://www.amazon.in/s?k=Google+Pixel+8a", inStock: false },
        ],
        verdict: "Best pure Android experience with unmatched AI features",
    },
    "7": {
        id: "7", name: "MacBook Air M2 (8GB/256GB)", brand: "Apple", category: "laptops", icon: "💻",
        description: "MacBook Air with M2 is impossibly thin and fanless, yet delivers extraordinary performance with up to 18 hours of battery life. The all-new design features a Liquid Retina display, MagSafe charging, and a 1080p FaceTime camera.",
        bestPrice: 89999, mrp: 114900, bestStore: "Amazon", discount: 22, rating: 4.8, reviewCount: 18600, inStock: true,
        specs: { Processor: "Apple M2 (8-core CPU)", RAM: "8 GB Unified Memory", Storage: "256 GB SSD", Display: "13.6\" Liquid Retina 2560×1664 500 nits", GPU: "8-core GPU", Battery: "Up to 18 hours", Weight: "1.24 kg", OS: "macOS Sonoma" },
        highlights: ["Apple M2 chip — 1.4× faster than M1", "Up to 18-hour battery life — all-day portable", "Fanless design — completely silent operation", "13.6\" Liquid Retina with 500 nits brightness", "MagSafe 3 & 2× Thunderbolt/USB 4 ports", "1080p FaceTime HD camera with ISP"],
        stores: [
            { name: "Amazon", price: 89999, url: "https://www.amazon.in/s?k=MacBook+Air+M2", inStock: true },
            { name: "Flipkart", price: 91999, url: "https://www.flipkart.com/search?q=MacBook+Air+M2", inStock: true },
            { name: "Croma", price: 94990, url: "https://www.croma.com/searchB?q=MacBook+Air+M2", inStock: true },
            { name: "Apple Store", price: 114900, url: "https://www.apple.com/in/shop/buy-mac/macbook-air/13-inch-m2", inStock: true },
        ],
        verdict: "Best overall laptop for students, creators & professionals",
    },
    "8": {
        id: "8", name: "ASUS ROG Zephyrus G14 (2024)", brand: "ASUS", category: "laptops", icon: "💻",
        description: "The ROG Zephyrus G14 (2024) is a portable powerhouse with AMD Ryzen 9 8945HS and RTX 4070, all in a 1.65kg chassis. The QHD 165Hz OLED display and 10-hour battery make it a top pick for gamers and creators alike.",
        bestPrice: 109999, mrp: 134999, bestStore: "Flipkart", discount: 19, rating: 4.4, reviewCount: 5800, inStock: true,
        specs: { Processor: "AMD Ryzen 9 8945HS (4nm)", RAM: "32 GB DDR5 7500MHz", Storage: "1 TB PCIe 4.0 NVMe SSD", Display: "14\" OLED QHD+ 165Hz 0.2ms", GPU: "NVIDIA GeForce RTX 4070 8GB", Battery: "Up to 10 hours", Weight: "1.65 kg", OS: "Windows 11 Home" },
        highlights: ["RTX 4070 for 4K gaming and creative rendering", "OLED 165Hz display with 0.2ms response time", "ROG intelligent cooling with Tri-Fan tech", "32GB DDR5 for extreme multitasking", "AniMe Matrix LED display on lid", "MIL-STD-810H military-grade durability"],
        stores: [
            { name: "Flipkart", price: 109999, url: "https://www.flipkart.com/search?q=ASUS+ROG+Zephyrus+G14+2024", inStock: true },
            { name: "Amazon", price: 112999, url: "https://www.amazon.in/s?k=ASUS+ROG+Zephyrus+G14+2024", inStock: true },
            { name: "ASUS Store", price: 134999, url: "https://www.asus.com/in/laptops/for-gaming/rog-zephyrus/asus-rog-zephyrus-g14-2024/", inStock: true },
        ],
        verdict: "Best gaming + creator laptop under ₹1.2L — unmatched OLED display",
    },
    "9": {
        id: "9", name: "Acer Aspire 5 (Ryzen 5)", brand: "Acer", category: "laptops", icon: "💻",
        description: "The Acer Aspire 5 is the perfect budget laptop powered by AMD Ryzen 5 7530U, 16GB RAM and a 512GB SSD. Its 15.6\" Full HD IPS display and thin profile make it ideal for students and everyday computing.",
        bestPrice: 42999, mrp: 59999, bestStore: "Flipkart", discount: 28, rating: 4.0, reviewCount: 21000, inStock: true,
        specs: { Processor: "AMD Ryzen 5 7530U (7nm)", RAM: "16 GB DDR4 3200MHz", Storage: "512 GB PCIe NVMe SSD", Display: "15.6\" FHD IPS 1920×1080 350 nits", GPU: "AMD Radeon Integrated", Battery: "Up to 7 hours", Weight: "1.8 kg", OS: "Windows 11 Home" },
        highlights: ["Ryzen 5 7530U with 6-core/12-thread performance", "16GB RAM — double what competitors offer at this price", "512GB NVMe SSD for fast boot and app launch", "15.6\" Full HD IPS anti-glare display", "Wi-Fi 6 for fast, reliable wireless", "Fingerprint reader for quick login"],
        stores: [
            { name: "Flipkart", price: 42999, url: "https://www.flipkart.com/search?q=Acer+Aspire+5+Ryzen+5", inStock: true },
            { name: "Amazon", price: 44999, url: "https://www.amazon.in/s?k=Acer+Aspire+5+Ryzen+5", inStock: true },
            { name: "Croma", price: 45990, url: "https://www.croma.com/searchB?q=Acer+Aspire+5", inStock: true },
            { name: "Vijay Sales", price: 44490, url: "https://www.vijaysales.com/search/acer-aspire-5", inStock: true },
        ],
        verdict: "Best budget laptop for students — 16GB RAM at this price is unbeatable",
    },
    "10": {
        id: "10", name: "Sony WH-1000XM5", brand: "Sony", category: "headphones", icon: "🎧",
        description: "Sony WH-1000XM5 sets the industry standard for noise cancellation with 8 microphones and two processors dedicated to ANC. With LDAC codec support and 30-hour battery life, these are the best headphones money can buy.",
        bestPrice: 24990, mrp: 34990, bestStore: "Amazon", discount: 29, rating: 4.7, reviewCount: 31000, inStock: true,
        specs: { Type: "Over-ear, Wireless", Driver: "30mm Carbon Fiber Composite", Battery: "30 hours (ANC on)", ANC: "Industry-best (8 mics + 2 processors)", Codec: "LDAC, AAC, SBC", Range: "10 m Bluetooth 5.2", Charging: "USB-C, 3 min = 3 hrs (Quick Charge)", Weight: "250 g" },
        highlights: ["Industry-best ANC with 8 microphones and 2 processing chips", "30hr battery — longest in its class with ANC on", "LDAC for CD-quality 96kHz/24bit wireless audio", "Multipoint: connect two devices simultaneously", "Precise Voice pickup: 4 beamforming mics for calls", "Folds flat for easy storage in included case"],
        stores: [
            { name: "Amazon", price: 24990, url: "https://www.amazon.in/s?k=Sony+WH-1000XM5", inStock: true },
            { name: "Flipkart", price: 25990, url: "https://www.flipkart.com/search?q=Sony+WH-1000XM5", inStock: true },
            { name: "Croma", price: 27990, url: "https://www.croma.com/searchB?q=Sony+WH-1000XM5", inStock: true },
            { name: "Sony Store", price: 34990, url: "https://www.sony.co.in/en/headphones/products/wh-1000xm5", inStock: true },
        ],
        verdict: "The absolute best ANC headphones — worth every rupee",
    },
    "11": {
        id: "11", name: "boAt Rockerz 550", brand: "boAt", category: "headphones", icon: "🎧",
        description: "boAt Rockerz 550 delivers powerful bass with large 50mm drivers, 20-hour playback, and a tough build at a budget price. Perfect for students and everyday commuters.",
        bestPrice: 1499, mrp: 4990, bestStore: "Amazon", discount: 70, rating: 3.9, reviewCount: 52000, inStock: true,
        specs: { Type: "Over-ear, Wireless", Driver: "50mm Dynamic", Battery: "20 hours", ANC: "No", Codec: "SBC", Range: "10 m Bluetooth 5.0", Charging: "Micro-USB", Weight: "230 g" },
        highlights: ["50mm drivers for powerful, deep bass output", "20-hour playback on a single charge", "ASAP Charge: 10 min = 2 hrs playback", "Dual 40mm padded ear cushions for comfort", "Foldable design — easy to carry everywhere", "IPX5 water resistance for workouts"],
        stores: [
            { name: "Amazon", price: 1499, url: "https://www.amazon.in/s?k=boAt+Rockerz+550", inStock: true },
            { name: "Flipkart", price: 1599, url: "https://www.flipkart.com/search?q=boAt+Rockerz+550", inStock: true },
        ],
        verdict: "Best budget over-ear headphones — incredible bass for the price",
    },
    "12": {
        id: "12", name: "Samsung QLED 65\" Q70C 4K", brand: "Samsung", category: "smart-tvs", icon: "📺",
        description: "The Samsung 65\" Q70C QLED TV delivers vibrant 4K Quantum Color with Quantum Processor 4K AI, 120Hz panel, 4 HDMI 2.1 ports for gaming, and a comprehensive Tizen ecosystem.",
        bestPrice: 94999, mrp: 149900, bestStore: "Amazon", discount: 37, rating: 4.5, reviewCount: 8200, inStock: true,
        specs: { Size: "65 inches", Panel: "QLED (Quantum dot LCD)", Resolution: "3840×2160 (4K UHD)", RefreshRate: "120 Hz (native)", HDR: "HDR10+, HLG, HDR10", OS: "Tizen 7.0", Ports: "4× HDMI 2.1 + 2× USB", Sound: "40W 2.1ch Dolby Atmos" },
        highlights: ["Quantum Processor 4K AI for upscaling & picture optimization", "120Hz native panel — smooth gaming & sports", "4 HDMI 2.1 ports — perfect for PS5/Xbox Series X", "HDR10+ for cinema-quality highlights & shadows", "Gaming Hub for cloud gaming without a console", "Anti-Reflection coating reduces glare by 99%"],
        stores: [
            { name: "Amazon", price: 94999, url: "https://www.amazon.in/s?k=Samsung+QLED+65+Q70C", inStock: true },
            { name: "Flipkart", price: 97999, url: "https://www.flipkart.com/search?q=Samsung+QLED+65+Q70C", inStock: true },
            { name: "Reliance Digital", price: 99990, url: "https://www.reliancedigital.in/search?q=Samsung+Q70C+65", inStock: true },
            { name: "Croma", price: 104990, url: "https://www.croma.com/searchB?q=Samsung+QLED+Q70C+65", inStock: false },
        ],
        verdict: "Best QLED TV for gaming and movies — incredible value at this size",
    },
};

const BOX_ITEMS: Record<string, string[]> = {
    smartphones: ["Device", "USB-C Cable", "SIM Ejector Pin", "Quick Start Guide", "Warranty Card"],
    laptops: ["Laptop", "Power Adapter", "USB-C Cable", "Quick Start Guide", "Warranty Card"],
    headphones: ["Headphones", "USB-C Charging Cable", "Carry Case", "3.5mm Audio Cable", "Quick Start Guide"],
    tablets: ["Tablet", "USB-C Cable", "Power Adapter", "Quick Start Guide", "Warranty Card"],
    "smart-tvs": ["TV Unit", "Remote Control (Batteries included)", "Power Cable", "Wall Mount Kit", "User Manual"],
    cameras: ["Camera Body", "Battery Pack & Charger", "USB Cable", "Shoulder Strap", "Body Cap"],
    smartwatches: ["Watch", "Magnetic Charging Cable", "Band (S/M & M/L)", "Quick Start Guide"],
    gaming: ["Console Unit", "Controller", "HDMI Cable", "Power Cable", "Quick Start Guide"],
    speakers: ["Speaker", "USB-C Cable", "Power Adapter", "Quick Start Guide"],
};

interface ProductPageProps {
    params: Promise<{ id: string }>;
}

function fmt(n: number) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export default async function ProductPage({ params }: ProductPageProps) {
    const { id } = await params;

    // ── Try real DB first ──────────────────────────────────────────────────
    let dbProduct: ProductWithPrices | null = null;
    try {
        const raw = await prisma.product.findUnique({
            where: { id },
            include: { prices: { include: { retailer: true }, orderBy: { amount: "asc" } } },
        });
        if (raw) {
            dbProduct = enrichProduct(raw as unknown as ProductWithPrices);
        }
    } catch {
        // DB not connected — fall through to mock
    }

    // ── Fall back to mock data ─────────────────────────────────────────────
    const mock = MOCK_DETAIL[id];

    if (!dbProduct && !mock) {
        return (
            <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 40 }}>
                <div style={{ fontSize: 64 }}>🔍</div>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)" }}>Product Not Found</h1>
                <p style={{ color: "var(--text-muted)", fontSize: 14 }}>This product doesn&apos;t exist or has been removed.</p>
                <Link href="/search" className="btn btn-primary" style={{ marginTop: 8 }}>← Back to Search</Link>
            </div>
        );
    }

    // ── Merge: prefer DB, fill gaps with mock ──────────────────────────────
    const product = dbProduct;
    const m = mock;

    // Build specs from DB or mock
    let specs: Record<string, string> = {};
    if (product) {
        try { specs = typeof product.specs === "string" ? JSON.parse(product.specs) : (product.specs || {}); } catch { specs = {}; }
    }
    if (Object.keys(specs).length === 0 && m) specs = m.specs;

    const name = product?.name ?? m!.name;
    const brand = product?.brand ?? m!.brand;
    const category = product?.category ?? m!.category;
    const description = product?.description ?? m!.description;
    const rating = (product as { rating?: number })?.rating ?? m!.rating ?? 4.5;
    const reviewCount = (product as { reviewCount?: number })?.reviewCount ?? m!.reviewCount ?? 0;
    const buyerCount = (product as { buyerCount?: number })?.buyerCount ?? 0;
    const icon = { smartphones: "📱", laptops: "💻", headphones: "🎧", tablets: "📟", "smart-tvs": "📺", cameras: "📷", smartwatches: "⌚", gaming: "🎮", speakers: "🔊" }[category] ?? "📦";

    // Price data
    const bestPrice = product?.prices.find(p => p.bestDeal) ?? null;
    const discount = bestPrice?.originalPrice ? calculateDiscount(bestPrice.amount, bestPrice.originalPrice) : (m?.discount ?? 0);
    const displayPrice = bestPrice ? bestPrice.amount : m?.bestPrice ?? 0;
    const displayMrp = bestPrice?.originalPrice ?? m?.mrp ?? 0;
    const bestStore = product?.prices.find(p => p.bestDeal)?.retailer?.name ?? m?.bestStore ?? "";

    // Stores: prefer DB prices, fall back to mock stores
    const mockStores = m?.stores ?? [];
    const hasDbPrices = (product?.prices?.length ?? 0) > 0;

    const highlights = m?.highlights ?? [description];
    const inTheBox = BOX_ITEMS[category] ?? ["Main Unit", "Cable", "Quick Start Guide"];

    return (
        <div className="product-detail">
            <div className="container">
                {/* ── Breadcrumb ── */}
                <nav className="pd-breadcrumb">
                    <Link href="/">Home</Link>
                    <span>›</span>
                    <Link href="/search">Search</Link>
                    <span>›</span>
                    <Link href={`/search?category=${category}`} style={{ textTransform: "capitalize" }}>{category.replace("-", " ")}</Link>
                    <span>›</span>
                    <span style={{ color: "var(--text-primary)" }}>{name}</span>
                </nav>

                {/* ── Product Header ── */}
                <section className="product-header">
                    {/* Gallery */}
                    <div className="product-gallery">
                        <div className="gallery-main" style={{ fontSize: 90, background: "linear-gradient(135deg,#0e1929,#111f35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            {icon}
                        </div>
                        <div className="gallery-thumbs">
                            {["main", "box", "accessory", "detail"].map((t, i) => (
                                <button key={t} className={`gallery-thumb${i === 0 ? " active" : ""}`} style={{ fontSize: 22 }}>
                                    {i === 0 ? icon : ["📦", "🔌", "🎵"][i - 1]}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Info */}
                    <div className="product-info">
                        <div className="pd-brand-pill">{brand}</div>
                        <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.3, marginBottom: 12 }}>{name}</h1>

                        {/* Rating */}
                        <div className="product-meta" style={{ marginBottom: 12 }}>
                            <span className="stars">
                                {[1,2,3,4,5].map(s => (
                                    <span key={s} style={{ color: s <= Math.round(rating) ? "#f59e0b" : "#334a6e" }}>★</span>
                                ))}
                            </span>
                            <span className="meta-reviews">{rating.toFixed(1)} · {reviewCount.toLocaleString("en-IN")} reviews</span>
                        </div>

                        {buyerCount > 0 && (
                            <div className="buyer-badge">🛒 <strong>{buyerCount.toLocaleString("en-IN")}</strong> people bought this</div>
                        )}

                        {/* Price */}
                        <div className="pd-price-block">
                            <span className="pd-price">{fmt(displayPrice)}</span>
                            {displayMrp > displayPrice && (
                                <>
                                    <span className="pd-mrp">{fmt(displayMrp)}</span>
                                    <span className="pd-disc-badge">{discount}% OFF</span>
                                </>
                            )}
                        </div>
                        {bestStore && (
                            <div className="pd-best-store">✓ Best price at <strong style={{ color: "#34d399" }}>{bestStore}</strong></div>
                        )}

                        {/* Specs grid */}
                        {Object.keys(specs).length > 0 && (
                            <div className="spec-grid" style={{ marginTop: 20 }}>
                                {Object.entries(specs).slice(0, 6).map(([key, value]) => (
                                    <div key={key} className="spec-item">
                                        <div className="spec-label">{key}</div>
                                        <div className="spec-value">{value}</div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <p className="last-updated">🕐 Prices updated: just now</p>

                        {/* CTA buttons */}
                        <div className="pd-cta-row">
                            <a href="#prices" className="btn btn-primary" style={{ flex: 1 }}>🔍 Compare All Prices</a>
                            <Link href={`/compare?add=${id}`} className="btn btn-outline" style={{ flex: 1 }}>⚖ Add to Compare</Link>
                        </div>
                    </div>
                </section>

                {/* ── Key Highlights ── */}
                {highlights.length > 0 && (
                    <section className="highlights-section">
                        <h2>Key Highlights</h2>
                        <ul className="highlights-list">
                            {highlights.map((h, i) => <li key={i}>✦ {h}</li>)}
                        </ul>
                    </section>
                )}

                {/* ── Price Comparison from DB ── */}
                {hasDbPrices && product && (
                    <>
                        <PriceComparisonChart prices={product.prices} />
                        <div id="prices"><PriceTable prices={product.prices} /></div>
                        <PriceChart productId={product.id} />
                    </>
                )}

                {/* ── Price Comparison from Mock ── */}
                {!hasDbPrices && mockStores.length > 0 && (
                    <section className="price-table-section" id="prices">
                        <h2>💰 Price Comparison Across Stores</h2>
                        <div className="pd-store-table">
                            <div className="pd-store-head">
                                <span>Store</span><span>Price</span><span>Availability</span><span>Action</span>
                            </div>
                            {mockStores.map((store, i) => (
                                <div key={store.name} className={`pd-store-row${i === 0 ? " pd-store-row--best" : ""}`}>
                                    <span className="pd-store-name">
                                        {store.name}
                                        {i === 0 && <span className="pd-best-badge">✓ Best</span>}
                                    </span>
                                    <span className="pd-store-price">{fmt(store.price)}</span>
                                    <span className={`pd-store-stock${store.inStock ? "" : " oos"}`}>
                                        {store.inStock ? "✓ In Stock" : "✗ Out of Stock"}
                                    </span>
                                    <a href={store.url} className="pd-store-btn">
                                        Buy →
                                    </a>
                                </div>
                            ))}
                        </div>

                        {/* Savings callout */}
                        {mockStores.length > 1 && (
                            <div className="pd-savings-callout">
                                💡 You save <strong style={{ color: "#34d399" }}>{fmt(mockStores[mockStores.length - 1].price - mockStores[0].price)}</strong> by buying from {mockStores[0].name} instead of {mockStores[mockStores.length - 1].name}
                            </div>
                        )}
                    </section>
                )}

                {/* ── Full Specs Table ── */}
                {Object.keys(specs).length > 0 && (
                    <section className="highlights-section">
                        <h2>Full Specifications</h2>
                        <div className="pd-full-specs">
                            {Object.entries(specs).map(([key, value]) => (
                                <div key={key} className="pd-spec-row">
                                    <span className="pd-spec-key">{key}</span>
                                    <span className="pd-spec-val">{value}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* ── What's in the Box ── */}
                <section className="box-section">
                    <h2>What&apos;s in the Box</h2>
                    <div className="box-items">
                        {inTheBox.map((item, i) => (
                            <div key={i} className="box-item">
                                <span className="box-icon">📦</span>
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Verdict ── */}
                {m?.verdict && (
                    <div className="pd-verdict">
                        <span className="pd-verdict-label">SmartPrice Verdict</span>
                        <p>{m.verdict}</p>
                    </div>
                )}

                {/* ── Customer Reviews (DB only) ── */}
                {product && <CustomerReviews productId={product.id} />}

                {/* ── Price Alert (DB only) ── */}
                {product && <PriceAlertForm productId={product.id} currentBestPrice={product.lowestPrice} />}

                {/* ── Mock Reviews ── */}
                {!product && m && (
                    <section className="highlights-section">
                        <h2>Customer Reviews</h2>
                        <div className="pd-reviews-grid">
                            {[
                                { name: "Rahul M.", rating: 5, comment: `${m.name} is an absolute beast! The performance blew me away and the value for money is unreal.`, date: "2 days ago" },
                                { name: "Priya S.", rating: 4, comment: `Bought this from ${m.bestStore} at ${fmt(m.bestPrice)}. Delivery was fast and the product is exactly as described.`, date: "1 week ago" },
                                { name: "Arjun K.", rating: 5, comment: `After comparing prices across 5 sites, SmartPrice found this at the best rate. Very happy with the purchase!`, date: "2 weeks ago" },
                            ].map((r) => (
                                <div key={r.name} className="pd-review-card">
                                    <div className="pd-review-header">
                                        <div className="pd-review-avatar">{r.name[0]}</div>
                                        <div>
                                            <div className="pd-review-name">{r.name}</div>
                                            <div style={{ color: "#f59e0b" }}>{"★".repeat(r.rating)}</div>
                                        </div>
                                        <span className="pd-review-date">{r.date}</span>
                                    </div>
                                    <p className="pd-review-comment">{r.comment}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* ── Back / Related ── */}
                <div className="pd-footer-nav">
                    <Link href="/search" className="btn btn-outline">← Back to Search</Link>
                    <Link href={`/search?category=${category}`} className="btn btn-outline" style={{ textTransform: "capitalize" }}>
                        More {category.replace("-", " ")} →
                    </Link>
                </div>
            </div>
        </div>
    );
}
