import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyUserToken } from "@/lib/auth";

// GET: Get a setting value
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (!key) return NextResponse.json({ error: "Key required" }, { status: 400 });

    try {
        const result = await sql`SELECT value FROM system_settings WHERE key = ${key}`;
        return NextResponse.json({ value: result[0]?.value || null });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}

// POST: Update a setting (Admin only)
export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const user = await verifyUserToken(token);
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { key, value } = await request.json();

        await sql`
            INSERT INTO system_settings (key, value)
            VALUES (${key}, ${value})
            ON CONFLICT (key) DO UPDATE SET value = ${value}, updated_at = NOW()
        `;

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
