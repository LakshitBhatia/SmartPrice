import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/alerts
 * Create a price alert for a user + product + target price
 *
 * Request body:
 *  - email: string
 *  - productId: string
 *  - targetPrice: number
 */
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, productId, targetPrice } = body;

        // Validate input
        if (!email || !productId || !targetPrice) {
            return NextResponse.json(
                {
                    error: "Bad Request",
                    message: "email, productId, and targetPrice are required",
                },
                { status: 400 }
            );
        }

        if (typeof targetPrice !== "number" || targetPrice <= 0) {
            return NextResponse.json(
                {
                    error: "Bad Request",
                    message: "targetPrice must be a positive number",
                },
                { status: 400 }
            );
        }

        // Check product exists
        const product = await prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product) {
            return NextResponse.json(
                { error: "Not Found", message: "Product not found" },
                { status: 404 }
            );
        }

        // Upsert user
        const user = await prisma.user.upsert({
            where: { email },
            update: {},
            create: { email },
        });

        // Create alert
        const alert = await prisma.alert.create({
            data: {
                targetPrice,
                userId: user.id,
                productId,
            },
        });

        return NextResponse.json(
            {
                alert,
                message: `Price alert set! We'll notify ${email} when price drops below ₹${targetPrice.toLocaleString("en-IN")}.`,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/alerts error:", error);
        return NextResponse.json(
            { error: "Internal Server Error", message: "Failed to create alert" },
            { status: 500 }
        );
    }
}
