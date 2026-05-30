import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/prices/[productId]
 * Returns price history for a product (for the chart)
 *
 * Query params:
 *  - days: number of days of history (default: 90)
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ productId: string }> }
) {
    try {
        const { productId } = await params;
        const { searchParams } = new URL(request.url);
        const days = parseInt(searchParams.get("days") || "90", 10);

        // Validate product exists
        const product = await prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product) {
            return NextResponse.json(
                { error: "Not Found", message: "Product not found" },
                { status: 404 }
            );
        }

        const since = new Date();
        since.setDate(since.getDate() - days);

        const history = await prisma.priceHistory.findMany({
            where: {
                productId,
                date: { gte: since },
            },
            include: {
                retailer: true,
            },
            orderBy: {
                date: "asc",
            },
        });

        return NextResponse.json({
            productId,
            history,
        });
    } catch (error) {
        console.error("GET /api/prices/[productId] error:", error);
        return NextResponse.json(
            {
                error: "Internal Server Error",
                message: "Failed to fetch price history",
            },
            { status: 500 }
        );
    }
}
