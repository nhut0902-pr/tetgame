import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyUserToken } from "@/lib/auth";

// GET: Fetch notifications (active only by default, all for admin)
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const all = searchParams.get('all') === 'true';

        let notifications;
        if (all) {
            // Check if admin
            const token = request.cookies.get("auth_token")?.value;
            if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
            const user = await verifyUserToken(token);
            if (!user || user.role !== 'admin') {
                return NextResponse.json({ error: "Forbidden" }, { status: 403 });
            }
            notifications = await sql`SELECT * FROM notifications ORDER BY created_at DESC`;
        } else {
            notifications = await sql`SELECT * FROM notifications WHERE is_active = TRUE ORDER BY created_at DESC`;
        }

        return NextResponse.json({ notifications });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}

// POST: Create a new notification (Admin only)
export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const user = await verifyUserToken(token);
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { content, type } = await request.json();

        const result = await sql`
            INSERT INTO notifications (content, type)
            VALUES (${content}, ${type || 'info'})
            RETURNING *
        `;

        return NextResponse.json({ success: true, notification: result[0] });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}

// PATCH: Toggle active status (Admin only)
export async function PATCH(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const user = await verifyUserToken(token);
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { id, is_active } = await request.json();

        await sql`
            UPDATE notifications 
            SET is_active = ${is_active} 
            WHERE id = ${id}
        `;

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}

// DELETE: Remove notification (Admin only)
export async function DELETE(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const user = await verifyUserToken(token);
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { id } = await request.json();

        await sql`DELETE FROM notifications WHERE id = ${id}`;

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
