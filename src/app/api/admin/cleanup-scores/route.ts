import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyUserToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function DELETE() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("auth_token")?.value;

        if (!token) {
            return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
        }

        const user = await verifyUserToken(token);
        if (!user || user.role !== "admin") {
            return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
        }

        // Delete all neon-dash test scores
        const result = await sql`
            DELETE FROM scores 
            WHERE game_type = 'neon-dash'
            RETURNING id
        `;

        return NextResponse.json({
            success: true,
            deleted: result.length
        });
    } catch (error) {
        console.error("Error deleting scores:", error);
        return NextResponse.json({ error: "Lỗi server" }, { status: 500 });
    }
}
