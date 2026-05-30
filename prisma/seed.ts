import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Generate real search URLs that always work on each retailer
function searchUrl(retailer: "amazon" | "flipkart" | "croma", productName: string): string {
    const q = encodeURIComponent(productName);
    switch (retailer) {
        case "amazon":
            return `https://www.amazon.in/s?k=${q}`;
        case "flipkart":
            return `https://www.flipkart.com/search?q=${q}`;
        case "croma":
            return `https://www.croma.com/search?q=${q}`;
    }
}

async function main() {
    console.log("🌱 Seeding database...");

    // --- Clear existing data ---
    await prisma.alert.deleteMany();
    await prisma.priceHistory.deleteMany();
    await prisma.price.deleteMany();
    await prisma.product.deleteMany();
    await prisma.retailer.deleteMany();
    await prisma.user.deleteMany();

    // ─── Create Retailers ──────────────────────────────────────────
    const amazon = await prisma.retailer.create({
        data: {
            name: "Amazon",
            slug: "amazon",
            logoUrl: "/retailers/amazon.png",
            websiteUrl: "https://www.amazon.in",
            trustRating: 4.5,
        },
    });

    const flipkart = await prisma.retailer.create({
        data: {
            name: "Flipkart",
            slug: "flipkart",
            logoUrl: "/retailers/flipkart.png",
            websiteUrl: "https://www.flipkart.com",
            trustRating: 4.3,
        },
    });

    const croma = await prisma.retailer.create({
        data: {
            name: "Croma",
            slug: "croma",
            logoUrl: "/retailers/croma.png",
            websiteUrl: "https://www.croma.com",
            trustRating: 4.0,
        },
    });

    console.log("✅ Retailers created");

    // ─── Products Data ─────────────────────────────────────────────
    const productsData = [
        // --- SMARTPHONES ---
        {
            name: "Apple iPhone 15 Pro 256GB",
            slug: "apple-iphone-15-pro-256gb",
            brand: "Apple",
            category: "smartphones",
            description: "The iPhone 15 Pro features a titanium design, A17 Pro chip, 48MP camera system, and USB-C connectivity.",
            imageUrl: "/products/iphone15pro.png",
            specs: { display: "6.1 inch Super Retina XDR", chip: "A17 Pro", camera: "48MP Main + 12MP Ultra Wide", battery: "3274 mAh", storage: "256GB", os: "iOS 17" },
            prices: [
                { retailer: amazon, amount: 126990, original: 139900, link: searchUrl("amazon", "Apple iPhone 15 Pro 256GB"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 121990, original: 139900, link: searchUrl("flipkart", "Apple iPhone 15 Pro 256GB"), shipping: "Free Delivery" },
                { retailer: croma, amount: 131990, original: 139900, link: searchUrl("croma", "Apple iPhone 15 Pro 256GB"), shipping: "₹99 Shipping" },
            ],
        },
        {
            name: "Samsung Galaxy S24 Ultra 256GB",
            slug: "samsung-galaxy-s24-ultra-256gb",
            brand: "Samsung",
            category: "smartphones",
            description: "Galaxy AI powers the ultimate mobile experience with a 200MP camera, Snapdragon 8 Gen 3, and titanium frame.",
            imageUrl: "/products/s24ultra.png",
            specs: { display: "6.8 inch Dynamic AMOLED 2X", chip: "Snapdragon 8 Gen 3", camera: "200MP Wide + 50MP Periscope", battery: "5000 mAh", storage: "256GB", os: "Android 14" },
            prices: [
                { retailer: amazon, amount: 121999, original: 134999, link: searchUrl("amazon", "Samsung Galaxy S24 Ultra 256GB"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 117999, original: 134999, link: searchUrl("flipkart", "Samsung Galaxy S24 Ultra 256GB"), shipping: "Free Delivery" },
                { retailer: croma, amount: 127999, original: 134999, link: searchUrl("croma", "Samsung Galaxy S24 Ultra 256GB"), shipping: "Free Delivery" },
            ],
        },
        {
            name: "OnePlus 12 16GB/256GB",
            slug: "oneplus-12-16gb-256gb",
            brand: "OnePlus",
            category: "smartphones",
            description: "Flagship killer with Snapdragon 8 Gen 3, 50MP Hasselblad camera, 100W SUPERVOOC charging, and 2K LTPO display.",
            imageUrl: "/products/oneplus12.png",
            specs: { display: "6.82 inch 2K LTPO AMOLED", chip: "Snapdragon 8 Gen 3", camera: "50MP Hasselblad", battery: "5400 mAh", storage: "256GB", os: "OxygenOS 14" },
            prices: [
                { retailer: amazon, amount: 64999, original: 69999, link: searchUrl("amazon", "OnePlus 12 16GB 256GB"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 61999, original: 69999, link: searchUrl("flipkart", "OnePlus 12 16GB 256GB"), shipping: "Free Delivery" },
                { retailer: croma, amount: 66999, original: 69999, link: searchUrl("croma", "OnePlus 12 16GB 256GB"), shipping: "₹99 Shipping" },
            ],
        },

        // --- LAPTOPS ---
        {
            name: "MacBook Air M3 15-inch 16GB",
            slug: "macbook-air-m3-15-inch",
            brand: "Apple",
            category: "laptops",
            description: "MacBook Air with M3 chip, 15.3-inch Liquid Retina display, 18 hours battery life, and 16GB unified memory.",
            imageUrl: "/products/macbookair.png",
            specs: { display: "15.3 inch Liquid Retina", chip: "Apple M3", ram: "16GB Unified", storage: "512GB SSD", battery: "18 hours", weight: "1.51 kg" },
            prices: [
                { retailer: amazon, amount: 109900, original: 134900, link: searchUrl("amazon", "MacBook Air M3 15 inch 16GB"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 104990, original: 134900, link: searchUrl("flipkart", "MacBook Air M3 15 inch 16GB"), shipping: "Free Delivery" },
                { retailer: croma, amount: 112990, original: 134900, link: searchUrl("croma", "MacBook Air M3 15 inch 16GB"), shipping: "Free Delivery" },
            ],
        },
        {
            name: "Dell XPS 15 (2024) i7 32GB",
            slug: "dell-xps-15-2024-i7",
            brand: "Dell",
            category: "laptops",
            description: "Premium ultrabook with Intel Core i7-13700H, NVIDIA RTX 4060, 32GB RAM, 1TB SSD, and stunning OLED display.",
            imageUrl: "/products/dellxps15.png",
            specs: { display: "15.6 inch 3.5K OLED", chip: "Intel Core i7-13700H", gpu: "NVIDIA RTX 4060", ram: "32GB DDR5", storage: "1TB SSD", weight: "1.86 kg" },
            prices: [
                { retailer: amazon, amount: 174990, original: 199990, link: searchUrl("amazon", "Dell XPS 15 2024 i7 32GB"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 169990, original: 199990, link: searchUrl("flipkart", "Dell XPS 15 2024 i7 32GB"), shipping: "Free Delivery" },
                { retailer: croma, amount: 179990, original: 199990, link: searchUrl("croma", "Dell XPS 15 2024 i7"), shipping: "Free Delivery" },
            ],
        },
        {
            name: "ASUS ROG Zephyrus G14 (2024)",
            slug: "asus-rog-zephyrus-g14-2024",
            brand: "ASUS",
            category: "laptops",
            description: "Gaming powerhouse with AMD Ryzen 9, RTX 4070, 14-inch OLED display, and AniMe Matrix LED lid.",
            imageUrl: "/products/rogzephyrus.png",
            specs: { display: "14 inch 2.8K OLED 120Hz", chip: "AMD Ryzen 9 8945HS", gpu: "NVIDIA RTX 4070", ram: "32GB DDR5", storage: "1TB SSD", weight: "1.72 kg" },
            prices: [
                { retailer: amazon, amount: 149990, original: 175990, link: searchUrl("amazon", "ASUS ROG Zephyrus G14 2024"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 144990, original: 175990, link: searchUrl("flipkart", "ASUS ROG Zephyrus G14 2024"), shipping: "Free Delivery" },
                { retailer: croma, amount: 154990, original: 175990, link: searchUrl("croma", "ASUS ROG Zephyrus G14"), shipping: "₹99 Shipping" },
            ],
        },

        // --- HEADPHONES ---
        {
            name: "Sony WH-1000XM5 Wireless ANC Headphones",
            slug: "sony-wh-1000xm5",
            brand: "Sony",
            category: "headphones",
            description: "Industry-leading noise cancellation with Auto NC Optimizer, 30-hour battery life, and Hi-Res Audio.",
            imageUrl: "/products/sonyxm5.png",
            specs: { type: "Over-Ear Wireless", driver: "30mm Carbon Fiber", battery: "30 hours", weight: "250g", anc: "Adaptive ANC", codec: "LDAC, AAC, SBC" },
            prices: [
                { retailer: amazon, amount: 26990, original: 29990, link: searchUrl("amazon", "Sony WH-1000XM5"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 24990, original: 29990, link: searchUrl("flipkart", "Sony WH-1000XM5"), shipping: "Free Delivery" },
                { retailer: croma, amount: 27490, original: 29990, link: searchUrl("croma", "Sony WH-1000XM5"), shipping: "₹99 Shipping" },
            ],
        },
        {
            name: "Apple AirPods Pro 2 (USB-C)",
            slug: "apple-airpods-pro-2-usbc",
            brand: "Apple",
            category: "headphones",
            description: "Active Noise Cancellation, Adaptive Audio, Personalized Spatial Audio, and MagSafe charging case with USB-C.",
            imageUrl: "/products/airpodspro2.png",
            specs: { type: "In-Ear True Wireless", chip: "H2", anc: "Active Noise Cancellation", battery: "6 hours (30 with case)", ipRating: "IPX4", features: "Adaptive Audio, Conversation Awareness" },
            prices: [
                { retailer: amazon, amount: 20990, original: 24900, link: searchUrl("amazon", "Apple AirPods Pro 2 USB-C"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 19490, original: 24900, link: searchUrl("flipkart", "Apple AirPods Pro 2 USB-C"), shipping: "Free Delivery" },
                { retailer: croma, amount: 22490, original: 24900, link: searchUrl("croma", "Apple AirPods Pro 2"), shipping: "Free Delivery" },
            ],
        },
        {
            name: "JBL Tour One M2 Wireless Headphones",
            slug: "jbl-tour-one-m2",
            brand: "JBL",
            category: "headphones",
            description: "Premium wireless headphones with True Adaptive Noise Cancellation, 50 hours battery, and Hi-Res Audio certified.",
            imageUrl: "/products/jbltourone.png",
            specs: { type: "Over-Ear Wireless", driver: "40mm", battery: "50 hours", weight: "268g", anc: "True Adaptive ANC", codec: "LDAC, AAC, SBC" },
            prices: [
                { retailer: amazon, amount: 16999, original: 24999, link: searchUrl("amazon", "JBL Tour One M2"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 15499, original: 24999, link: searchUrl("flipkart", "JBL Tour One M2"), shipping: "Free Delivery" },
                { retailer: croma, amount: 17999, original: 24999, link: searchUrl("croma", "JBL Tour One M2"), shipping: "₹99 Shipping" },
            ],
        },

        // --- TABLETS ---
        {
            name: "Samsung Galaxy Tab S9 FE 128GB",
            slug: "samsung-galaxy-tab-s9-fe",
            brand: "Samsung",
            category: "tablets",
            description: "10.9-inch tablet with S Pen included, IP68 water resistance, and Exynos 1380 processor.",
            imageUrl: "/products/tabs9fe.png",
            specs: { display: "10.9 inch TFT LCD", chip: "Exynos 1380", ram: "6GB", storage: "128GB", battery: "8000 mAh", spen: "Included" },
            prices: [
                { retailer: amazon, amount: 39999, original: 49999, link: searchUrl("amazon", "Samsung Galaxy Tab S9 FE 128GB"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 36999, original: 49999, link: searchUrl("flipkart", "Samsung Galaxy Tab S9 FE 128GB"), shipping: "Free Delivery" },
                { retailer: croma, amount: 42999, original: 49999, link: searchUrl("croma", "Samsung Galaxy Tab S9 FE"), shipping: "Free Delivery", inStock: false },
            ],
        },
        {
            name: "Apple iPad Air M2 11-inch 128GB",
            slug: "apple-ipad-air-m2-11",
            brand: "Apple",
            category: "tablets",
            description: "Powered by M2 chip, 11-inch Liquid Retina display, supports Apple Pencil Pro, and center stage front camera.",
            imageUrl: "/products/ipadairm2.png",
            specs: { display: "11 inch Liquid Retina", chip: "Apple M2", storage: "128GB", camera: "12MP Wide", connectivity: "Wi-Fi 6E", biometric: "Touch ID" },
            prices: [
                { retailer: amazon, amount: 55990, original: 59900, link: searchUrl("amazon", "Apple iPad Air M2 11 inch 128GB"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 54490, original: 59900, link: searchUrl("flipkart", "Apple iPad Air M2 11 inch"), shipping: "Free Delivery" },
                { retailer: croma, amount: 57990, original: 59900, link: searchUrl("croma", "Apple iPad Air M2"), shipping: "Free Delivery" },
            ],
        },

        // --- SMART TVS ---
        {
            name: "LG C3 55-inch OLED 4K Smart TV",
            slug: "lg-c3-55-oled-4k",
            brand: "LG",
            category: "smart-tvs",
            description: "55-inch OLED evo display with α9 Gen6 AI Processor, Dolby Vision, and webOS 23.",
            imageUrl: "/products/lgc3.png",
            specs: { display: "55 inch OLED evo", processor: "α9 Gen6 AI", resolution: "4K (3840x2160)", hdr: "Dolby Vision, HDR10, HLG", os: "webOS 23", hdmi: "4x HDMI 2.1" },
            prices: [
                { retailer: amazon, amount: 94990, original: 139990, link: searchUrl("amazon", "LG C3 55 inch OLED 4K TV"), shipping: "Free Delivery" },
                { retailer: flipkart, amount: 89990, original: 139990, link: searchUrl("flipkart", "LG C3 55 inch OLED 4K"), shipping: "Free Delivery" },
                { retailer: croma, amount: 99990, original: 139990, link: searchUrl("croma", "LG C3 55 OLED"), shipping: "₹499 Shipping" },
            ],
        },
        {
            name: "Samsung 65-inch Neo QLED 4K QN85C",
            slug: "samsung-65-neo-qled-qn85c",
            brand: "Samsung",
            category: "smart-tvs",
            description: "65-inch Neo QLED with Neural Quantum Processor 4K, Dolby Atmos, and Object Tracking Sound+.",
            imageUrl: "/products/samsungqled65.png",
            specs: { display: "65 inch Neo QLED", processor: "Neural Quantum 4K", resolution: "4K (3840x2160)", hdr: "HDR10+, HLG", os: "Tizen", sound: "Object Tracking Sound+" },
            prices: [
                { retailer: amazon, amount: 134990, original: 189990, link: searchUrl("amazon", "Samsung 65 inch Neo QLED 4K QN85C"), shipping: "Free Delivery" },
                { retailer: flipkart, amount: 129990, original: 189990, link: searchUrl("flipkart", "Samsung Neo QLED 65 QN85C"), shipping: "Free Delivery" },
                { retailer: croma, amount: 139990, original: 189990, link: searchUrl("croma", "Samsung Neo QLED 65"), shipping: "Free Installation" },
            ],
        },
        {
            name: "Sony Bravia XR A80L 55-inch OLED",
            slug: "sony-bravia-xr-a80l-55",
            brand: "Sony",
            category: "smart-tvs",
            description: "55-inch OLED with Cognitive Processor XR, Acoustic Surface Audio+, and Google TV built-in.",
            imageUrl: "/products/sonybravia55.png",
            specs: { display: "55 inch OLED XR", processor: "Cognitive Processor XR", resolution: "4K (3840x2160)", hdr: "Dolby Vision, IMAX Enhanced", os: "Google TV", sound: "Acoustic Surface Audio+" },
            prices: [
                { retailer: amazon, amount: 139990, original: 169990, link: searchUrl("amazon", "Sony Bravia XR A80L 55 inch OLED"), shipping: "Free Delivery" },
                { retailer: flipkart, amount: 134990, original: 169990, link: searchUrl("flipkart", "Sony Bravia A80L 55 OLED"), shipping: "Free Delivery" },
                { retailer: croma, amount: 144990, original: 169990, link: searchUrl("croma", "Sony Bravia A80L 55"), shipping: "Free Installation" },
            ],
        },

        // --- CAMERAS ---
        {
            name: "Sony Alpha A7 IV Mirrorless Camera",
            slug: "sony-alpha-a7-iv-body",
            brand: "Sony",
            category: "cameras",
            description: "Full-frame mirrorless with 33MP Exmor R sensor, BIONZ XR processor, and advanced real-time Eye AF.",
            imageUrl: "/products/sonya7iv.png",
            specs: { sensor: "33MP Full-Frame Exmor R", processor: "BIONZ XR", iso: "100-51200", video: "4K 60fps 10-bit", stabilization: "5-axis IBIS", evf: "3.69M dot OLED" },
            prices: [
                { retailer: amazon, amount: 196990, original: 232990, link: searchUrl("amazon", "Sony Alpha A7 IV Mirrorless Camera"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 189990, original: 232990, link: searchUrl("flipkart", "Sony Alpha A7 IV"), shipping: "Free Delivery" },
                { retailer: croma, amount: 204990, original: 232990, link: searchUrl("croma", "Sony Alpha A7 IV"), shipping: "Free Delivery" },
            ],
        },
        {
            name: "Canon EOS R6 Mark II Mirrorless",
            slug: "canon-eos-r6-mark-ii",
            brand: "Canon",
            category: "cameras",
            description: "24.2MP full-frame sensor with DIGIC X processor, up to 40fps burst shooting, and 6K oversampled 4K video.",
            imageUrl: "/products/canonr6ii.png",
            specs: { sensor: "24.2MP Full-Frame CMOS", processor: "DIGIC X", iso: "100-102400", video: "4K 60fps (6K Oversample)", stabilization: "8-stop IBIS", af: "1053 point Dual Pixel CMOS II" },
            prices: [
                { retailer: amazon, amount: 214990, original: 249990, link: searchUrl("amazon", "Canon EOS R6 Mark II"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 209990, original: 249990, link: searchUrl("flipkart", "Canon EOS R6 Mark II"), shipping: "Free Delivery" },
                { retailer: croma, amount: 219990, original: 249990, link: searchUrl("croma", "Canon EOS R6 Mark II"), shipping: "Free Delivery" },
            ],
        },

        // --- SMARTWATCHES ---
        {
            name: "Apple Watch Ultra 2",
            slug: "apple-watch-ultra-2",
            brand: "Apple",
            category: "smartwatches",
            description: "The most rugged Apple Watch with S9 SiP, precision dual-frequency GPS, 36-hour battery, and titanium case.",
            imageUrl: "/products/applewatchultra2.png",
            specs: { display: "49mm Always-On Retina", chip: "S9 SiP", battery: "36 hours", water: "100m WR + EN13319", material: "Titanium", gps: "Precision dual-frequency L1/L5" },
            prices: [
                { retailer: amazon, amount: 84990, original: 89900, link: searchUrl("amazon", "Apple Watch Ultra 2"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 82990, original: 89900, link: searchUrl("flipkart", "Apple Watch Ultra 2"), shipping: "Free Delivery" },
                { retailer: croma, amount: 86990, original: 89900, link: searchUrl("croma", "Apple Watch Ultra 2"), shipping: "Free Delivery" },
            ],
        },
        {
            name: "Samsung Galaxy Watch 6 Classic 47mm",
            slug: "samsung-galaxy-watch-6-classic-47mm",
            brand: "Samsung",
            category: "smartwatches",
            description: "Classic design with rotating bezel, body composition analysis, sleep coaching, and Wear OS by Google.",
            imageUrl: "/products/galaxywatch6.png",
            specs: { display: "1.5 inch Super AMOLED", chip: "Exynos W930", battery: "425 mAh", os: "Wear OS 4", water: "5ATM + IP68", sensors: "BioActive (HR, ECG, SpO2)" },
            prices: [
                { retailer: amazon, amount: 29999, original: 40999, link: searchUrl("amazon", "Samsung Galaxy Watch 6 Classic 47mm"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 27999, original: 40999, link: searchUrl("flipkart", "Samsung Galaxy Watch 6 Classic 47mm"), shipping: "Free Delivery" },
                { retailer: croma, amount: 32999, original: 40999, link: searchUrl("croma", "Samsung Galaxy Watch 6 Classic"), shipping: "₹99 Shipping" },
            ],
        },

        // --- GAMING ---
        {
            name: "Sony PlayStation 5 Slim Console",
            slug: "sony-playstation-5-slim",
            brand: "Sony",
            category: "gaming",
            description: "Next-gen gaming with custom AMD Zen 2 CPU, RDNA 2 GPU, 1TB SSD, and DualSense controller included.",
            imageUrl: "/products/ps5slim.png",
            specs: { cpu: "AMD Zen 2 8-core", gpu: "AMD RDNA 2 (10.28 TF)", storage: "1TB SSD", output: "4K 120fps / 8K", ram: "16GB GDDR6", media: "Ultra HD Blu-ray" },
            prices: [
                { retailer: amazon, amount: 49990, original: 54990, link: searchUrl("amazon", "Sony PlayStation 5 Slim Console"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 47990, original: 54990, link: searchUrl("flipkart", "Sony PS5 Slim"), shipping: "Free Delivery" },
                { retailer: croma, amount: 52990, original: 54990, link: searchUrl("croma", "PlayStation 5 Slim"), shipping: "Free Delivery" },
            ],
        },
        {
            name: "Nintendo Switch OLED Model",
            slug: "nintendo-switch-oled",
            brand: "Nintendo",
            category: "gaming",
            description: "Vibrant 7-inch OLED screen, wide adjustable stand, enhanced audio, and wired LAN port on the dock.",
            imageUrl: "/products/switcholed.png",
            specs: { display: "7 inch OLED", cpu: "NVIDIA Custom Tegra", storage: "64GB", battery: "4.5-9 hours", modes: "TV / Tabletop / Handheld", controllers: "Joy-Con (L/R)" },
            prices: [
                { retailer: amazon, amount: 27990, original: 32980, link: searchUrl("amazon", "Nintendo Switch OLED Model"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 26990, original: 32980, link: searchUrl("flipkart", "Nintendo Switch OLED"), shipping: "Free Delivery" },
                { retailer: croma, amount: 29990, original: 32980, link: searchUrl("croma", "Nintendo Switch OLED"), shipping: "₹99 Shipping" },
            ],
        },

        // --- SPEAKERS ---
        {
            name: "Sonos Era 300 Spatial Audio Speaker",
            slug: "sonos-era-300",
            brand: "Sonos",
            category: "speakers",
            description: "Spatial audio with Dolby Atmos support, six precision-tuned drivers, and room-filling sound in an elegant design.",
            imageUrl: "/products/sonosera300.png",
            specs: { type: "Smart Speaker", drivers: "6 custom drivers", audio: "Dolby Atmos, Spatial Audio", connectivity: "Wi-Fi 6, Bluetooth 5.0", assistant: "Sonos Voice, Alexa", features: "Trueplay tuning" },
            prices: [
                { retailer: amazon, amount: 37999, original: 44999, link: searchUrl("amazon", "Sonos Era 300 Speaker"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 35999, original: 44999, link: searchUrl("flipkart", "Sonos Era 300"), shipping: "Free Delivery" },
                { retailer: croma, amount: 39999, original: 44999, link: searchUrl("croma", "Sonos Era 300"), shipping: "Free Delivery" },
            ],
        },
        {
            name: "JBL Charge 5 Portable Speaker",
            slug: "jbl-charge-5",
            brand: "JBL",
            category: "speakers",
            description: "Portable Bluetooth speaker with 20 hours playtime, IP67 waterproof rating, and JBL PartyBoost for pairing multiple speakers.",
            imageUrl: "/products/jblcharge5.png",
            specs: { type: "Portable Bluetooth", driver: "Woofer + tweeter", battery: "20 hours", waterproof: "IP67", features: "PartyBoost, Powerbank", weight: "960g" },
            prices: [
                { retailer: amazon, amount: 12999, original: 17999, link: searchUrl("amazon", "JBL Charge 5"), shipping: "Free (Prime)" },
                { retailer: flipkart, amount: 11999, original: 17999, link: searchUrl("flipkart", "JBL Charge 5"), shipping: "Free Delivery" },
                { retailer: croma, amount: 13999, original: 17999, link: searchUrl("croma", "JBL Charge 5"), shipping: "₹99 Shipping" },
            ],
        },
    ];

    // ─── Create Products ───────────────────────────────────────────
    const createdProducts = [];
    for (const p of productsData) {
        const product = await prisma.product.create({
            data: {
                name: p.name,
                slug: p.slug,
                brand: p.brand,
                category: p.category,
                description: p.description,
                imageUrl: p.imageUrl,
                specs: JSON.stringify(p.specs),
                rating: 3.8 + Math.random() * 1.2, // 3.8-5.0
                reviewCount: Math.floor(1000 + Math.random() * 15000),
                buyerCount: Math.floor(5000 + Math.random() * 50000),
            },
        });
        createdProducts.push({ product, priceData: p.prices });
    }
    console.log(`✅ ${createdProducts.length} products created`);

    // ─── Create Prices ─────────────────────────────────────────────
    for (const { product, priceData } of createdProducts) {
        for (const p of priceData) {
            const inStock = (p as { inStock?: boolean }).inStock ?? true;
            await prisma.price.create({
                data: {
                    amount: p.amount,
                    originalPrice: p.original,
                    affiliateLink: p.link,
                    shipping: p.shipping,
                    inStock,
                    productId: product.id,
                    retailerId: p.retailer.id,
                },
            });
        }
    }
    console.log("✅ Prices created");

    // ─── Create Price History (90 days, every 3 days) ──────────────
    const today = new Date();
    for (const { product, priceData } of createdProducts) {
        for (const p of priceData) {
            const entries = [];
            let price = p.amount + Math.random() * 3000;

            for (let i = 90; i >= 0; i -= 3) {
                const date = new Date(today);
                date.setDate(date.getDate() - i);

                price += (Math.random() - 0.52) * 500; // slight downward trend
                price = Math.max(p.amount - 2000, Math.min(p.original, price));

                entries.push({
                    amount: Math.round(price),
                    date,
                    productId: product.id,
                    retailerId: p.retailer.id,
                });
            }

            await prisma.priceHistory.createMany({ data: entries });
        }
    }
    console.log("✅ Price history created (90 days)");

    // ─── Create Demo User + Alert ──────────────────────────────────
    const user = await prisma.user.create({
        data: { email: "demo@priceradar.com" },
    });

    await prisma.alert.create({
        data: {
            targetPrice: 22000,
            userId: user.id,
            productId: createdProducts[6].product.id, // Sony WH-1000XM5
        },
    });

    console.log("✅ Demo user and alert created");

    // ─── Create Reviews ──────────────────────────────────────────────
    const reviewTemplates = [
        { rating: 5, title: "Absolutely fantastic product!", body: "Exceeded all my expectations. The build quality is premium and performance is outstanding. Would highly recommend to anyone considering this purchase.", source: "amazon", verified: true },
        { rating: 5, title: "Best purchase I've made this year", body: "Everything about this product is top-notch. From the packaging to the actual performance, it's clear that a lot of thought went into this. Delivery was also very quick.", source: "flipkart", verified: true },
        { rating: 4, title: "Great value for money", body: "Does everything it promises. Could be slightly better in some areas but overall a solid purchase. The features justify the price perfectly.", source: "amazon", verified: true },
        { rating: 4, title: "Very good, minor issues", body: "Overall impressed with the quality and features. Had some minor setup issues initially but everything works great now. Customer support was helpful when needed.", source: "croma", verified: true },
        { rating: 5, title: "Premium quality, worth every rupee", body: "This is exactly what I was looking for. The design is sleek, performance is smooth, and the overall experience has been wonderful. Totally worth the money.", source: "flipkart", verified: true },
        { rating: 3, title: "Good product but overpriced", body: "The product itself is fine and works as expected. However, I feel it's slightly overpriced compared to competitors. Would recommend waiting for a sale.", source: "amazon", verified: false },
        { rating: 5, title: "Superb build quality", body: "Feels extremely premium in hand. The materials used are top quality and it looks even better in person than in photos. Very happy with this purchase!", source: "croma", verified: true },
        { rating: 4, title: "Solid performer", body: "Been using it for a month now and it handles everything I throw at it without breaking a sweat. Battery life could be slightly better but otherwise no complaints.", source: "flipkart", verified: true },
    ];

    const indianNames = ["Rajesh K.", "Priya Sharma", "Amit Patel", "Sneha Iyer", "Vikram Singh", "Anita Desai", "Karthik R.", "Meera Nair"];

    for (const { product } of createdProducts) {
        // Pick 6 random reviews for each product
        const shuffled = [...reviewTemplates].sort(() => Math.random() - 0.5);
        const selectedReviews = shuffled.slice(0, 6);

        for (let i = 0; i < selectedReviews.length; i++) {
            const r = selectedReviews[i];
            const daysAgo = Math.floor(Math.random() * 90) + 1;
            const reviewDate = new Date();
            reviewDate.setDate(reviewDate.getDate() - daysAgo);

            await prisma.review.create({
                data: {
                    rating: r.rating,
                    title: r.title,
                    body: r.body,
                    author: indianNames[i % indianNames.length],
                    source: r.source,
                    verified: r.verified,
                    helpfulCount: Math.floor(Math.random() * 200),
                    date: reviewDate,
                    productId: product.id,
                },
            });
        }
    }
    console.log("✅ Reviews created (6 per product)");

    console.log(`🎉 Seeding complete! ${createdProducts.length} products with ${createdProducts.length * 3} price records.`);
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
