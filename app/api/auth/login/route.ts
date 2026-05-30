import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

/**
 * POST /api/auth/login
 * Validates credentials and sets auth cookie
 */
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { error: "Bad Request", message: "Email and password are required" },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user || !user.password) {
            return NextResponse.json(
                { error: "Unauthorized", message: "Invalid email or password" },
                { status: 401 }
            );
        }

        // Hash the provided password the same way as signup
        const encoder = new TextEncoder();
        const data = encoder.encode(password + "priceradar_salt");
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashedPassword = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");

        if (hashedPassword !== user.password) {
            return NextResponse.json(
                { error: "Unauthorized", message: "Invalid email or password" },
                { status: 401 }
            );
        }

        // Set auth cookie
        const cookieStore = await cookies();
        cookieStore.set("auth_user", JSON.stringify({ id: user.id, name: user.name, email: user.email }), {
            httpOnly: true,
            secure: false,
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        });

        return NextResponse.json({
            user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
            message: "Login successful",
        });
    } catch (error) {
        console.error("POST /api/auth/login error:", error);
        return NextResponse.json(
            { error: "Internal Server Error", message: "Login failed" },
            { status: 500 }
        );
    }
}
