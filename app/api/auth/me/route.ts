import { NextResponse } from "next/server";
import { cookies } from "next/headers";

/**
 * GET /api/auth/me
 * Returns current user from auth cookie
 */
export async function GET() {
    try {
        const cookieStore = await cookies();
        const authCookie = cookieStore.get("auth_user");

        if (!authCookie) {
            return NextResponse.json({ user: null });
        }

        const user = JSON.parse(authCookie.value);
        return NextResponse.json({ user });
    } catch {
        return NextResponse.json({ user: null });
    }
}

/**
 * DELETE /api/auth/me
 * Logs out the user by clearing the auth cookie
 */
export async function DELETE() {
    try {
        const cookieStore = await cookies();
        cookieStore.delete("auth_user");
        return NextResponse.json({ message: "Logged out" });
    } catch {
        return NextResponse.json({ message: "Logged out" });
    }
}
