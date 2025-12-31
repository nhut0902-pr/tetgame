import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyUserToken } from "@/lib/auth";

// GET: Fetch all users (Admin only)
export async function GET(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const admin = await verifyUserToken(token);
        if (!admin || admin.role !== 'admin') {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const users = await sql`
            SELECT id, username, display_name, role, created_at 
            FROM players 
            ORDER BY created_at DESC
        `;

        const stats = {
            totalUsers: users.length,
            scores: (await sql`SELECT COUNT(*) FROM scores`)[0].count,
            notifications: (await sql`SELECT COUNT(*) FROM notifications WHERE is_active = TRUE`)[0].count
        };

        return NextResponse.json({ users, stats });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}

// DELETE: Remove a user (Admin only)
export async function DELETE(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const admin = await verifyUserToken(token);
        if (!admin || admin.role !== 'admin') {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { id } = await request.json();

        // Cannot delete yourself
        if (admin.userId === id) {
            return NextResponse.json({ error: "Cannot delete yourself" }, { status: 400 });
        }

        await sql`DELETE FROM players WHERE id = ${id}`;

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
