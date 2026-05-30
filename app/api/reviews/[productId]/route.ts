import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/reviews/[productId]
 * Returns reviews for a product with rating breakdown
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ productId: string }> }
) {
    try {
        const { productId } = await params;

        const product = await prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product) {
            return NextResponse.json(
                { error: "Not Found", message: "Product not found" },
                { status: 404 }
            );
        }

        const reviews = await prisma.review.findMany({
            where: { productId },
            orderBy: { date: "desc" },
        });

        // Calculate rating breakdown
        const ratingBreakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        let totalRating = 0;
        reviews.forEach((r) => {
            ratingBreakdown[r.rating] = (ratingBreakdown[r.rating] || 0) + 1;
            totalRating += r.rating;
        });

        const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

        return NextResponse.json({
            productId,
            reviews,
            averageRating: Math.round(averageRating * 10) / 10,
            totalReviews: product.reviewCount || reviews.length,
            ratingBreakdown,
        });
    } catch (error) {
        console.error("GET /api/reviews/[productId] error:", error);
        return NextResponse.json(
            { error: "Internal Server Error", message: "Failed to fetch reviews" },
            { status: 500 }
        );
    }
}
