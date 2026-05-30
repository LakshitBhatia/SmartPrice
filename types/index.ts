// ============================================
// PriceRadar — TypeScript Type Definitions
// ============================================

// --- Database Entity Types ---

export interface Product {
    id: string;
    name: string;
    slug: string;
    brand: string;
    category: string;
    description: string | null;
    imageUrl: string | null;
    specs: Record<string, string> | string | null;
    rating: number;
    reviewCount: number;
    buyerCount: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface Retailer {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    websiteUrl: string | null;
    trustRating: number;
}

export interface Price {
    id: string;
    amount: number;
    originalPrice: number | null;
    currency: string;
    affiliateLink: string | null;
    inStock: boolean;
    shipping: string | null;
    lastChecked: Date;
    productId: string;
    retailerId: string;
}

export interface PriceHistory {
    id: string;
    amount: number;
    date: Date;
    productId: string;
    retailerId: string;
}

export interface Review {
    id: string;
    rating: number;
    title: string;
    body: string;
    author: string;
    source: string;
    verified: boolean;
    helpfulCount: number;
    date: Date;
    productId: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    createdAt: Date;
}

export interface Alert {
    id: string;
    targetPrice: number;
    isActive: boolean;
    createdAt: Date;
    userId: string;
    productId: string;
}

// --- API Response Types ---

export interface PriceWithRetailer extends Price {
    retailer: Retailer;
    bestDeal?: boolean;
}

export interface ProductWithPrices extends Product {
    prices: PriceWithRetailer[];
    lowestPrice?: number;
    highestDiscount?: number;
}

export interface PriceHistoryWithRetailer extends PriceHistory {
    retailer: Retailer;
}

export interface ProductListResponse {
    products: ProductWithPrices[];
    total: number;
}

export interface ProductDetailResponse {
    product: ProductWithPrices;
}

export interface PriceHistoryResponse {
    productId: string;
    history: PriceHistoryWithRetailer[];
}

export interface ReviewsResponse {
    productId: string;
    reviews: Review[];
    averageRating: number;
    totalReviews: number;
    ratingBreakdown: Record<number, number>; // { 5: 120, 4: 80, 3: 20, 2: 5, 1: 3 }
}

export interface AlertCreateRequest {
    email: string;
    productId: string;
    targetPrice: number;
}

export interface AlertCreateResponse {
    alert: Alert;
    message: string;
}

export interface AuthLoginRequest {
    email: string;
    password: string;
}

export interface AuthSignupRequest {
    name: string;
    email: string;
    password: string;
}

export interface AuthResponse {
    user: User;
    message: string;
}

export interface ApiError {
    error: string;
    message: string;
}

// --- UI Types ---

export interface CategoryInfo {
    name: string;
    slug: string;
    icon: string;
    count: number;
    gradient: string;
}

export interface SearchFilters {
    query?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    retailers?: string[];
    minDiscount?: number;
    inStockOnly?: boolean;
    minRating?: number;
    sortBy?: 'price_asc' | 'price_desc' | 'discount' | 'popular';
}
