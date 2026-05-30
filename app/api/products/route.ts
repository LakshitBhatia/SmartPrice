import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { enrichProduct } from "@/lib/utils";
import type { ProductWithPrices } from "@/types";

/**
 * GET /api/products
 * Returns all products with prices sorted ascending, cheapest marked bestDeal
 *
 * Query params:
 *  - category: filter by category slug
 *  - q: search query (name/brand)
 *  - sort: price_asc | price_desc | discount | popular
 */
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const category = searchParams.get("category");
        const query = searchParams.get("q");
        const sort = searchParams.get("sort") || "price_asc";

        // Build where clause
        const where: Record<string, unknown> = {};
        if (category) {
            where.category = category;
        }
        if (query) {
            where.OR = [
                { name: { contains: query } },
                { brand: { contains: query } },
                { description: { contains: query } },
            ];
        }

        const products = await prisma.product.findMany({
            where,
            include: {
                prices: {
                    include: {
                        retailer: true,
                    },
                    orderBy: {
                        amount: "asc",
                    },
                },
            },
        });

        // Enrich each product: sort prices, mark best deal, compute fields
        let enriched = products.map((p) =>
            enrichProduct(p as unknown as ProductWithPrices)
        );

        // Sort products
        switch (sort) {
            case "price_asc":
                enriched.sort(
                    (a, b) => (a.lowestPrice || Infinity) - (b.lowestPrice || Infinity)
                );
                break;
            case "price_desc":
                enriched.sort(
                    (a, b) => (b.lowestPrice || 0) - (a.lowestPrice || 0)
                );
                break;
            case "discount":
                enriched.sort(
                    (a, b) => (b.highestDiscount || 0) - (a.highestDiscount || 0)
                );
                break;
            default:
                break;
        }

        return NextResponse.json({
            products: enriched,
            total: enriched.length,
        });
    } catch (error) {
        console.error("GET /api/products error:", error);
        return NextResponse.json(
            { error: "Internal Server Error", message: "Failed to fetch products" },
            { status: 500 }
        );
    }
}
