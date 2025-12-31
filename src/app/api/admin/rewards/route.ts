import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyUserToken } from "@/lib/auth";

// GET: List all rewards (Admin) or active rewards (Public)
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const all = searchParams.get('all') === 'true';

        let rewards;
        if (all) {
            const token = request.cookies.get("auth_token")?.value;
            const user = token ? await verifyUserToken(token) : null;
            if (!user || user.role !== 'admin') {
                return NextResponse.json({ error: "Forbidden" }, { status: 403 });
            }
            rewards = await sql`SELECT * FROM rewards ORDER BY created_at DESC`;
        } else {
            rewards = await sql`SELECT * FROM rewards WHERE is_active = TRUE ORDER BY created_at DESC`;
        }

        return NextResponse.json({ rewards });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}

// POST: Create/Update reward (Admin)
export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const user = await verifyUserToken(token);
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { id, title, description, download_link, image_url, is_active } = await request.json();

        if (id) {
            await sql`
                UPDATE rewards 
                SET title=${title}, description=${description}, download_link=${download_link}, 
                    image_url=${image_url}, is_active=${is_active}
                WHERE id=${id}
            `;
        } else {
            await sql`
                INSERT INTO rewards (title, description, download_link, image_url, is_active)
                VALUES (${title}, ${description}, ${download_link}, ${image_url}, ${is_active ?? true})
            `;
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}

// DELETE: Delete reward (Admin)
export async function DELETE(request: NextRequest) {
    try {
        const token = request.cookies.get("auth_token")?.value;
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const user = await verifyUserToken(token);
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { id } = await request.json();
        await sql`DELETE FROM rewards WHERE id = ${id}`;

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
