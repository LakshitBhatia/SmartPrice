import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

/**
 * POST /api/auth/signup
 * Creates a new user account with hashed password
 */
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { error: "Bad Request", message: "Email and password are required" },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: "Bad Request", message: "Password must be at least 6 characters" },
                { status: 400 }
            );
        }

        // Check if email already exists
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return NextResponse.json(
                { error: "Conflict", message: "An account with this email already exists" },
                { status: 409 }
            );
        }

        // Simple hash for demo (in production, use bcrypt)
        const encoder = new TextEncoder();
        const data = encoder.encode(password + "priceradar_salt");
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashedPassword = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");

        const user = await prisma.user.create({
            data: {
                name: name || "",
                email,
                password: hashedPassword,
            },
        });

        // Set auth cookie
        const cookieStore = await cookies();
        cookieStore.set("auth_user", JSON.stringify({ id: user.id, name: user.name, email: user.email }), {
            httpOnly: true,
            secure: false,
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: "/",
        });

        return NextResponse.json({
            user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
            message: "Account created successfully",
        });
    } catch (error) {
        console.error("POST /api/auth/signup error:", error);
        return NextResponse.json(
            { error: "Internal Server Error", message: "Failed to create account" },
            { status: 500 }
        );
    }
}
