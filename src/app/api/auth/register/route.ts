import { NextRequest, NextResponse } from "next/server";
import { createPlayer, usernameExists } from "@/lib/db";
import { hashPassword, createUserToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const { username, password, displayName } = await request.json();

        // Validation
        if (!username || !password || !displayName) {
            return NextResponse.json(
                { error: "Vui lòng điền đầy đủ thông tin" },
                { status: 400 }
            );
        }

        if (username.length < 3 || username.length > 20) {
            return NextResponse.json(
                { error: "Tên đăng nhập phải từ 3-20 ký tự" },
                { status: 400 }
            );
        }

        if (password.length < 4) {
            return NextResponse.json(
                { error: "Mật khẩu phải ít nhất 4 ký tự" },
                { status: 400 }
            );
        }

        // Check if username exists
        const exists = await usernameExists(username);
        if (exists) {
            return NextResponse.json(
                { error: "Tên đăng nhập đã tồn tại" },
                { status: 400 }
            );
        }

        // Create player
        const passwordHash = hashPassword(password);
        const player = await createPlayer(username, passwordHash, displayName);

        if (!player) {
            return NextResponse.json(
                { error: "Không thể tạo tài khoản" },
                { status: 500 }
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
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        return response;
    } catch (error) {
        console.error("Register error:", error);
        return NextResponse.json(
            { error: "Lỗi server" },
            { status: 500 }
        );
    }
}
