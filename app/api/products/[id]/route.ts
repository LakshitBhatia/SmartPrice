import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { enrichProduct } from "@/lib/utils";
import type { ProductWithPrices } from "@/types";

/**
 * GET /api/products/[id]
 * Returns a single product with all prices, retailer info, sorted ascending
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const product = await prisma.product.findUnique({
            where: { id },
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

        if (!product) {
            return NextResponse.json(
                { error: "Not Found", message: "Product not found" },
                { status: 404 }
            );
        }

        const enriched = enrichProduct(product as unknown as ProductWithPrices);

        return NextResponse.json({ product: enriched });
    } catch (error) {
        console.error("GET /api/products/[id] error:", error);
        return NextResponse.json(
            { error: "Internal Server Error", message: "Failed to fetch product" },
            { status: 500 }
        );
    }
}
