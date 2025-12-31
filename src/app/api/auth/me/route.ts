import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;

        if (!token) {
            return NextResponse.json({ user: null });
        }

        const user = await verifyUserToken(token);

        if (!user) {
            return NextResponse.json({ user: null });
        }

        return NextResponse.json({
            user: {
                id: user.userId,
                username: user.username,
                displayName: user.displayName,
                role: user.role,
            },
        });
    } catch (error) {
        console.error("Auth check error:", error);
        return NextResponse.json({ user: null });
    }
}

export async function DELETE() {
    const response = NextResponse.json({ success: true });
    response.cookies.delete("auth_token");
    return response;
}
