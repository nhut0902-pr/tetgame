import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyUserToken } from "@/lib/auth";

// GET: Get messages for current user
export async function GET(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const user = await verifyUserToken(token);
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const messages = await sql`
            SELECT dm.*, p.display_name as sender_name
            FROM direct_messages dm
            JOIN players p ON dm.sender_id = p.id
            WHERE dm.receiver_id = ${user.userId}
            ORDER BY dm.created_at DESC
        `;

        return NextResponse.json({ messages });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}

// POST: Send direct message (Admin to User or User to Admin)
export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const sender = await verifyUserToken(token);
        if (!sender) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { receiver_id, content } = await request.json();

        if (!receiver_id || !content) {
            return NextResponse.json({ error: "Receiver and content required" }, { status: 400 });
        }

        await sql`
            INSERT INTO direct_messages (sender_id, receiver_id, content)
            VALUES (${sender.userId}, ${receiver_id}, ${content})
        `;

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
