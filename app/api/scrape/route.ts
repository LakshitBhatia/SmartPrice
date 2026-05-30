import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scrapeAllRetailers, generateSimulatedPrice } from "@/lib/scraper";

/**
 * POST /api/scrape
 * Refresh prices for products by scraping retailer websites.
 *
 * Body:
 *  - productId: string — scrape a single product
 *  - all: true         — scrape all products
 */
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { productId, all } = body;

        if (!productId && !all) {
            return NextResponse.json(
                { error: "Bad Request", message: "Provide 'productId' or 'all: true'" },
                { status: 400 }
            );
        }

        // Get products to scrape
        const products = await prisma.product.findMany({
            where: productId ? { id: productId } : undefined,
            include: {
                prices: {
                    include: { retailer: true },
                },
            },
        });

        if (products.length === 0) {
            return NextResponse.json(
                { error: "Not Found", message: "No products found" },
                { status: 404 }
            );
        }

        let updatedCount = 0;

        for (const product of products) {
            // Build scrape inputs from existing price records
            const links = product.prices.map((p) => ({
                retailerSlug: p.retailer.slug,
                url: p.affiliateLink || p.retailer.websiteUrl || "",
                basePrice: p.amount,
                mrp: p.originalPrice || p.amount * 1.15,
            }));

            // If no existing prices, scrape with simulated data for known retailers
            if (links.length === 0) {
                const retailers = await prisma.retailer.findMany();
                for (const retailer of retailers) {
                    const simulated = generateSimulatedPrice(50000, 60000, retailer.slug);
                    await prisma.price.create({
                        data: {
                            amount: simulated.amount,
                            originalPrice: simulated.originalPrice,
                            inStock: simulated.inStock,
                            shipping: simulated.shipping,
                            productId: product.id,
                            retailerId: retailer.id,
                        },
                    });
                    updatedCount++;
                }
                continue;
            }

            // Attempt scraping
            const results = await scrapeAllRetailers(links);

            for (const result of results) {
                if (!result.price) continue;

                const priceRecord = product.prices.find(
                    (p) => p.retailer.slug === result.retailerSlug
                );
                if (!priceRecord) continue;

                // Update current price
                await prisma.price.update({
                    where: { id: priceRecord.id },
                    data: {
                        amount: result.price.amount,
                        originalPrice: result.price.originalPrice,
                        inStock: result.price.inStock,
                        shipping: result.price.shipping,
                        lastChecked: new Date(),
                    },
                });

                // Add to price history
                await prisma.priceHistory.create({
                    data: {
                        amount: result.price.amount,
                        date: new Date(),
                        productId: product.id,
                        retailerId: priceRecord.retailerId,
                    },
                });

                updatedCount++;
            }
        }

        return NextResponse.json({
            success: true,
            message: `Updated ${updatedCount} price records across ${products.length} products`,
            updatedAt: new Date().toISOString(),
        });
    } catch (error) {
        console.error("POST /api/scrape error:", error);
        return NextResponse.json(
            { error: "Internal Server Error", message: "Scraping failed" },
            { status: 500 }
        );
    }
}
