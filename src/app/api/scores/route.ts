import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyUserToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;

        if (!token) {
            return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
        }

        const user = await verifyUserToken(token);
        if (!user) {
            return NextResponse.json({ error: "Session hết hạn" }, { status: 401 });
        }

        const { gameType, score } = await request.json();

        if (!gameType || typeof score !== "number") {
            return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
        }

        // Save to database
        const result = await sql`
      INSERT INTO scores (player_id, player_name, game_type, score)
      VALUES (${user.userId}, ${user.displayName}, ${gameType}, ${score})
      RETURNING *
    `;

        return NextResponse.json({ success: true, score: result[0] });
    } catch (error) {
        console.error("Error saving score:", error);
        return NextResponse.json({ error: "Lỗi server" }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const gameType = searchParams.get("gameType");
        const limit = parseInt(searchParams.get("limit") || "10");

        let scores;
        if (gameType) {
            scores = await sql`
        SELECT player_name, score, game_type, played_at
        FROM scores
        WHERE game_type = ${gameType}
        ORDER BY score DESC
        LIMIT ${limit}
      `;
        } else {
            scores = await sql`
        SELECT player_name, score, game_type, played_at
        FROM scores
        ORDER BY score DESC
        LIMIT ${limit}
      `;
        }

        return NextResponse.json({ scores });
    } catch (error) {
        console.error("Error getting scores:", error);
        return NextResponse.json({ scores: [] });
    }
}
