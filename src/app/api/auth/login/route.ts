import { NextRequest, NextResponse } from "next/server";
import { getPlayerByUsername } from "@/lib/db";
import { verifyPassword, createUserToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const { username, password } = await request.json();

        if (!username || !password) {
            return NextResponse.json(
                { error: "Vui lòng nhập tên đăng nhập và mật khẩu" },
                { status: 400 }
            );
        }

        // Get player
        const player = await getPlayerByUsername(username);

        if (!player) {
            return NextResponse.json(
                { error: "Tên đăng nhập không tồn tại" },
                { status: 401 }
            );
        }

        // Verify password
        if (!verifyPassword(password, player.password_hash as string)) {
            return NextResponse.json(
                { error: "Mật khẩu không đúng" },
                { status: 401 }
            );
        }

        // Create token
        const token = await createUserToken(
            player.id as number,
            player.username as string,
            player.display_name as string,
            player.role as string
        );

        const response = NextResponse.json({
            success: true,
            user: {
                id: player.id,
                username: player.username,
                displayName: player.display_name,
                role: player.role,
            },
        });

        // Set cookie
        response.cookies.set("auth_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
        });

        return response;
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json(
            { error: "Lỗi server" },
            { status: 500 }
        );
    }
}
